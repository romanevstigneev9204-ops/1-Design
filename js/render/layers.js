import { CONTAINERS, ICONS, TYPES } from "../catalog.js";
import { dom } from "../dom.js";
import { startInlineEdit } from "../interact/context-menu.js";
import { remember } from "../model/history.js";
import { adoptMany, adoptReason, canMoveInto, clearDropHint, nearestLegalParent, visibleKids } from "../model/parent.js";
import { pageExtras } from "../model/persist.js";
import { currentPage, findNode, frameContaining, parentOfNode, select, selectionList } from "../model/tree.js";
import { state } from "../state.js";
import { escapeHtml, parentKindLabel, shownTitle } from "../util.js";
import { markSelection, render } from "./chrome.js";

export function layerMatches(node, query) {
    if (!query) return true;
    var hay = ((node.name || "") + " " + (node.title || "") + " " + (node.view || "") + " " + (TYPES[node.type] ? TYPES[node.type].label : "")).toLowerCase();
    return hay.indexOf(query) >= 0;
  }

export function layerVisibleInSearch(node, query) {
    if (!query) return true;
    if (layerMatches(node, query)) return true;
    return (node.children || []).some(function (child) {
      return layerVisibleInSearch(child, query);
    });
  }

export function layerMiniSvg(kind, on) {
    if (kind === "eye") {
      if (!on) {
        return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8s2.4-4 6-4 6 4 6 4-2.4 4-6 4-6-4-6-4Z" fill="none" stroke="currentColor" stroke-width="1.3"></path><circle cx="8" cy="8" r="1.6" fill="none" stroke="currentColor" stroke-width="1.3"></circle><path d="M3 13 13 3" stroke="currentColor" stroke-width="1.3"></path></svg>';
      }
      return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8s2.4-4 6-4 6 4 6 4-2.4 4-6 4-6-4-6-4Z" fill="none" stroke="currentColor" stroke-width="1.3"></path><circle cx="8" cy="8" r="1.6" fill="none" stroke="currentColor" stroke-width="1.3"></circle></svg>';
    }
    if (kind === "lock") {
      if (on) {
        return '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"></rect><path d="M5.4 7V5.2a2.6 2.6 0 0 1 5.2 0" fill="none" stroke="currentColor" stroke-width="1.3"></path></svg>';
      }
      return '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"></rect><path d="M5.4 7V5.2a2.6 2.6 0 0 1 5.2 0V7" fill="none" stroke="currentColor" stroke-width="1.3"></path></svg>';
    }
    return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4.5 10 8 6 11.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
  }

export function highlightMatch(text, query) {
    var value = String(text || "");
    if (!query) return escapeHtml(value);
    var lower = value.toLowerCase();
    var at = lower.indexOf(query);
    if (at < 0) return escapeHtml(value);
    return (
      escapeHtml(value.slice(0, at)) +
      '<mark class="layer-hit">' +
      escapeHtml(value.slice(at, at + query.length)) +
      "</mark>" +
      escapeHtml(value.slice(at + query.length))
    );
  }

export function layerIcon(node) {
    if (node.type === "checkbox") {
      if (node.checkKind === "switch") return ICONS.checkSwitch || ICONS.track;
      if (node.checkKind === "tumbler") return ICONS.checkTumbler || ICONS.check;
    }
    if (node.type === "frame") return ICONS.form;
    var key = (TYPES[node.type] || {}).icon;
    if (node.type === "group" || key === "group") return "";
    return ICONS[key] || ICONS.form;
  }

