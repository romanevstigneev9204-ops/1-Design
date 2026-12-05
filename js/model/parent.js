import { CONTAINERS } from "../catalog.js";
import { frameUnderWorld } from "../chrome/rulers-guides.js";
import { dom } from "../dom.js";
import { render } from "../render/chrome.js";
import { state } from "../state.js";
import { dropBody, groupingOf, hostElement, isFlowParent, parentKindLabel, typeLabel, worldPoint } from "../util.js";
import { removeNode } from "./document.js";
import { remember } from "./history.js";
import { containsId, findNode, frameContaining, pageOfFrame, parentOfNode, selectionList } from "./tree.js";

export function parentForNewItem() {
    var selected = findNode(state.selectedId);
    var frame = frameContaining(state.selectedId);
    if (!frame) return null;
    if (selected && selected.type === "frame") return selected;
    if (selected && CONTAINERS[selected.type]) return selected;
    return frame;
  }

export function adoptReason(childType, parent) {
    if (!childType) return "Неизвестный вид элемента";
    if (!parent) return "Нет родителя для вставки";
    if (childType === "frame") return "Форма живёт на странице полотна, не внутри элемента";
    if (childType === "context") return "Контекстное меню задаётся свойством владельца и на холсте не ставится";
    var parentType = parent.type;
    if (childType === "page") {
      return parentType === "pages" ? null : "Страница встаёт только внутрь группы «Страницы»";
    }
    if (childType === "columnGroup") {
      return parentType === "table" || parentType === "columnGroup"
        ? null
        : "Группа колонок встаёт в таблицу или в другую группу колонок";
    }
    if (childType === "popup") {
      return parentType === "commands" || parentType === "buttonGroup" || parentType === "popup"
        ? null
        : "Подменю встаёт в командную панель, группу кнопок или другое подменю";
    }
    if (childType === "commandButton" || childType === "commandHyperlink") {
      return parentType === "commands" || parentType === "buttonGroup" || parentType === "popup"
        ? null
        : "Кнопка командной панели встаёт в командную панель, группу кнопок или подменю";
    }
    if (childType === "search" || childType === "searchControl") {
      return parentType === "table" ? null : "Строка поиска и управление поиском встают в таблицу";
    }
    if (childType === "viewStatus") {
      return parentType === "table" || parentType === "pdf"
        ? null
        : "Состояние просмотра встаёт в таблицу или в поле PDF";
    }
    if (parentType === "pages") return "В «Страницы» встаёт только страница формы";
    if (parentType === "table") return "В таблицу встаёт группа колонок, строка поиска или состояние просмотра";
    if (parentType === "columnGroup") return "Группа колонок принимает только другую группу колонок";
    if (parentType === "commands" || parentType === "buttonGroup" || parentType === "popup") {
      if (childType === "button" || childType === "hyperlink" || childType === "buttonGroup") return null;
      return "В «" + parentKindLabel(parent) + "» этот вид не встаёт";
    }
    if (parentType === "frame" || parentType === "group" || parentType === "page") return null;
    return "Нельзя вложить «" + typeLabel(childType) + "» в «" + parentKindLabel(parent) + "»";
  }

export function canMoveInto(node, parent) {
    if (!node || !parent) return "Нет родителя для вставки";
    if (node.id === parent.id) return "Нельзя вложить элемент в себя";
    if (containsId(node, parent.id)) return "Нельзя вложить родителя в своего ребёнка";
    return adoptReason(node.type, parent);
  }

export function nearestLegalParent(childType, hint, frameFallback) {
    var node = hint;
    while (node) {
      if (!adoptReason(childType, node)) return node;
      if (node.type === "frame") break;
      node = parentOfNode(node.id);
    }
    if (frameFallback && !adoptReason(childType, frameFallback)) return frameFallback;
    return null;
  }

export function findLegalHost(childType, frame) {
    if (!childType) return null;
    if (frame && !adoptReason(childType, frame)) return frame;
    var found = null;
    function walk(node) {
      if (found || !node) return;
      if (node.type !== "frame" && !adoptReason(childType, node)) {
        found = node;
        return;
      }
      (node.children || []).forEach(walk);
    }
    if (frame) walk(frame);
    return found;
  }

export function nodeFromPoint(clientX, clientY, ignoreIds) {
    var ignore = ignoreIds || [];
    var stacked = document.elementsFromPoint ? document.elementsFromPoint(clientX, clientY) : [document.elementFromPoint(clientX, clientY)];
    for (var i = 0; i < stacked.length; i += 1) {
      var start = stacked[i];
      if (!start || !start.closest) continue;
      var hit = start.closest("[data-id]");
      if (!hit || !dom.stage.contains(hit)) continue;
      var node = findNode(hit.getAttribute("data-id"));
      if (!node) continue;
      var skip = false;
      for (var k = 0; k < ignore.length; k += 1) {
        var moving = findNode(ignore[k]);
        if (moving && (moving.id === node.id || containsId(moving, node.id))) skip = true;
      }
      if (skip) continue;
      return node;
    }
    return null;
  }

