import { syncGridScale } from "../chrome/grid.js";
import { drawRulers, renderMeasures } from "../chrome/rulers-guides.js";
import { dom } from "../dom.js";
import { currentPage, selectionList } from "../model/tree.js";
import { state } from "../state.js";
import { CANVAS_MIN, CANVAS_SIZE, canvasOffset, canvasPoint, hostElement } from "../util.js";

export function setZoom(value) {
    var percent = Math.round(value * 100);
    if (percent < 10) percent = 10;
    if (percent > 400) percent = 400;
    state.zoom = percent / 100;
    applyZoom();
  }

export function setZoomAt(value, clientX, clientY) {
    var rect = dom.stage.getBoundingClientRect();
    var localX = (clientX - rect.left) / state.zoom;
    var localY = (clientY - rect.top) / state.zoom;
    var previous = state.zoom;
    setZoom(value);
    if (state.zoom === previous) return;
    state.panX += localX * (previous - state.zoom);
    state.panY += localY * (previous - state.zoom);
    applyZoom();
    if (state.altHeld) renderMeasures();
  }

export function frameCamera() {
    state.panX = -((-50) - CANVAS_MIN) * state.zoom;
    state.panY = -((-50) - CANVAS_MIN) * state.zoom;
  }

export function clampPan() {
    var width = dom.viewport.clientWidth;
    var height = dom.viewport.clientHeight;
    var limitX = CANVAS_SIZE * state.zoom - width;
    var limitY = CANVAS_SIZE * state.zoom - height;
    if (limitX <= 0) state.panX = (width - CANVAS_SIZE * state.zoom) / 2;
    else {
      if (state.panX > 0) state.panX = 0;
      if (state.panX < -limitX) state.panX = -limitX;
    }
    if (limitY <= 0) state.panY = (height - CANVAS_SIZE * state.zoom) / 2;
    else {
      if (state.panY > 0) state.panY = 0;
      if (state.panY < -limitY) state.panY = -limitY;
    }
  }

export function applyZoom() {
    clampPan();
    dom.stage.style.transform = "scale(" + state.zoom + ")";
    dom.scaler.style.width = Math.ceil(dom.stage.offsetWidth * state.zoom) + "px";
    dom.scaler.style.height = Math.ceil(dom.stage.offsetHeight * state.zoom) + "px";
    dom.scaler.style.transform = "translate(" + state.panX + "px," + state.panY + "px)";
    if (dom.zoomLabel) dom.zoomLabel.textContent = Math.round(state.zoom * 100) + "%";
    drawRulers();
    syncGridScale();
  }

export function finishZoomDrag(event) {
    if (!state.zoomDrag || event.pointerId !== state.zoomDrag.id) return;
    var drag = state.zoomDrag;
    state.zoomDrag = null;
    if (dom.marqueeEl) dom.marqueeEl.hidden = true;
    state.ignoreClickUntil = Date.now() + 400;
    if (drag.moved) {
      var left = Math.min(drag.x, event.clientX);
      var right = Math.max(drag.x, event.clientX);
      var top = Math.min(drag.y, event.clientY);
      var bottom = Math.max(drag.y, event.clientY);
      var stageRect = dom.stage.getBoundingClientRect();
      var x = (left - stageRect.left) / state.zoom + CANVAS_MIN;
      var y = (top - stageRect.top) / state.zoom + CANVAS_MIN;
      var w = (right - left) / state.zoom;
      var h = (bottom - top) / state.zoom;
      if (w > 8 && h > 8) fitWorldBox(x, y, w, h, 24);
      return;
    }
    if (drag.out) setZoomAt(state.zoom / 1.6, drag.x, drag.y);
    else setZoomAt(state.zoom * 1.6, drag.x, drag.y);
  }

export function fitWorldBox(x, y, w, h, pad) {
    pad = pad || 48;
    var width = dom.viewport.clientWidth;
    var height = dom.viewport.clientHeight;
    if (width < 40 || height < 40) return;
    var next = Math.min((width - pad * 2) / Math.max(1, w), (height - pad * 2) / Math.max(1, h));
    setZoom(next);
    var cx = canvasOffset(x + w / 2) * state.zoom;
    var cy = canvasOffset(y + h / 2) * state.zoom;
    state.panX = width / 2 - cx;
    state.panY = height / 2 - cy;
    applyZoom();
  }

