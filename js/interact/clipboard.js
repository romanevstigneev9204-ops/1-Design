import { CONTAINERS } from "../catalog.js";
import { cloneNode, freshIdentity, insertAfter, removeNode } from "../model/document.js";
import { remember } from "../model/history.js";
import { adoptReason, moveSelectionOrder, nearestLegalParent, rowDirection } from "../model/parent.js";
import { currentPage, findNode, focusSelection, frameContaining, pageOfFrame, parentOfNode, selectionList } from "../model/tree.js";
import { render, renderStatus } from "../render/chrome.js";
import { state } from "../state.js";
import { DUP_STEP, NUDGE_LARGE, clampCanvas, isFlowChild, isFlowParent, isLocked } from "../util.js";

export function nudgeSelection(event) {
    var nodes = selectionList();
    if (!nodes.length) return;
    var step = event.shiftKey ? NUDGE_LARGE : 1;
    var dx = 0;
    var dy = 0;
    if (event.key === "ArrowLeft") dx = -step;
    if (event.key === "ArrowRight") dx = step;
    if (event.key === "ArrowUp") dy = -step;
    if (event.key === "ArrowDown") dy = step;
    if (!dx && !dy) return;
    var parent = nodes[0].type === "frame" ? null : parentOfNode(nodes[0].id);
    var sameFlow = parent && isFlowParent(parent) && nodes.every(function (node) {
      var owner = parentOfNode(node.id);
      return owner && owner.id === parent.id;
    });
    if (sameFlow && event.altKey) {
      remember();
      duplicateSelection({ silent: true, dx: 0, dy: 0 });
      return;
    }
    if (sameFlow) {
      var horizontal = rowDirection(parent);
      var dir = horizontal ? dx : dy;
      if (!dir) return;
      moveSelectionOrder(dir > 0 ? 1 : -1);
      return;
    }
    var movable = nodes.filter(function (node) {
      if (isLocked(node)) return false;
      return node.type === "frame" || !isFlowChild(node);
    });
    if (!movable.length) return;
    if (event.altKey) {
      remember();
      var copyStep = event.shiftKey ? DUP_STEP * 2 : DUP_STEP;
      duplicateSelection({
        silent: true,
        dx: dx ? (dx > 0 ? copyStep : -copyStep) : 0,
        dy: dy ? (dy > 0 ? copyStep : -copyStep) : 0
      });
      movable = selectionList().filter(function (node) {
        return node.type === "frame" || !isFlowChild(node);
      });
    } else remember();
    movable.forEach(function (node) {
      if (node.type === "frame") {
        node.x = clampCanvas((node.x || 0) + dx);
        node.y = clampCanvas((node.y || 0) + dy);
      } else {
        node.x = Math.max(0, (node.x || 0) + dx);
        node.y = Math.max(0, (node.y || 0) + dy);
      }
    });
    render();
  }

export function deleteSelectedObject() {
    var nodes = selectionList();
    if (!nodes.length) return;
    remember();
    var parentId = null;
    var primary = state.selectedId ? findNode(state.selectedId) : null;
    if (primary && primary.type !== "frame") {
      var parent = parentOfNode(primary.id);
      if (parent) parentId = parent.id;
    }
    nodes.sort(function (a, b) {
      return (b.type === "frame" ? 0 : 1) - (a.type === "frame" ? 0 : 1);
    });
    nodes.forEach(function (node) {
      removeNode(node.id);
    });
    if (parentId && findNode(parentId)) focusSelection(parentId);
    else {
      var page = currentPage();
      focusSelection(page.frames.length ? page.frames[0].id : null);
    }
    render();
  }

export function deleteSelectedFrame() {
    var frame = frameContaining(state.selectedId);
    if (!frame) return;
    remember();
    var page = currentPage();
    var index = -1;
    for (var i = 0; i < page.frames.length; i += 1) {
      if (page.frames[i].id === frame.id) index = i;
    }
    if (index < 0) return;
    page.frames.splice(index, 1);
    var next = page.frames[index] || page.frames[index - 1] || null;
    focusSelection(next ? next.id : null);
    render();
  }

