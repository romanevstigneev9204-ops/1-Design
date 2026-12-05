import { dom } from "../dom.js";
import { remember } from "../model/history.js";
import { findNode, focusSelection } from "../model/tree.js";
import { applyNodeBox, fitStage } from "../render/canvas.js";
import { markSelection, syncDocName, updateFrameActions } from "../render/chrome.js";
import { renderProperties, syncCoordFields } from "../render/properties.js";
import { state } from "../state.js";
import { BUTTON_TYPES } from "../catalog.js";
import { CANVAS_MAX, CANVAS_MIN, CHAR_PX, canHugContent, FORM_LINE_PX, hostElement, hugsContent, isFlowChild, isFlowParent, isLocked, minNodeSize, MULTI_MIN_H, nodeSize, setHugContent, usesCharWidth } from "../util.js";
import { applyZoom } from "./camera.js";

export function resizeToPointer(event) {
    if (!state.resizeDrag) return;
    var node = state.resizeDrag.node;
    var startDx = (event.clientX - state.resizeDrag.startX) / state.zoom;
    var startDy = (event.clientY - state.resizeDrag.startY) / state.zoom;
    if (!state.resizeDrag.remembered) {
      if (Math.abs(startDx) < 0.5 && Math.abs(startDy) < 0.5) return;
      remember();
      state.resizeDrag.remembered = true;
      if (canHugContent(node) && hugsContent(node)) {
        setHugContent(node, false);
        applyNodeBox(node, state.resizeDrag.el);
      }
    }
    var edge = state.resizeDrag.edge;
    var dx = (event.clientX - state.resizeDrag.startX) / state.zoom;
    var dy = (event.clientY - state.resizeDrag.startY) / state.zoom;
    var fromCenter = event.altKey;
    var keepRatio = event.shiftKey && state.resizeDrag.ratio;
    var x = state.resizeDrag.x;
    var y = state.resizeDrag.y;
    var width = state.resizeDrag.width;
    var height = state.resizeDrag.height;
    var has = function (part) {
      return edge.indexOf(part) !== -1;
    };
    if (fromCenter) {
      if (has("e") || has("w")) {
        width = state.resizeDrag.width + (has("e") ? dx : -dx) * 2;
        x = state.resizeDrag.x - (has("e") ? dx : -dx);
      }
      if (has("s") || has("n")) {
        height = state.resizeDrag.height + (has("s") ? dy : -dy) * 2;
        y = state.resizeDrag.y - (has("s") ? dy : -dy);
      }
    } else {
      if (has("e")) width = state.resizeDrag.width + dx;
      if (has("w")) {
        x = state.resizeDrag.x + dx;
        width = state.resizeDrag.width - dx;
      }
      if (has("s")) height = state.resizeDrag.height + dy;
      if (has("n")) {
        y = state.resizeDrag.y + dy;
        height = state.resizeDrag.height - dy;
      }
    }
    if (keepRatio) {
      var ratio = state.resizeDrag.ratio;
      if (has("e") || has("w")) height = width / ratio;
      else width = height * ratio;
      if (fromCenter) {
        x = state.resizeDrag.x + (state.resizeDrag.width - width) / 2;
        y = state.resizeDrag.y + (state.resizeDrag.height - height) / 2;
      } else {
        if (has("w") && !has("e")) x = state.resizeDrag.x + state.resizeDrag.width - width;
        if (has("n") && !has("s")) y = state.resizeDrag.y + state.resizeDrag.height - height;
      }
    }
    var min = minNodeSize(node);
    if (width < min.w) {
      if ((has("w") && !has("e")) || fromCenter) x = x + width - min.w;
      width = min.w;
    }
    if (height < min.h) {
      if ((has("n") && !has("s")) || fromCenter) y = y + height - min.h;
      height = min.h;
    }
    if (node.type === "frame") {
      if (x < CANVAS_MIN) x = CANVAS_MIN;
      if (y < CANVAS_MIN) y = CANVAS_MIN;
      if (x > CANVAS_MAX) x = CANVAS_MAX;
      if (y > CANVAS_MAX) y = CANVAS_MAX;
    } else if (!isFlowChild(node)) {
      if (x < 0) x = 0;
      if (y < 0) y = 0;
    }
    if (node.type === "frame" || !isFlowChild(node)) {
      node.x = Math.round(x);
      node.y = Math.round(y);
    }
    node.width = Math.round(width);
    node.height = Math.round(height);
    if (usesCharWidth(node)) {
      node.widthChars = Math.max(1, Math.round(node.width / CHAR_PX));
      if (has("s") || has("n") || edge.length > 1) {
        if (node.height >= MULTI_MIN_H) node.multiline = true;
        else if (node.multiline && node.height <= 36) node.multiline = false;
      }
    }
    if (BUTTON_TYPES[node.type]) {
      node.formWidth = Math.max(0, Math.round(node.width / CHAR_PX));
      node.formHeight = Math.max(0, Math.round(node.height / FORM_LINE_PX));
    }
    applyNodeBox(node, state.resizeDrag.el);
    if (node.type === "frame") {
      fitStage();
      applyZoom();
    }
    syncCoordFields(node);
  }

