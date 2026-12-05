import { dom } from "../dom.js";
import { applyElementName } from "../model/document.js";
import { remember } from "../model/history.js";
import { findNode, select, selectionList } from "../model/tree.js";
import { render, renderStatus } from "../render/chrome.js";
import { state } from "../state.js";
import { bodyPoint, isFlowParent, usesCharWidth } from "../util.js";
import { copySelection, deleteSelectedObject, duplicateSelection, pasteSelection, replaceFromClipboard } from "./clipboard.js";
import { canGroupSelection, canUngroupSelection, groupSelection, ungroupSelection } from "./group-align.js";
import { hugNode } from "./resize.js";

export function closeEditorMenu() {
    if (!dom.editorMenu) return;
    dom.editorMenu.hidden = true;
    dom.editorMenu.innerHTML = "";
  }

export function openEditorMenu(x, y) {
    if (!dom.editorMenu) return;
    var items = [
      ["Дублировать", "Ctrl+D", duplicateSelection, true],
      ["Копировать", "Ctrl+C", function () { copySelection(false); }, true],
      ["Вырезать", "Ctrl+X", function () { copySelection(true); }, true],
      ["Вставить", "Ctrl+V", function () { pasteSelection("new"); }, true],
      ["Вставить сюда", "", function () { pasteSelection("here"); }, true],
      ["Вставить поверх", "Ctrl+Shift+V", function () { pasteSelection("over"); }, true],
      ["Заменить из буфера", "Ctrl+Shift+R", replaceFromClipboard, true],
      ["Группировать", "Ctrl+G", groupSelection, canGroupSelection()],
      ["Разгруппировать", "Ctrl+Shift+G", ungroupSelection, canUngroupSelection()],
      ["Скрыть", "Ctrl+Shift+H", function () {
        var nodes = selectionList();
        if (!nodes.length) return;
        remember();
        nodes.forEach(function (node) { node.visible = false; });
        render();
      }, true],
      ["Заблокировать", "", function () {
        var nodes = selectionList();
        if (!nodes.length) return;
        remember();
        nodes.forEach(function (node) { node.locked = true; });
        render();
      }, true],
      ["Размер по содержимому", "", function () {
        var nodes = selectionList();
        if (!nodes.length) return;
        remember();
        nodes.forEach(hugNode);
        state.statusNote = "Размер по содержимому";
        render();
      }, true],
      ["Удалить", "Delete", deleteSelectedObject, true]
    ];
    dom.editorMenu.innerHTML = items
      .map(function (item, index) {
        return (
          '<button type="button" data-menu="' +
          index +
          '"' +
          (item[3] ? "" : " disabled") +
          "><span>" +
          item[0] +
          "</span>" +
          (item[1] ? "<kbd>" + item[1] + "</kbd>" : "") +
          "</button>"
        );
      })
      .join("");
    dom.editorMenu.hidden = false;
    dom.editorMenu.style.left = x + "px";
    dom.editorMenu.style.top = y + "px";
    var rect = dom.editorMenu.getBoundingClientRect();
    if (rect.right > window.innerWidth - 8) dom.editorMenu.style.left = Math.max(8, window.innerWidth - rect.width - 8) + "px";
    if (rect.bottom > window.innerHeight - 8) dom.editorMenu.style.top = Math.max(8, window.innerHeight - rect.height - 8) + "px";
    dom.editorMenu.querySelectorAll("button").forEach(function (button) {
      button.addEventListener("click", function () {
        if (button.disabled) return;
        var action = items[Number(button.getAttribute("data-menu"))][2];
        closeEditorMenu();
        action();
      });
    });
  }

export function startInlineEdit(node, field, target) {
    if (!node || !target) return;
    if (field === "title" && node.type === "frame") return;
    if (target.querySelector && target.querySelector("input")) return;
    var input = document.createElement("input");
    input.className = "title-input inline-edit";
    input.value = field === "name" ? node.name || "" : node.title || "";
    input.setAttribute("aria-label", field === "name" ? "Имя элемента" : "Заголовок");
    var host = target;
    var previous = host.textContent;
    host.textContent = "";
    host.appendChild(input);
    input.focus();
    input.select();
    var done = false;
    function finish(save) {
      if (done) return;
      done = true;
      if (save) {
        if (field === "name") {
          remember();
          var err = applyElementName(node, input.value);
          if (err) state.statusNote = err;
        } else {
          remember();
          node.title = input.value;
        }
      }
      if (input.parentNode) input.parentNode.removeChild(input);
      render();
    }
    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        finish(true);
      }
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        finish(false);
      }
    });
    input.addEventListener("blur", function () {
      finish(true);
    });
    void previous;
  }

export function bindContextMenu() {
dom.viewport.addEventListener("dblclick", function (event) {
    if (state.previewOn || state.canvasTool === "hand" || state.canvasTool === "zoom") return;
    var handle = event.target.closest(".resize-handle");
    if (handle && dom.viewport.contains(handle)) {
      var host = handle.closest(".control") || handle.closest(".form-sheet");
      var sized = host ? findNode(host.getAttribute("data-id")) : null;
      if (sized && usesCharWidth(sized)) {
        state.statusNote = "У поля размер в символах";
        renderStatus();
        return;
      }
      if (sized && (sized.type === "frame" || isFlowParent(sized))) {
        remember();
        hugNode(sized);
        state.statusNote = "Размер по содержимому";
        render();
      }
      return;
    }
    if (event.target.closest(".form-caption")) return;
    var title = event.target.closest(".js-title");
    if (!title || !dom.viewport.contains(title)) return;
    var id = title.getAttribute("data-title-for") || (title.closest("[data-id]") && title.closest("[data-id]").getAttribute("data-id"));
    var node = id ? findNode(id) : null;
    if (node && node.type !== "frame") startInlineEdit(node, "title", title);
  });
dom.viewport.addEventListener("contextmenu", function (event) {
    if (event.target.closest(".canvas-float")) return;
    event.preventDefault();
    var body = event.target.closest(".form-sheet-body");
    if (body) {
      var point = bodyPoint(event, body);
      state.menuPoint = { frameId: body.closest(".form-sheet").getAttribute("data-id"), x: point.x, y: point.y };
    } else state.menuPoint = null;
    var hit = event.target.closest(".control") || event.target.closest(".form-sheet");
    if (hit && state.selectedIds.indexOf(hit.getAttribute("data-id")) < 0) select(hit.getAttribute("data-id"));
    openEditorMenu(event.clientX, event.clientY);
  });
}