export function layerButton(node) {
    var empty = !String(node.title).trim();
    var current = state.selectedIds.indexOf(node.id) >= 0 ? ' aria-current="true"' : "";
    var icon = layerIcon(node);
    var hidden = node.visible === false;
    var locked = !!node.locked;
    var hasKids = !!(node.children && node.children.length);
    var folded = !!state.layerFold[node.id];
    var twistCls = "layer-mini layer-twist" + (hasKids ? "" : " is-empty") + (folded ? " is-closed" : "");
    var query = String(state.layerQuery || "").trim().toLowerCase();
    var nameText = node.name || shownTitle(node);
    var titleText = node.title || "";
    return (
      '<div class="layer-line">' +
      '<button type="button" class="' +
      twistCls +
      '" data-layer-fold="' +
      node.id +
      '" aria-label="' +
      (folded ? "Развернуть слой" : "Свернуть слой") +
      '"' +
      (hasKids ? "" : " tabindex=\"-1\"") +
      ">" +
      layerMiniSvg("twist", !folded) +
      "</button>" +
      '<button type="button" class="layer-item' +
      (hidden ? " is-dim" : "") +
      '" data-id="' +
      node.id +
      '" title="' +
      escapeHtml(nameText + (titleText && titleText !== nameText ? " · " + titleText : "")) +
      '"' +
      current +
      ">" +
      icon +
      '<span class="layer-text"><span class="layer-title' +
      (empty ? " is-placeholder" : "") +
      '">' +
      highlightMatch(nameText, query) +
      "</span>" +
      (titleText && titleText !== nameText
        ? '<span class="layer-sub">' + highlightMatch(titleText, query) + "</span>"
        : "") +
      "</span></button>" +
      '<button type="button" class="layer-mini' +
      (hidden ? " is-off" : "") +
      '" data-layer-eye="' +
      node.id +
      '" aria-label="' +
      (hidden ? "Показать" : "Скрыть") +
      '" title="' +
      (hidden ? "Показать" : "Скрыть") +
      '">' +
      layerMiniSvg("eye", !hidden) +
      "</button>" +
      '<button type="button" class="layer-mini' +
      (locked ? " is-off" : "") +
      '" data-layer-lock="' +
      node.id +
      '" aria-label="' +
      (locked ? "Разблокировать" : "Заблокировать") +
      '" title="' +
      (locked ? "Разблокировать" : "Заблокировать") +
      '">' +
      layerMiniSvg("lock", locked) +
      "</button></div>"
    );
  }

export function layerBranch(node, query) {
    if (!layerVisibleInSearch(node, query)) return "";
    var nested = "";
    var kids = node.children || [];
    var folded = !!state.layerFold[node.id] && !query;
    if (kids.length && !folded) {
      var items = kids
        .map(function (child) {
          var branch = layerBranch(child, query);
          return branch ? "<li>" + branch + "</li>" : "";
        })
        .join("");
      if (items) nested = '<ul class="layer-children">' + items + "</ul>";
    } else if (node.type === "frame" && !kids.length) {
      nested = '<p class="layers-empty">На форме нет элементов</p>';
    }
    return layerButton(node) + nested;
  }

export function renderLayers() {
    var page = pageExtras(currentPage());
    var frames = page.frames;
    var query = String(state.layerQuery || "").trim().toLowerCase();
    if (!frames.length) {
      dom.layerTree.innerHTML = '<p class="layers-empty">На странице нет форм</p>';
      return;
    }
    var tree =
      '<ul class="layer-root">' +
      frames
        .map(function (frame) {
          var branch = layerBranch(frame, query);
          return branch ? "<li>" + branch + "</li>" : "";
        })
        .join("") +
      "</ul>";
    dom.layerTree.innerHTML = tree;
    if (query && !dom.layerTree.querySelector(".layer-item")) {
      dom.layerTree.innerHTML = '<p class="layers-empty">Ничего не найдено</p>';
    }
  }