export function hugNode(node) {
    if (!node) return;
    if (canHugContent(node)) {
      setHugContent(node, true);
      return;
    }
    if (node.type === "frame") {
      var sheet = hostElement(node);
      var body = sheet ? sheet.querySelector(".form-sheet-body") : null;
      if (body) {
        var extraW = Math.max(0, sheet.offsetWidth - body.clientWidth);
        var extraH = Math.max(0, sheet.offsetHeight - body.clientHeight);
        node.width = Math.max(200, Math.round(body.scrollWidth + extraW));
        node.height = Math.max(120, Math.round(body.scrollHeight + extraH));
        return;
      }
      var kids = node.children || [];
      if (!kids.length) return;
      var pad = 12;
      var cap = 26;
      var maxR = 80;
      var maxB = 40;
      kids.forEach(function (child) {
        var size = nodeSize(child);
        maxR = Math.max(maxR, (child.x || 0) + size.w + pad);
        maxB = Math.max(maxB, (child.y || 0) + size.h + pad);
      });
      node.width = Math.max(200, Math.round(maxR));
      node.height = Math.max(120, Math.round(maxB + cap));
      return;
    }
    if (!isFlowParent(node) && node.type !== "group") return;
    var el = hostElement(node);
    if (!el) return;
    var box = el.querySelector(".control-children") || el;
    var extraW = Math.max(0, el.offsetWidth - box.clientWidth);
    var extraH = Math.max(0, el.offsetHeight - box.clientHeight);
    node.width = Math.max(40, Math.round(box.scrollWidth + extraW));
    node.height = Math.max(24, Math.round(box.scrollHeight + extraH));
  }

export function bindResize() {
dom.stage.addEventListener("pointerdown", function (event) {
    if (state.canvasTool === "hand" || state.previewOn || state.laterTool) return;
    var handle = event.target.closest(".resize-handle");
    if (!handle || !dom.stage.contains(handle)) return;
    event.preventDefault();
    event.stopPropagation();
    var host = handle.closest(".control") || handle.closest(".form-sheet");
    if (!host) return;
    var node = findNode(host.getAttribute("data-id"));
    if (!node || isLocked(node)) return;
    var size = nodeSize(node);
    focusSelection(node.id);
    markSelection();
    renderProperties();
    syncDocName();
    updateFrameActions();
    state.resizeDrag = {
      pointerId: event.pointerId,
      node: node,
      el: host,
      edge: handle.getAttribute("data-edge"),
      startX: event.clientX,
      startY: event.clientY,
      x: typeof node.x === "number" ? node.x : 0,
      y: typeof node.y === "number" ? node.y : 0,
      width: size.w,
      height: size.h,
      ratio: size.h ? size.w / size.h : 1
    };
    try {
      handle.setPointerCapture(event.pointerId);
    } catch (error) {
      /* synthetic pointers in tests have nothing to capture */
    }
  });
window.addEventListener("pointermove", resizeToPointer);
window.addEventListener("pointerup", function (event) {
    if (!state.resizeDrag || event.pointerId !== state.resizeDrag.pointerId) return;
    resizeToPointer(event);
    state.resizeDrag = null;
  });
window.addEventListener("pointercancel", function (event) {
    if (!state.resizeDrag || event.pointerId !== state.resizeDrag.pointerId) return;
    state.resizeDrag = null;
  });
}
