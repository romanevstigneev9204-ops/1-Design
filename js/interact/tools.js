import { PALETTE_KINDS, TYPES } from "../catalog.js";
import { clearMeasures, renderMeasures } from "../chrome/rulers-guides.js";
import { dom } from "../dom.js";
import { clearDropHint } from "../model/parent.js";
import { renderStatus, syncArmed } from "../render/chrome.js";
import { closeDockMenu, renderPalette } from "../render/palette.js";
import { state } from "../state.js";
import { applyZoom } from "./camera.js";
import { closeEditorMenu } from "./context-menu.js";

export function releaseSpaceHand() {
    if (!state.spaceHold) return;
    state.canvasTool = state.spaceHold;
    state.spaceHold = null;
    if (state.handDrag) {
      state.handDrag = null;
      var canvas = document.getElementById("canvas");
      if (canvas) canvas.classList.remove("is-panning");
    }
    syncArmed();
    renderPalette();
    renderStatus();
  }

export function disarmTool() {
    state.spaceHold = null;
    state.laterTool = null;
    state.linkFromId = null;
    state.armedType = null;
    state.canvasTool = "cursor";
    state.activeDockGroup = null;
    clearDropHint();
    syncArmed();
    renderPalette();
    renderStatus();
  }

export function selectCanvasTool(name) {
    state.spaceHold = null;
    state.laterTool = null;
    state.linkFromId = null;
    state.canvasTool = name;
    state.armedType = null;
    state.activeDockGroup = null;
    clearDropHint();
    if (state.openDockGroup) closeDockMenu();
    else renderPalette();
    syncArmed();
    renderStatus();
  }

export function armTool(type) {
    if (!TYPES[type] || !PALETTE_KINDS[type]) return;
    state.spaceHold = null;
    state.laterTool = null;
    state.linkFromId = null;
    state.armedType = type;
    state.canvasTool = null;
    state.activeDockGroup = TYPES[type].group;
    if (!state.dockLastType) state.dockLastType = {};
    state.dockLastType[TYPES[type].group] = type;
    if (state.openDockGroup) closeDockMenu();
    else renderPalette();
    syncArmed();
    renderStatus();
  }

export function endHandDrag(event) {
    if (!state.handDrag || event.pointerId !== state.handDrag.id) return;
    if (state.handDrag.moved) state.ignoreClickUntil = Date.now() + 400;
    state.handDrag = null;
    document.getElementById("canvas").classList.remove("is-panning");
  }

export function bindTools() {
dom.viewport.addEventListener("pointerdown", function (event) {
    if (state.canvasTool !== "hand" || event.button !== 0) return;
    if (event.target.closest(".canvas-float")) return;
    state.handDrag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      panX: state.panX,
      panY: state.panY,
      moved: false
    };
    document.getElementById("canvas").classList.add("is-panning");
    event.preventDefault();
  });
window.addEventListener("pointermove", function (event) {
    if (!state.handDrag || event.pointerId !== state.handDrag.id) return;
    var dx = event.clientX - state.handDrag.x;
    var dy = event.clientY - state.handDrag.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) state.handDrag.moved = true;
    state.panX = state.handDrag.panX + dx;
    state.panY = state.handDrag.panY + dy;
    applyZoom();
  });
window.addEventListener("pointerup", endHandDrag);
window.addEventListener("pointercancel", endHandDrag);
document.addEventListener("mousedown", function (event) {
    if (dom.editorMenu && !dom.editorMenu.hidden && !dom.editorMenu.contains(event.target)) closeEditorMenu();
    if (!state.openDockGroup) return;
    if (dom.dockMenu.contains(event.target) || event.target.closest(".dock-chevron") || event.target.closest(".dock-icon")) return;
    closeDockMenu();
  });
window.addEventListener("pointermove", function (event) {
    state.measurePointer = { x: event.clientX, y: event.clientY };
    if (state.altHeld) renderMeasures();
  });
document.addEventListener("keyup", function (event) {
    if (event.code === "Space") {
      if (state.spaceHold) releaseSpaceHand();
      return;
    }
    if (event.code !== "AltLeft") return;
    state.altHeld = false;
    syncArmed();
    clearMeasures();
  });
window.addEventListener("blur", function () {
    state.altHeld = false;
    clearMeasures();
    releaseSpaceHand();
  });
}
