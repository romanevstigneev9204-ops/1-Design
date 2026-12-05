import { dom } from "../dom.js";
import { followLink, placeComment, placeLink } from "../later/index.js";
import { remember } from "../model/history.js";
import { currentPage, findNode, focusSelection, frameContaining, select } from "../model/tree.js";
import { render } from "../render/chrome.js";
import { renderProperties } from "../render/properties.js";
import { state } from "../state.js";
import { canvasPoint } from "../util.js";

export function finishSelectDrag(event) {
    if (!state.selectDrag || event.pointerId !== state.selectDrag.id) return;
    var drag = state.selectDrag;
    state.selectDrag = null;
    if (dom.marqueeEl) dom.marqueeEl.hidden = true;
    if (!drag.moved) return;
    state.ignoreClickUntil = Date.now() + 400;
    var left = Math.min(drag.x, event.clientX);
    var right = Math.max(drag.x, event.clientX);
    var top = Math.min(drag.y, event.clientY);
    var bottom = Math.max(drag.y, event.clientY);
    var hits = [];
    var scope = drag.frameId ? dom.stage.querySelector('.form-sheet[data-id="' + drag.frameId + '"]') : dom.stage;
    if (scope) {
      scope.querySelectorAll(drag.frameId ? ".control" : ".form-sheet").forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.left < right && rect.right > left && rect.top < bottom && rect.bottom > top) hits.push(el.getAttribute("data-id"));
      });
    }
    if (drag.additive) {
      hits.forEach(function (id) {
        if (id && state.selectedIds.indexOf(id) < 0) state.selectedIds.push(id);
      });
      state.selectedId = state.selectedIds.length ? state.selectedIds[state.selectedIds.length - 1] : null;
    } else if (hits.length) {
      state.selectedIds = hits;
      state.selectedId = hits[hits.length - 1];
    } else focusSelection(null);
    render();
  }

export function bindSelectGestures() {
dom.viewport.addEventListener("click", function (event) {
    if (Date.now() < state.ignoreClickUntil) return;
    if (event.target.closest(".canvas-float")) return;
    if (event.target.closest(".user-guide")) return;
    if (state.selectedGuide) state.selectedGuide = null;
    var pin = event.target.closest("[data-comment]");
    if (pin) {
      state.activeCommentId = pin.getAttribute("data-comment");
      renderProperties();
      return;
    }
    if (state.laterTool === "comment") {
      placeComment(event);
      return;
    }
    if (state.laterTool === "link") {
      placeLink(event);
      return;
    }
    if (state.previewOn) {
      var tab = event.target.closest(".tab[data-id]");
      if (tab) {
        select(tab.getAttribute("data-id"));
        return;
      }
      var linked = event.target.closest(".control");
      if (linked) followLink(findNode(linked.getAttribute("data-id")));
      return;
    }
    if (state.canvasTool === "hand" || state.canvasTool === "zoom") return;
    if (event.target.closest(".resize-handle")) return;
    var toggle = event.target.closest("[data-toggle-group]");
    if (toggle) {
      var group = findNode(toggle.getAttribute("data-toggle-group"));
      if (group) {
        remember();
        if (group.behavior === "popup") group.open = group.open !== true ? true : false;
        else group.open = group.open === false;
        render();
      }
      return;
    }
    var node = event.target.closest("[data-id]");
    if (node && dom.viewport.contains(node)) {
      select(node.getAttribute("data-id"), event.shiftKey ? "toggle" : "replace");
      return;
    }
    var frame = frameContaining(state.selectedId) || currentPage().frames[0];
    if (frame) select(frame.id);
  });
dom.viewport.addEventListener("keydown", function (event) {
    if (event.key !== "Enter" && event.key !== " ") return;
    var node = event.target.closest("[data-id]");
    if (!node || !dom.viewport.contains(node)) return;
    event.preventDefault();
    select(node.getAttribute("data-id"));
  });
dom.viewport.addEventListener("pointerdown", function (event) {
    if (state.canvasTool !== "cursor" || state.armedType || state.laterTool || state.previewOn || event.button !== 0) return;
    if (event.target.closest(".control") || event.target.closest(".resize-handle") || event.target.closest(".form-caption") || event.target.closest(".ruler") || event.target.closest(".comment-pin") || event.target.closest(".user-guide") || event.target.closest(".canvas-float")) return;
    var body = event.target.closest(".form-sheet-body");
    var onCanvas = event.target === dom.viewport || event.target === dom.stage || event.target === dom.scaler || event.target.classList.contains("canvas-empty");
    if (!body && !onCanvas) return;
    state.selectDrag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      moved: false,
      additive: event.shiftKey,
      frameId: body ? body.closest(".form-sheet").getAttribute("data-id") : null
    };
  });
window.addEventListener("pointermove", function (event) {
    if (!state.selectDrag || event.pointerId !== state.selectDrag.id || !dom.marqueeEl) return;
    if (!state.selectDrag.moved && Math.abs(event.clientX - state.selectDrag.x) + Math.abs(event.clientY - state.selectDrag.y) <= 4) return;
    state.selectDrag.moved = true;
    var start = canvasPoint(state.selectDrag.x, state.selectDrag.y);
    var current = canvasPoint(event.clientX, event.clientY);
    dom.marqueeEl.hidden = false;
    dom.marqueeEl.style.left = Math.min(start.x, current.x) + "px";
    dom.marqueeEl.style.top = Math.min(start.y, current.y) + "px";
    dom.marqueeEl.style.width = Math.abs(start.x - current.x) + "px";
    dom.marqueeEl.style.height = Math.abs(start.y - current.y) + "px";
  });
window.addEventListener("pointerup", finishSelectDrag);
window.addEventListener("pointercancel", function (event) {
    if (!state.selectDrag || event.pointerId !== state.selectDrag.id) return;
    state.selectDrag = null;
    if (dom.marqueeEl) dom.marqueeEl.hidden = true;
  });
}
