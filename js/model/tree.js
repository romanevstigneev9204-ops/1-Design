import { render, renderSelection } from "../render/chrome.js";
import { state } from "../state.js";

export function currentPage() {
    for (var i = 0; i < state.pages.length; i += 1) {
      if (state.pages[i].id === state.currentPageId) return state.pages[i];
    }
    return state.pages[0];
  }

export function pageById(id) {
    for (var i = 0; i < state.pages.length; i += 1) {
      if (state.pages[i].id === id) return state.pages[i];
    }
    return null;
  }

export function findInTree(id, node) {
    if (!node) return null;
    if (node.id === id) return node;
    var children = node.children || [];
    for (var i = 0; i < children.length; i += 1) {
      var found = findInTree(id, children[i]);
      if (found) return found;
    }
    return null;
  }

export function findNode(id) {
    for (var p = 0; p < state.pages.length; p += 1) {
      if (state.pages[p].id === id) return state.pages[p];
      for (var f = 0; f < state.pages[p].frames.length; f += 1) {
        var found = findInTree(id, state.pages[p].frames[f]);
        if (found) return found;
      }
    }
    return null;
  }

export function frameContaining(id) {
    for (var p = 0; p < state.pages.length; p += 1) {
      for (var f = 0; f < state.pages[p].frames.length; f += 1) {
        var frame = state.pages[p].frames[f];
        if (containsId(frame, id)) return frame;
      }
    }
    return null;
  }

export function selectionOnPage(page) {
    for (var i = 0; i < page.frames.length; i += 1) {
      if (containsId(page.frames[i], state.selectedId)) return true;
    }
    return false;
  }

export function containsId(node, id) {
    if (node.id === id) return true;
    for (var i = 0; i < node.children.length; i += 1) {
      if (containsId(node.children[i], id)) return true;
    }
    return false;
  }

export function parentOfNode(id) {
    function walk(node) {
      var children = node.children || [];
      for (var i = 0; i < children.length; i += 1) {
        if (children[i].id === id) return node;
        var found = walk(children[i]);
        if (found) return found;
      }
      return null;
    }
    for (var p = 0; p < state.pages.length; p += 1) {
      for (var f = 0; f < state.pages[p].frames.length; f += 1) {
        var found = walk(state.pages[p].frames[f]);
        if (found) return found;
      }
    }
    return null;
  }

export function focusSelection(id) {
    state.selectedId = id || null;
    state.selectedIds = state.selectedId ? [state.selectedId] : [];
  }

export function selectionList() {
    return state.selectedIds
      .map(function (id) {
        return findNode(id);
      })
      .filter(function (node) {
        return node && !node.frames;
      });
  }

export function pageOfFrame(frameId) {
    for (var p = 0; p < state.pages.length; p += 1) {
      for (var f = 0; f < state.pages[p].frames.length; f += 1) {
        if (state.pages[p].frames[f].id === frameId) return { page: state.pages[p], index: f };
      }
    }
    return null;
  }

export function unfoldAncestors(id) {
    var changed = false;
    var cur = id ? findNode(id) : null;
    while (cur && !cur.frames) {
      if (state.layerFold[cur.id]) {
        state.layerFold[cur.id] = false;
        changed = true;
      }
      if (cur.type === "frame") break;
      cur = parentOfNode(cur.id);
    }
    return changed;
  }

export function select(id, mode) {
    if (!id) {
      focusSelection(null);
      render();
      return;
    }
    if (!findNode(id)) return;
    var unfolded = unfoldAncestors(id);
    if (mode === "toggle") {
      var index = state.selectedIds.indexOf(id);
      if (index >= 0) state.selectedIds.splice(index, 1);
      else state.selectedIds.push(id);
      state.selectedId = state.selectedIds.length ? state.selectedIds[state.selectedIds.length - 1] : null;
    } else if (mode === "add") {
      if (state.selectedIds.indexOf(id) < 0) state.selectedIds.push(id);
      state.selectedId = id;
    } else {
      focusSelection(id);
    }
    if (unfolded) render();
    else renderSelection();
  }

export function ancestorChain(id) {
    var node = id ? findNode(id) : null;
    if (!node) return [];
    var list = [];
    var cursor = node;
    while (cursor && !cursor.frames) {
      list.unshift(cursor);
      if (cursor.type === "frame") break;
      cursor = parentOfNode(cursor.id);
    }
    var frame = list.length && list[0].type === "frame" ? list[0] : frameContaining(node.id);
    var page = null;
    if (frame) {
      var located = pageOfFrame(frame.id);
      if (located) page = located.page;
    }
    if (!page) page = currentPage();
    return [page].concat(list);
  }

export function siblingsOf(node) {
    if (!node) return [];
    if (node.type === "frame") {
      var located = pageOfFrame(node.id);
      return located ? located.page.frames : [];
    }
    var parent = parentOfNode(node.id);
    return parent && parent.children ? parent.children : [];
  }

export function selectRelative(step) {
    var node = state.selectedId ? findNode(state.selectedId) : null;
    if (!node) return;
    if (step === "child") {
      var child = (node.children || [])[0];
      if (child) select(child.id);
      return;
    }
    if (step === "parent") {
      if (node.type === "frame") return;
      var parent = parentOfNode(node.id);
      if (parent) select(parent.id);
      return;
    }
    var list = siblingsOf(node);
    var index = -1;
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === node.id) index = i;
    }
    if (index < 0 || !list.length) return;
    var next = list[(index + step + list.length) % list.length];
    select(next.id);
  }

export function selectAll() {
    var node = state.selectedId ? findNode(state.selectedId) : null;
    if (!node) {
      state.selectedIds = currentPage().frames.map(function (frame) {
        return frame.id;
      });
      state.selectedId = state.selectedIds.length ? state.selectedIds[state.selectedIds.length - 1] : null;
      render();
      return;
    }
    if (node.type === "frame") {
      state.selectedIds = node.children.length ? node.children.map(function (child) { return child.id; }) : [node.id];
    } else {
      var parent = parentOfNode(node.id);
      var kids = parent && parent.children ? parent.children : [];
      state.selectedIds = kids.length ? kids.map(function (child) { return child.id; }) : [node.id];
    }
    state.selectedId = state.selectedIds[state.selectedIds.length - 1];
    render();
  }

export function walkAll(visitor) {
    state.pages.forEach(function (page) {
      (page.frames || []).forEach(function (frame) {
        visitor(frame);
        function walk(nodes) {
          (nodes || []).forEach(function (node) {
            visitor(node);
            if (node.children) walk(node.children);
          });
        }
        walk(frame.children);
      });
    });
  }