export function fitPageView() {
    var frames = currentPage().frames;
    if (!frames.length) return;
    var x = Infinity;
    var y = Infinity;
    var r = -Infinity;
    var b = -Infinity;
    frames.forEach(function (frame) {
      x = Math.min(x, frame.x);
      y = Math.min(y, frame.y);
      r = Math.max(r, frame.x + frame.width);
      b = Math.max(b, frame.y + frame.height);
    });
    fitWorldBox(x, y, r - x, b - y, 64);
  }

export function fitSelectionView() {
    var nodes = selectionList();
    if (!nodes.length) {
      fitPageView();
      return;
    }
    var x = Infinity;
    var y = Infinity;
    var r = -Infinity;
    var b = -Infinity;
    nodes.forEach(function (node) {
      if (node.type === "frame") {
        x = Math.min(x, node.x);
        y = Math.min(y, node.y);
        r = Math.max(r, node.x + node.width);
        b = Math.max(b, node.y + node.height);
        return;
      }
      var el = hostElement(node);
      if (!el) return;
      var rect = el.getBoundingClientRect();
      var stageRect = dom.stage.getBoundingClientRect();
      var localX = (rect.left - stageRect.left) / state.zoom + CANVAS_MIN;
      var localY = (rect.top - stageRect.top) / state.zoom + CANVAS_MIN;
      var w = rect.width / state.zoom;
      var h = rect.height / state.zoom;
      x = Math.min(x, localX);
      y = Math.min(y, localY);
      r = Math.max(r, localX + w);
      b = Math.max(b, localY + h);
    });
    if (!isFinite(x)) return;
    fitWorldBox(x, y, r - x, b - y, 72);
  }

export function bindCamera() {
dom.viewport.addEventListener(
    "wheel",
    function (event) {
      event.preventDefault();
      if (!event.ctrlKey) {
        state.panY -= event.deltaY;
        applyZoom();
        if (state.altHeld) renderMeasures();
        return;
      }
      if (!event.deltaY) return;
      var direction = event.deltaY > 0 ? -1 : 1;
      setZoomAt(state.zoom + direction * 0.1, event.clientX, event.clientY);
    },
    { passive: false }
  );
dom.viewport.addEventListener("pointerdown", function (event) {
    if (state.canvasTool !== "zoom" || state.armedType || state.laterTool || state.previewOn || event.button !== 0) return;
    if (event.target.closest(".canvas-float") || event.target.closest(".component-dock") || event.target.closest(".ruler")) return;
    state.zoomDrag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      moved: false,
      out: event.altKey
    };
    event.preventDefault();
  });
window.addEventListener("pointermove", function (event) {
    if (!state.zoomDrag || event.pointerId !== state.zoomDrag.id || !dom.marqueeEl) return;
    if (!state.zoomDrag.moved && Math.abs(event.clientX - state.zoomDrag.x) + Math.abs(event.clientY - state.zoomDrag.y) <= 4) return;
    state.zoomDrag.moved = true;
    var start = canvasPoint(state.zoomDrag.x, state.zoomDrag.y);
    var current = canvasPoint(event.clientX, event.clientY);
    dom.marqueeEl.hidden = false;
    dom.marqueeEl.style.left = Math.min(start.x, current.x) + "px";
    dom.marqueeEl.style.top = Math.min(start.y, current.y) + "px";
    dom.marqueeEl.style.width = Math.abs(start.x - current.x) + "px";
    dom.marqueeEl.style.height = Math.abs(start.y - current.y) + "px";
  });
window.addEventListener("pointerup", finishZoomDrag);
window.addEventListener("pointercancel", function (event) {
    if (!state.zoomDrag || event.pointerId !== state.zoomDrag.id) return;
    state.zoomDrag = null;
    if (dom.marqueeEl) dom.marqueeEl.hidden = true;
  });
}