export function localPointInParent(parent, clientX, clientY) {
    var el = dropBody(parent);
    if (!el) return { x: 0, y: 0 };
    var rect = el.getBoundingClientRect();
    return {
      x: Math.max(0, Math.round((clientX - rect.left) / state.zoom)),
      y: Math.max(0, Math.round((clientY - rect.top) / state.zoom))
    };
  }

export function rowDirection(parent) {
    if (parent && parent.type === "pages") return parent.pagesDisplay !== "left" && parent.pagesDisplay !== "right";
    return groupingOf(parent) === "horizontal";
  }

export function visibleKids(parent, ignoreIds) {
    var ignore = ignoreIds || [];
    return (parent.children || []).filter(function (child) {
      return ignore.indexOf(child.id) < 0;
    });
  }

export function insertIndexAtPoint(parent, clientX, clientY, ignoreIds) {
    var kids = visibleKids(parent, ignoreIds);
    if (!kids.length) return 0;
    var horizontal = rowDirection(parent);
    for (var i = 0; i < kids.length; i += 1) {
      var el = hostElement(kids[i]);
      if (!el) continue;
      var rect = el.getBoundingClientRect();
      var mid = horizontal ? rect.left + rect.width / 2 : rect.top + rect.height / 2;
      if ((horizontal ? clientX : clientY) < mid) return i;
    }
    return kids.length;
  }

export function absoluteInsertIndex(parent, visibleIndex, ignoreIds) {
    var ignore = ignoreIds || [];
    var seen = 0;
    var list = parent.children || [];
    for (var i = 0; i < list.length; i += 1) {
      if (ignore.indexOf(list[i].id) >= 0) continue;
      if (seen === visibleIndex) return i;
      seen += 1;
    }
    return list.length;
  }

export function clearDropHint() {
    dom.stage.querySelectorAll(".is-drop, .is-drop-bad").forEach(function (el) {
      el.classList.remove("is-drop");
      el.classList.remove("is-drop-bad");
    });
    dom.layerTree.querySelectorAll(".is-drop, .is-drop-bad, .is-insert-before, .is-insert-after").forEach(function (el) {
      el.classList.remove("is-drop");
      el.classList.remove("is-drop-bad");
      el.classList.remove("is-insert-before");
      el.classList.remove("is-insert-after");
    });
    var line = document.getElementById("insert-line");
    if (line) {
      line.hidden = true;
      line.style.cssText = "";
    }
  }

export function paintInsertLine(parent, visibleIndex, ignoreIds) {
    var line = document.getElementById("insert-line");
    var host = dropBody(parent) || hostElement(parent);
    if (!line || !host) return;
    var kids = visibleKids(parent, ignoreIds);
    var canvasRect = document.getElementById("canvas").getBoundingClientRect();
    var hostRect = host.getBoundingClientRect();
    var horizontal = rowDirection(parent);
    var before = visibleIndex > 0 ? hostElement(kids[visibleIndex - 1]) : null;
    var after = visibleIndex < kids.length ? hostElement(kids[visibleIndex]) : null;
    line.hidden = false;
    if (horizontal) {
      var x = hostRect.left + 8;
      if (before && after) x = (before.getBoundingClientRect().right + after.getBoundingClientRect().left) / 2;
      else if (before) x = before.getBoundingClientRect().right + 2;
      else if (after) x = after.getBoundingClientRect().left - 2;
      line.style.left = x - canvasRect.left + "px";
      line.style.top = hostRect.top - canvasRect.top + "px";
      line.style.width = "2px";
      line.style.height = Math.max(12, hostRect.height) + "px";
    } else {
      var y = hostRect.top + 8;
      if (before && after) y = (before.getBoundingClientRect().bottom + after.getBoundingClientRect().top) / 2;
      else if (before) y = before.getBoundingClientRect().bottom + 2;
      else if (after) y = after.getBoundingClientRect().top - 2;
      line.style.left = hostRect.left - canvasRect.left + "px";
      line.style.top = y - canvasRect.top + "px";
      line.style.width = Math.max(12, hostRect.width) + "px";
      line.style.height = "2px";
    }
  }