export function duplicateSelection(opts) {
    var nodes = selectionList();
    if (!nodes.length) return;
    if (!opts || !opts.silent) remember();
    var dx = opts && typeof opts.dx === "number" ? opts.dx : DUP_STEP;
    var dy = opts && typeof opts.dy === "number" ? opts.dy : DUP_STEP;
    if (!(opts && typeof opts.dx === "number") && nodes.length === 1 && state.dupLink && state.dupLink.nextId === nodes[0].id) {
      var prev = findNode(state.dupLink.prevId);
      if (prev && typeof prev.x === "number" && typeof nodes[0].x === "number") {
        dx = nodes[0].x - prev.x;
        dy = nodes[0].y - prev.y;
      }
    }
    var created = [];
    nodes.forEach(function (node) {
      var copy = cloneNode(node);
      copy.x = (node.x || 0) + dx;
      copy.y = (node.y || 0) + dy;
      insertAfter(node, copy);
      created.push(copy);
    });
    if (created.length === 1) state.dupLink = { prevId: nodes[0].id, nextId: created[0].id };
    else state.dupLink = null;
    state.selectedIds = created.map(function (item) {
      return item.id;
    });
    state.selectedId = state.selectedIds[state.selectedIds.length - 1];
    render();
  }

export function copySelection(cut) {
    var nodes = selectionList();
    if (!nodes.length) return;
    state.clipboard = nodes.map(function (node) {
      return JSON.parse(JSON.stringify(node));
    });
    if (!cut) return;
    remember();
    nodes.forEach(function (node) {
      removeNode(node.id);
    });
    var page = currentPage();
    focusSelection(page.frames.length ? page.frames[0].id : null);
    render();
  }

export function pasteSelection(mode) {
    if (!state.clipboard.length) return;
    var target = state.selectedId ? findNode(state.selectedId) : null;
    var hint = null;
    var frame = null;
    if (mode === "here" && state.menuPoint && findNode(state.menuPoint.frameId)) {
      frame = findNode(state.menuPoint.frameId);
      hint = frame;
    } else if (target && target.type === "frame") {
      hint = target;
      frame = target;
    } else if (target) {
      hint = CONTAINERS[target.type] ? target : parentOfNode(target.id) || target;
      frame = frameContaining(target.id);
    } else {
      frame = currentPage().frames[0] || null;
      hint = frame;
    }
    var firstType = state.clipboard[0] && state.clipboard[0].type;
    var parent = firstType === "frame" ? null : nearestLegalParent(firstType, hint, frame);
    if (firstType !== "frame" && !parent) {
      state.statusNote = adoptReason(firstType, hint || frame) || "Нет законного родителя";
      renderStatus();
      return;
    }
    remember();
    var minX = state.clipboard[0].x || 0;
    var minY = state.clipboard[0].y || 0;
    state.clipboard.forEach(function (raw) {
      minX = Math.min(minX, raw.x || 0);
      minY = Math.min(minY, raw.y || 0);
    });
    var baseX = target ? target.x || 0 : 0;
    var baseY = target ? target.y || 0 : 0;
    var created = [];
    state.clipboard.forEach(function (raw) {
      if (raw.type !== "frame") {
        var host = nearestLegalParent(raw.type, hint, frame);
        if (!host) return;
      }
      var copy = JSON.parse(JSON.stringify(raw));
      freshIdentity(copy);
      if (mode === "here" && state.menuPoint) {
        copy.x = state.menuPoint.x + ((raw.x || 0) - minX);
        copy.y = state.menuPoint.y + ((raw.y || 0) - minY);
      } else if (mode === "over") {
        copy.x = baseX + ((raw.x || 0) - minX);
        copy.y = baseY + ((raw.y || 0) - minY);
      } else {
        copy.x = (raw.x || 0) + 16;
        copy.y = (raw.y || 0) + 16;
      }
      if (copy.type === "frame") {
        var located = frame ? pageOfFrame(frame.id) : null;
        if (located) located.page.frames.splice(located.index + 1, 0, copy);
        else currentPage().frames.push(copy);
      } else {
        var host = nearestLegalParent(copy.type, hint, frame);
        if (!host) return;
        if (!host.children) host.children = [];
        host.children.push(copy);
      }
      created.push(copy);
    });
    if (!created.length) {
      state.statusNote = "Нет законного родителя";
      renderStatus();
      return;
    }
    state.selectedIds = created.map(function (item) {
      return item.id;
    });
    state.selectedId = state.selectedIds[state.selectedIds.length - 1] || null;
    state.dupLink = null;
    render();
  }

export function replaceFromClipboard() {
    var target = state.selectedId ? findNode(state.selectedId) : null;
    if (!target || !state.clipboard.length || target.frames) return;
    remember();
    var copy = JSON.parse(JSON.stringify(state.clipboard[0]));
    freshIdentity(copy);
    copy.x = target.x;
    copy.y = target.y;
    insertAfter(target, copy);
    removeNode(target.id);
    focusSelection(copy.id);
    render();
  }
