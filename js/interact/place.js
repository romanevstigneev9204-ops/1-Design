import { dom } from "../dom.js";
import { addElement } from "../model/document.js";
import { clearDropHint, dropTargetAt, localPointInParent, paintDropHint } from "../model/parent.js";
import { findNode } from "../model/tree.js";
import { renderStatus } from "../render/chrome.js";
import { state } from "../state.js";
import { bodyPoint, placeBox } from "../util.js";
import { selectCanvasTool } from "./tools.js";

export function cancelPlaceDrag() {
    if (!state.placeDrag) return;
    if (state.placeDrag.marquee.parentNode) state.placeDrag.marquee.parentNode.removeChild(state.placeDrag.marquee);
    state.placeDrag = null;
    clearDropHint();
  }

export function finishPlaceDrag(event) {
    if (!state.placeDrag || event.pointerId !== state.placeDrag.id) return;
    var drag = state.placeDrag;
    var point = bodyPoint(event, drag.body);
    var box = placeBox(drag, point.x, point.y);
    var target = dropTargetAt(event.clientX, event.clientY, drag.type, []);
    cancelPlaceDrag();
    clearDropHint();
    state.ignoreClickUntil = Date.now() + 400;
    if (!drag.type) return;
    if (!target.parent || target.reason) {
      state.statusNote = (target && target.reason) || "Нет законного родителя";
      renderStatus();
      return;
    }
    var local = localPointInParent(target.parent, event.clientX, event.clientY);
    var placed = false;
    if (drag.moved) {
      var width = Math.max(16, box.width);
      var height = Math.max(16, box.height);
      var origin = target.parent.type === "frame" ? { x: box.x, y: box.y } : local;
      placed = addElement(drag.type, target.parent, origin.x, origin.y, width, height, target.index);
    } else {
      var click = target.parent.type === "frame" ? { x: Math.max(0, drag.startX), y: Math.max(0, drag.startY) } : local;
      placed = addElement(drag.type, target.parent, click.x, click.y, undefined, undefined, target.index);
    }
    if (placed) selectCanvasTool("cursor");
  }

export function bindPlace() {
dom.viewport.addEventListener("pointerdown", function (event) {
    if (!state.armedType || state.canvasTool === "hand" || state.laterTool || state.previewOn || event.button !== 0) return;
    if (event.target.closest(".resize-handle") || event.target.closest(".canvas-float") || event.target.closest(".ruler") || event.target.closest(".component-dock")) return;
    var sheet = event.target.closest(".form-sheet");
    if (!sheet || !dom.viewport.contains(sheet)) return;
    var frame = findNode(sheet.getAttribute("data-id"));
    if (!frame) return;
    var body = sheet.querySelector(".form-sheet-body") || sheet;
    var start = bodyPoint(event, body);
    var marquee = document.createElement("div");
    marquee.className = "place-marquee";
    marquee.hidden = true;
    body.appendChild(marquee);
    state.placeDrag = {
      id: event.pointerId,
      body: body,
      frame: frame,
      type: state.armedType,
      startX: start.x,
      startY: start.y,
      clientX: event.clientX,
      clientY: event.clientY,
      marquee: marquee,
      moved: false
    };
    paintDropHint(dropTargetAt(event.clientX, event.clientY, state.armedType, []), []);
    try {
      body.setPointerCapture(event.pointerId);
    } catch (error) {
      /* synthetic pointers in tests have nothing to capture */
    }
    event.preventDefault();
  });
window.addEventListener("pointermove", function (event) {
    if (state.armedType && !state.placeDrag && state.canvasTool !== "hand" && !state.laterTool && !state.previewOn) {
      if (dom.viewport.contains(event.target) && !event.target.closest(".component-dock") && !event.target.closest(".canvas-float")) {
        paintDropHint(dropTargetAt(event.clientX, event.clientY, state.armedType, []), []);
      } else clearDropHint();
    }
    if (!state.placeDrag || event.pointerId !== state.placeDrag.id) return;
    var point = bodyPoint(event, state.placeDrag.body);
    var box = placeBox(state.placeDrag, point.x, point.y);
    state.placeDrag.moved = box.width > 4 || box.height > 4;
    state.placeDrag.clientX = event.clientX;
    state.placeDrag.clientY = event.clientY;
    state.placeDrag.marquee.hidden = !state.placeDrag.moved;
    paintDropHint(dropTargetAt(event.clientX, event.clientY, state.placeDrag.type, []), []);
    if (!state.placeDrag.moved) return;
    state.placeDrag.marquee.style.left = box.x + "px";
    state.placeDrag.marquee.style.top = box.y + "px";
    state.placeDrag.marquee.style.width = box.width + "px";
    state.placeDrag.marquee.style.height = box.height + "px";
  });
window.addEventListener("pointerup", finishPlaceDrag);
window.addEventListener("pointercancel", function (event) {
    if (!state.placeDrag || event.pointerId !== state.placeDrag.id) return;
    cancelPlaceDrag();
  });
}