export function dropTargetAt(clientX, clientY, childType, ignoreIds) {
    var hint = nodeFromPoint(clientX, clientY, ignoreIds);
    var frame = hint
      ? hint.type === "frame"
        ? hint
        : frameContaining(hint.id)
      : frameUnderWorld(worldPoint(clientX, clientY));
    var start = hint && (CONTAINERS[hint.type] || hint.type === "frame" || hint.type === "table" || hint.type === "pdf")
      ? hint
      : hint
        ? parentOfNode(hint.id) || hint
        : frame;
    var parent = nearestLegalParent(childType, start, frame);
    if (!parent && childType === "page") {
      var wrapHost = start;
      while (wrapHost && wrapHost.type !== "frame" && wrapHost.type !== "group") {
        wrapHost = parentOfNode(wrapHost.id);
      }
      if (!wrapHost && frame) wrapHost = frame;
      if (wrapHost && (wrapHost.type === "frame" || wrapHost.type === "group")) parent = wrapHost;
    }
    var reason = parent ? null : adoptReason(childType, start || frame);
    if (!parent) {
      return { parent: start || frame || null, reason: reason || "Нет законного родителя", index: 0, visibleIndex: 0 };
    }
    var visibleIndex = isFlowParent(parent) ? insertIndexAtPoint(parent, clientX, clientY, ignoreIds) : (parent.children || []).length;
    return {
      parent: parent,
      reason: null,
      visibleIndex: visibleIndex,
      index: isFlowParent(parent) ? absoluteInsertIndex(parent, visibleIndex, ignoreIds) : (parent.children || []).length
    };
  }

export function paintDropHint(target, ignoreIds) {
    clearDropHint();
    if (!target || !target.parent) return;
    var el = hostElement(target.parent);
    if (el) el.classList.add(target.reason ? "is-drop-bad" : "is-drop");
    if (!target.reason && isFlowParent(target.parent)) paintInsertLine(target.parent, target.visibleIndex, ignoreIds);
    if (dom.statusCanvas) {
      dom.statusCanvas.textContent = target.reason
        ? target.reason
        : "Вставить в «" + parentKindLabel(target.parent) + "»";
    }
  }

export function siblingList(node) {
    if (!node) return [];
    if (node.type === "frame") {
      var located = pageOfFrame(node.id);
      return located ? located.page.frames : [];
    }
    var parent = parentOfNode(node.id);
    return parent && parent.children ? parent.children : [];
  }

export function reorderInList(list, ids, goal) {
    if (!list || !ids.length) return false;
    var moving = [];
    var rest = [];
    var firstMoving = -1;
    list.forEach(function (item, index) {
      if (ids.indexOf(item.id) >= 0) {
        if (firstMoving < 0) firstMoving = index;
        moving.push(item);
      } else rest.push(item);
    });
    if (!moving.length || firstMoving < 0) return false;
    var restBefore = 0;
    for (var i = 0; i < firstMoving; i += 1) {
      if (ids.indexOf(list[i].id) < 0) restBefore += 1;
    }
    var insertAt = goal === "start" ? 0 : goal === "end" ? rest.length : restBefore + goal;
    if (insertAt < 0 || insertAt > rest.length) return false;
    var next = rest.slice(0, insertAt).concat(moving, rest.slice(insertAt));
    var same = next.length === list.length;
    if (same) {
      for (var n = 0; n < next.length; n += 1) if (next[n].id !== list[n].id) same = false;
    }
    if (same) return false;
    list.length = 0;
    for (var p = 0; p < next.length; p += 1) list.push(next[p]);
    return true;
  }

export function moveSelectionOrder(goal) {
    var nodes = selectionList();
    if (!nodes.length) return;
    var groups = [];
    nodes.forEach(function (node) {
      var located = node.type === "frame" ? pageOfFrame(node.id) : null;
      var parent = node.type === "frame" ? null : parentOfNode(node.id);
      var key = located ? "page:" + located.page.id : parent ? parent.id : "";
      var group = null;
      for (var i = 0; i < groups.length; i += 1) if (groups[i].key === key) group = groups[i];
      if (!group) {
        group = {
          key: key,
          list: located ? located.page.frames : parent && parent.children,
          ids: []
        };
        groups.push(group);
      }
      group.ids.push(node.id);
    });
    var would = groups.some(function (group) {
      if (!group.list) return false;
      var copy = group.list.slice();
      return reorderInList(copy, group.ids, goal);
    });
    if (!would) return;
    remember();
    groups.forEach(function (group) {
      if (group.list) reorderInList(group.list, group.ids, goal);
    });
    state.statusNote = goal === "start" || goal === -1 ? "Порядок: раньше" : "Порядок: позже";
    render();
  }

export function adoptMany(nodes, parent, visibleIndex) {
    if (!parent || !nodes.length) return false;
    for (var i = 0; i < nodes.length; i += 1) {
      if (canMoveInto(nodes[i], parent)) return false;
    }
    nodes.forEach(function (node) {
      var current = parentOfNode(node.id);
      if (current && current.id === parent.id) return;
      removeNode(node.id);
    });
    if (!parent.children) parent.children = [];
    var ids = {};
    nodes.forEach(function (node) { ids[node.id] = true; });
    var rest = parent.children.filter(function (child) { return !ids[child.id]; });
    if (visibleIndex < 0) visibleIndex = 0;
    if (visibleIndex > rest.length) visibleIndex = rest.length;
    var next = rest.slice(0, visibleIndex).concat(nodes, rest.slice(visibleIndex));
    parent.children.length = 0;
    next.forEach(function (item) { parent.children.push(item); });
    return true;
  }