export function bindLayers() {
if (dom.layerSearch) {
    dom.layerSearch.addEventListener("input", function () {
      state.layerQuery = dom.layerSearch.value;
      renderLayers();
      markSelection();
    });
  }
dom.layerTree.addEventListener("click", function (event) {
    if (state.skipLayerClick) {
      state.skipLayerClick = false;
      return;
    }
    if (event.target.closest(".inline-edit")) return;
    var fold = event.target.closest("[data-layer-fold]");
    if (fold) {
      var foldId = fold.getAttribute("data-layer-fold");
      state.layerFold[foldId] = !state.layerFold[foldId];
      renderLayers();
      markSelection();
      return;
    }
    var eye = event.target.closest("[data-layer-eye]");
    if (eye) {
      var eyeNode = findNode(eye.getAttribute("data-layer-eye"));
      if (!eyeNode) return;
      remember();
      eyeNode.visible = eyeNode.visible === false;
      render();
      return;
    }
    var lock = event.target.closest("[data-layer-lock]");
    if (lock) {
      var lockNode = findNode(lock.getAttribute("data-layer-lock"));
      if (!lockNode) return;
      remember();
      lockNode.locked = !lockNode.locked;
      render();
      return;
    }
    var row = event.target.closest(".layer-item");
    if (!row) return;
    var rowId = row.getAttribute("data-id");
    var nameEl = event.target.closest(".layer-title");
    if (nameEl && !row.contains(nameEl)) nameEl = null;
    var wasSelected = !!(state.layerPress && state.layerPress.nodeId === rowId && state.layerPress.wasSelected);
    var single = !event.shiftKey && state.selectedId === rowId && state.selectedIds.length === 1;
    if (nameEl && single && wasSelected) {
      var node = findNode(rowId);
      if (node) startInlineEdit(node, "name", nameEl);
      return;
    }
    if (single && wasSelected) return;
    select(rowId, event.shiftKey ? "toggle" : "replace");
  });
dom.layerTree.addEventListener("dblclick", function (event) {
    if (event.target.closest(".inline-edit")) return;
    if (event.target.closest("[data-layer-fold], [data-layer-eye], [data-layer-lock]")) return;
    var row = event.target.closest(".layer-item");
    if (!row) return;
    var node = findNode(row.getAttribute("data-id"));
    var title = row.querySelector(".layer-title") || row;
    if (node) startInlineEdit(node, "name", title);
  });
dom.layerTree.addEventListener("pointerdown", function (event) {
    if (event.button !== 0 || state.previewOn) return;
    if (event.target.closest(".inline-edit")) return;
    if (event.target.closest("[data-layer-fold], [data-layer-eye], [data-layer-lock]")) return;
    var row = event.target.closest(".layer-item");
    if (!row || !dom.layerTree.contains(row)) return;
    var id = row.getAttribute("data-id");
    if (!id) return;
    var wasSelected = state.selectedIds.indexOf(id) >= 0;
    if (!wasSelected) {
      state.selectedIds = [id];
      state.selectedId = id;
    }
    state.layerPress = { nodeId: id, wasSelected: wasSelected };
    state.layerDrag = {
      id: event.pointerId,
      startY: event.clientY,
      moved: false,
      nodeId: id
    };
  });
window.addEventListener("pointermove", function (event) {
    if (!state.layerDrag || event.pointerId !== state.layerDrag.id) return;
    if (!state.layerDrag.moved && Math.abs(event.clientY - state.layerDrag.startY) <= 4) return;
    state.layerDrag.moved = true;
    state.skipLayerClick = true;
    var nodes = selectionList().filter(function (node) { return node.type !== "frame"; });
    if (!nodes.length) return;
    var over = document.elementFromPoint(event.clientX, event.clientY);
    var row = over && over.closest ? over.closest(".layer-item") : null;
    var hint = row ? findNode(row.getAttribute("data-id")) : null;
    var sample = nodes[0];
    var start = hint && (CONTAINERS[hint.type] || hint.type === "frame") ? hint : hint ? parentOfNode(hint.id) || hint : null;
    var frame = hint ? (hint.type === "frame" ? hint : frameContaining(hint.id)) : null;
    var parent = nearestLegalParent(sample.type, start, frame);
    var target;
    if (!parent) {
      target = { parent: start || frame, reason: adoptReason(sample.type, start || frame) || "Нет законного родителя", visibleIndex: 0 };
    } else {
      var visibleIndex = (parent.children || []).length;
      if (hint && parentOfNode(hint.id) && parentOfNode(hint.id).id === parent.id) {
        var kids = visibleKids(parent, nodes.map(function (node) { return node.id; }));
        for (var i = 0; i < kids.length; i += 1) {
          if (kids[i].id === hint.id) {
            var hintRow = dom.layerTree.querySelector('.layer-item[data-id="' + hint.id + '"]');
            var rect = hintRow ? hintRow.getBoundingClientRect() : null;
            visibleIndex = rect && event.clientY > rect.top + rect.height / 2 ? i + 1 : i;
            break;
          }
        }
      }
      var blocked = null;
      nodes.forEach(function (node) {
        var why = canMoveInto(node, parent);
        if (why && !blocked) blocked = why;
      });
      target = { parent: parent, reason: blocked, visibleIndex: visibleIndex };
    }
    state.layerDrag.drop = target;
    clearDropHint();
    var intoParent = hint && target.parent && hint.id === target.parent.id;
    if (target.reason) {
      if (row) row.classList.add("is-drop-bad");
    } else if (intoParent) {
      if (row) row.classList.add("is-drop");
    } else if (row) {
      var kids = target.parent ? visibleKids(target.parent, nodes.map(function (node) { return node.id; })) : [];
      var before = target.visibleIndex < kids.length && kids[target.visibleIndex] && kids[target.visibleIndex].id === hint.id;
      row.classList.add(before ? "is-insert-before" : "is-insert-after");
    }
    if (dom.statusCanvas) {
      dom.statusCanvas.textContent = target.reason || ("Вставить в «" + parentKindLabel(target.parent) + "»");
    }
  });
window.addEventListener("pointerup", function (event) {
    if (!state.layerDrag || event.pointerId !== state.layerDrag.id) return;
    var drag = state.layerDrag;
    state.layerDrag = null;
    clearDropHint();
    if (!drag.moved || !drag.drop) return;
    state.skipLayerClick = true;
    var nodes = selectionList().filter(function (node) { return node.type !== "frame"; });
    if (!nodes.length) return;
    if (drag.drop.reason || !drag.drop.parent) {
      state.statusNote = drag.drop.reason || "Нет законного родителя";
      render();
      return;
    }
    remember();
    adoptMany(nodes, drag.drop.parent, drag.drop.visibleIndex);
    render();
  });
}
