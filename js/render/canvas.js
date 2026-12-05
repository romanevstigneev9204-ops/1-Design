import { layoutHtml } from "../chrome/grid.js";
import { guideMetrics } from "../chrome/rulers-guides.js";
import { dom } from "../dom.js";
import { applyZoom } from "../interact/camera.js";
import { renderPins } from "../later/index.js";
import { pageExtras } from "../model/persist.js";
import { currentPage } from "../model/tree.js";
import { state } from "../state.js";
import { CANVAS_SIZE, canvasOffset, hugsContent, isFlowChild } from "../util.js";
import { renderControls } from "./controls.js";
import { paintTitles, titleHtml } from "./html.js";

export function resizeHandlesHtml() {
    return ["n", "s", "e", "w", "nw", "ne", "sw", "se"]
      .map(function (edge) {
        return '<span class="resize-handle" data-edge="' + edge + '" title="Изменить размер"></span>';
      })
      .join("");
  }

export function renderFrame(frame) {
    var selected = frame.id === state.selectedId ? " is-selected" : "";
    var empty = !frame.children.length;
    var body = empty ? "" : renderControls(frame.children);
    var locked = frame.locked ? " is-locked" : "";
    return (
      '<article class="form-sheet' +
      selected +
      locked +
      (frame.visible === false ? " is-hidden" : "") +
      '" data-id="' +
      frame.id +
      '" tabindex="0" style="left:' +
      canvasOffset(frame.x) +
      "px;top:" +
      canvasOffset(frame.y) +
      "px;width:" +
      frame.width +
      "px;height:" +
      frame.height +
      'px">' +
      '<header class="form-caption">' +
      titleHtml(frame) +
      "</header>" +
      '<div class="form-sheet-body' +
      (empty ? " is-empty" : "") +
      (frame.clip ? " is-clip" : "") +
      '">' +
      body +
      "</div>" +
      guideHtml(frame) +
      layoutHtml(frame) +
      resizeHandlesHtml() +
      "</article>"
    );
  }

export function fitStage() {
    dom.stage.style.width = CANVAS_SIZE + "px";
    dom.stage.style.height = CANVAS_SIZE + "px";
  }

export function renderCanvas() {
    var page = pageExtras(currentPage());
    if (!page.frames.length) {
      dom.stage.innerHTML = '<p class="canvas-empty">На странице нет форм</p>' + renderPins(page);
    } else {
      dom.stage.innerHTML = page.frames.map(renderFrame).join("") + renderPins(page);
      page.frames.forEach(paintTitles);
    }
    fitStage();
    applyZoom();
  }

export function applyFrameBox(frame, sheet) {
    sheet.style.left = canvasOffset(frame.x) + "px";
    sheet.style.top = canvasOffset(frame.y) + "px";
    sheet.style.width = frame.width + "px";
    sheet.style.height = frame.height + "px";
  }

export function applyNodeBox(node, el) {
    if (!node || !el) return;
    if (node.type === "frame") applyFrameBox(node, el);
    else {
      var hug = hugsContent(node);
      el.classList.toggle("is-hug", hug);
      el.classList.toggle("is-sized", !hug && (typeof node.width === "number" || typeof node.height === "number"));
      if (!isFlowChild(node)) {
        if (typeof node.x === "number") el.style.left = node.x + "px";
        if (typeof node.y === "number") el.style.top = node.y + "px";
      } else {
        el.style.left = "";
        el.style.top = "";
      }
      if (hug || node.stretchH === "yes") el.style.width = "";
      else if (typeof node.width === "number") el.style.width = node.width + "px";
      else el.style.width = "";
      if (hug || node.stretchV === "yes") el.style.height = "";
      else if (typeof node.height === "number") el.style.height = node.height + "px";
      else el.style.height = "";
    }
  }

export function guideHtml(frame) {
    if (!state.showRulers) return "";
    var metrics = guideMetrics(frame);
    var shift = Math.floor(metrics.thickness / 2);
    return (frame.guides || []).map(function (guide) {
      var selected = state.selectedGuide && state.selectedGuide.id === guide.id;
      var pos = guide.axis === "x"
        ? "left:" + (guide.at - shift) + "px;width:" + metrics.thickness + "px"
        : "top:" + (guide.at - shift) + "px;height:" + metrics.thickness + "px";
      var color = selected ? "" : "background:" + metrics.color + ";";
      return '<span class="user-guide is-' + guide.axis + (selected ? " is-selected" : "") + '" data-guide="' + guide.id + '" data-frame="' + frame.id + '" style="' + pos + ";" + color + '"></span>';
    }).join("");
  }

export function repaintFrameChrome(frame) {
    if (!frame) return;
    var sheet = dom.stage.querySelector('.form-sheet[data-id="' + frame.id + '"]');
    if (!sheet) return;
    sheet.querySelectorAll(":scope > .user-guide").forEach(function (el) { el.remove(); });
    var layout = sheet.querySelector(":scope > .layout-guides");
    if (layout) layout.remove();
    var html = guideHtml(frame) + layoutHtml(frame);
    if (!html) return;
    var body = sheet.querySelector(":scope > .form-sheet-body");
    if (body) body.insertAdjacentHTML("afterend", html);
    else sheet.insertAdjacentHTML("beforeend", html);
  }
