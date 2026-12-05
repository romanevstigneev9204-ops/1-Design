import { dom } from "../dom.js";
import { syncLaterButtons } from "../later/index.js";
import { remember } from "../model/history.js";
import { ensureCanvasChrome } from "../model/persist.js";
import { currentPage, findNode, frameContaining } from "../model/tree.js";
import { renderCanvas, repaintFrameChrome } from "../render/canvas.js";
import { render, renderStatus } from "../render/chrome.js";
import { state } from "../state.js";
import { CANVAS_MIN, setFloatFold, worldPoint } from "../util.js";
import { findOverlay, normalizeOverlay, renderGridBody } from "./grid.js";

export function measureBox(el) {
    var host = document.getElementById("canvas").getBoundingClientRect();
    var rect = el.getBoundingClientRect();
    return {
      left: rect.left - host.left,
      top: rect.top - host.top,
      right: rect.right - host.left,
      bottom: rect.bottom - host.top
    };
  }

export function layoutDistance(pixels) {
    return Math.round(pixels / state.zoom);
  }

export function measureTick(x, y, axis) {
    return '<span class="measure-tick is-' + axis + '" style="left:' + x + "px;top:" + y + 'px"></span>';
  }

export function measureLabel(x, y, text) {
    return '<span class="measure-label" style="left:' + x + "px;top:" + y + 'px">' + text + "</span>";
  }

export function horizontalGuide(x1, x2, y, distance) {
    var left = Math.min(x1, x2);
    var width = Math.abs(x2 - x1);
    if (width < 1) return "";
    return (
      '<span class="measure-line is-h" style="left:' + left + "px;top:" + y + "px;width:" + width + 'px"></span>' +
      measureTick(x1, y, "v") +
      measureTick(x2, y, "v") +
      measureLabel(left + width / 2, y, String(Math.abs(distance)))
    );
  }

export function verticalGuide(x, y1, y2, distance) {
    var top = Math.min(y1, y2);
    var height = Math.abs(y2 - y1);
    if (height < 1) return "";
    return (
      '<span class="measure-line is-v" style="left:' + x + "px;top:" + top + "px;height:" + height + 'px"></span>' +
      measureTick(x, y1, "h") +
      measureTick(x, y2, "h") +
      measureLabel(x, top + height / 2, String(Math.abs(distance)))
    );
  }

export function sharedMiddle(a1, a2, b1, b2) {
    var start = Math.max(a1, b1);
    var end = Math.min(a2, b2);
    if (end > start) return (start + end) / 2;
    return (a1 + a2 + b1 + b2) / 4;
  }

export function guidesToFrame(element) {
    var sheet = element.closest(".form-sheet");
    if (!sheet || element.classList.contains("form-sheet")) return "";
    var box = measureBox(element);
    var frame = measureBox(sheet);
    var midX = (box.left + box.right) / 2;
    var midY = (box.top + box.bottom) / 2;
    return (
      horizontalGuide(frame.left, box.left, midY, layoutDistance(box.left - frame.left)) +
      horizontalGuide(box.right, frame.right, midY, layoutDistance(frame.right - box.right)) +
      verticalGuide(midX, frame.top, box.top, layoutDistance(box.top - frame.top)) +
      verticalGuide(midX, box.bottom, frame.bottom, layoutDistance(frame.bottom - box.bottom))
    );
  }

export function guidesBetween(element, other) {
    var a = measureBox(element);
    var b = measureBox(other);
    var html = "";
    var midY = sharedMiddle(a.top, a.bottom, b.top, b.bottom);
    var midX = sharedMiddle(a.left, a.right, b.left, b.right);
    if (a.right <= b.left) html += horizontalGuide(a.right, b.left, midY, layoutDistance(b.left - a.right));
    else if (b.right <= a.left) html += horizontalGuide(b.right, a.left, midY, layoutDistance(a.left - b.right));
    if (a.bottom <= b.top) html += verticalGuide(midX, a.bottom, b.top, layoutDistance(b.top - a.bottom));
    else if (b.bottom <= a.top) html += verticalGuide(midX, b.bottom, a.top, layoutDistance(a.top - b.bottom));
    return html;
  }

export function objectUnderPointer(selectedEl) {
    if (!state.measurePointer) return null;
    var hit = document.elementFromPoint(state.measurePointer.x, state.measurePointer.y);
    if (!hit || !dom.viewport.contains(hit)) return null;
    var control = hit.closest(".control");
    if (control && dom.stage.contains(control) && control !== selectedEl) return control;
    var sheet = hit.closest(".form-sheet");
    if (!sheet || !dom.stage.contains(sheet) || sheet === selectedEl) return null;
    var parentSheet = selectedEl.closest(".form-sheet");
    if (parentSheet && sheet === parentSheet) return null;
    return sheet;
  }

export function clearMeasures() {
    var layer = document.getElementById("measure-layer");
    if (!layer) return;
    layer.hidden = true;
    layer.innerHTML = "";
  }

export function renderMeasures() {
    var layer = document.getElementById("measure-layer");
    if (!layer || !state.altHeld || !state.selectedId) {
      clearMeasures();
      return;
    }
    var selectedEl = dom.stage.querySelector('[data-id="' + state.selectedId + '"]');
    if (!selectedEl) {
      clearMeasures();
      return;
    }
    var other = objectUnderPointer(selectedEl);
    var html = other ? guidesBetween(selectedEl, other) : guidesToFrame(selectedEl);
    if (!html) {
      clearMeasures();
      return;
    }
    layer.innerHTML = html;
    layer.hidden = false;
  }

export function frameUnderWorld(world) {
    var frames = currentPage().frames;
    for (var i = frames.length - 1; i >= 0; i -= 1) {
      var frame = frames[i];
      if (world.x >= frame.x && world.x <= frame.x + frame.width && world.y >= frame.y && world.y <= frame.y + frame.height) return frame;
    }
    return null;
  }

export function currentSettingsFrame() {
    var frame = frameContaining(state.selectedId);
    if (frame) return frame;
    var page = currentPage();
    var frames = page && page.frames ? page.frames : [];
    return frames.length ? frames[0] : null;
  }

export function guideMetrics(frame) {
    if (frame) ensureCanvasChrome(frame);
    var style = frame && frame.guideStyle ? frame.guideStyle : { color: "#1f4b99", thickness: 1 };
    return { color: style.color, thickness: style.thickness };
  }

export function findGuide(frame, id) {
    var list = frame && frame.guides ? frame.guides : [];
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

export function deleteSelectedGuide() {
    if (!state.selectedGuide) return;
    var frame = findNode(state.selectedGuide.frameId);
    var list = frame && frame.guides ? frame.guides : null;
    if (!list) {
      state.selectedGuide = null;
      return;
    }
    var index = -1;
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === state.selectedGuide.id) index = i;
    }
    if (index < 0) {
      state.selectedGuide = null;
      return;
    }
    remember();
    list.splice(index, 1);
    state.selectedGuide = null;
    render();
  }

export function drawRulers() {
    var rulerX = document.getElementById("ruler-x");
    var rulerY = document.getElementById("ruler-y");
    var corner = document.getElementById("ruler-corner");
    if (!rulerX || !rulerY) return;
    rulerX.hidden = !state.showRulers;
    rulerY.hidden = !state.showRulers;
    if (corner) corner.hidden = !state.showRulers;
    if (!state.showRulers) return;
    var view = dom.viewport.getBoundingClientRect();
    var host = dom.stage.getBoundingClientRect();
    var step = state.zoom >= 1.5 ? 50 : state.zoom < 0.6 ? 200 : 100;
    function tickX(value) {
      return (value - CANVAS_MIN) * state.zoom + host.left - view.left;
    }
    function tickY(value) {
      return (value - CANVAS_MIN) * state.zoom + host.top - view.top;
    }
    var startX = Math.floor(((20 + view.left - host.left) / state.zoom + CANVAS_MIN) / step) * step;
    var endX = (view.width + view.left - host.left) / state.zoom + CANVAS_MIN;
    var xHtml = "";
    for (var x = startX; x < endX + step; x += step) xHtml += '<span class="ruler-tick" style="left:' + tickX(x) + 'px">' + x + "</span>";
    rulerX.innerHTML = xHtml;
    var startY = Math.floor(((20 + view.top - host.top) / state.zoom + CANVAS_MIN) / step) * step;
    var endY = (view.height + view.top - host.top) / state.zoom + CANVAS_MIN;
    var yHtml = "";
    for (var y = startY; y < endY + step; y += step) yHtml += '<span class="ruler-tick" style="top:' + tickY(y) + 'px">' + y + "</span>";
    rulerY.innerHTML = yHtml;
  }

export function moveGuidePreview(event, axis) {
    var el = document.getElementById("guide-preview");
    if (!el) return;
    var view = dom.viewport.getBoundingClientRect();
    var metrics = guideMetrics(currentSettingsFrame());
    el.hidden = false;
    el.className = "guide-preview is-" + axis;
    el.style.background = metrics.color;
    if (axis === "x") {
      el.style.left = event.clientX - view.left + "px";
      el.style.top = "20px";
      el.style.width = metrics.thickness + "px";
      el.style.height = Math.max(0, view.height - 20) + "px";
    } else {
      el.style.top = event.clientY - view.top + "px";
      el.style.left = "20px";
      el.style.height = metrics.thickness + "px";
      el.style.width = Math.max(0, view.width - 20) + "px";
    }
  }

export function pointerOnSourceRuler(event, axis) {
    var view = dom.viewport.getBoundingClientRect();
    var x = event.clientX - view.left;
    var y = event.clientY - view.top;
    if (x < 0 || y < 0 || x > view.width || y > view.height) return false;
    if (axis === "y") return y <= 20;
    return x <= 20;
  }

export function bindRuler(id, axis) {
    var ruler = document.getElementById(id);
    if (!ruler) return;
    ruler.addEventListener("pointerdown", function (event) {
      if (!state.showRulers || event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      state.guideDrag = { pointerId: event.pointerId, axis: axis, mode: "create" };
      moveGuidePreview(event, axis);
    });
  }

export function placeGuideAt(guide, frame, event) {
    var world = worldPoint(event.clientX, event.clientY);
    guide.at = Math.round(guide.axis === "x" ? world.x - frame.x : world.y - frame.y);
    var el = dom.stage.querySelector('[data-guide="' + guide.id + '"]');
    if (!el) return;
    if (guide.axis === "x") el.style.left = guide.at + "px";
    else el.style.top = guide.at + "px";
  }

export function toggleRulers() {
    state.showRulers = !state.showRulers;
    if (!state.showRulers) state.selectedGuide = null;
    renderCanvas();
    syncLaterButtons();
  }

export function renderGuidePanel() {
    var guides = document.getElementById("guides-settings");
    var grid = document.getElementById("grid-settings");
    if (guides) {
      guides.hidden = !state.showRulers;
      guides.classList.toggle("is-collapsed", state.guidesCollapsed);
      setFloatFold(document.getElementById("guides-settings-toggle"), state.guidesCollapsed);
    }
    if (grid) {
      grid.hidden = !state.showLayout;
      grid.classList.toggle("is-collapsed", state.gridCollapsed);
      setFloatFold(document.getElementById("grid-settings-toggle"), state.gridCollapsed);
    }
    var frame = currentSettingsFrame();
    var color = document.getElementById("guide-color");
    var thickness = document.getElementById("guide-thickness");
    var clear = document.getElementById("guide-clear");
    if (frame) ensureCanvasChrome(frame);
    if (color) {
      color.disabled = !frame;
      if (frame && document.activeElement !== color) color.value = frame.guideStyle.color;
    }
    if (thickness) {
      thickness.disabled = !frame;
      if (frame && document.activeElement !== thickness) thickness.value = String(frame.guideStyle.thickness);
    }
    if (clear) clear.disabled = !frame;
    renderGridBody(frame);
  }

export function applyGuideStyle(frame) {
    if (!frame) return;
    ensureCanvasChrome(frame);
    repaintFrameChrome(frame);
  }

export function bindRulers() {
bindRuler("ruler-x", "y");
bindRuler("ruler-y", "x");
dom.viewport.addEventListener("pointerdown", function (event) {
    var guideEl = event.target.closest(".user-guide");
    if (!guideEl || event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    var frame = findNode(guideEl.getAttribute("data-frame"));
    var guide = findGuide(frame, guideEl.getAttribute("data-guide"));
    if (!frame || !guide) return;
    state.selectedGuide = { id: guide.id, frameId: frame.id };
    state.guideDrag = {
      pointerId: event.pointerId,
      axis: guide.axis,
      mode: "move",
      frameId: frame.id,
      guideId: guide.id,
      moved: false
    };
    dom.stage.querySelectorAll(".user-guide").forEach(function (el) {
      el.classList.toggle("is-selected", el.getAttribute("data-guide") === guide.id);
    });
  }, true);
window.addEventListener("pointermove", function (event) {
    if (!state.guideDrag || event.pointerId !== state.guideDrag.pointerId) return;
    if (state.guideDrag.mode === "move") {
      var frame = findNode(state.guideDrag.frameId);
      var guide = findGuide(frame, state.guideDrag.guideId);
      if (!frame || !guide) return;
      if (!state.guideDrag.moved) {
        remember();
        state.guideDrag.moved = true;
      }
      placeGuideAt(guide, frame, event);
      return;
    }
    moveGuidePreview(event, state.guideDrag.axis);
  });
window.addEventListener("pointerup", function (event) {
    if (!state.guideDrag || event.pointerId !== state.guideDrag.pointerId) return;
    if (state.guideDrag.mode === "move") {
      var frame = findNode(state.guideDrag.frameId);
      var guide = findGuide(frame, state.guideDrag.guideId);
      var dropOnRuler = guide && state.showRulers && pointerOnSourceRuler(event, guide.axis);
      if (dropOnRuler) {
        if (!state.guideDrag.moved) remember();
        var index = frame.guides.indexOf(guide);
        if (index >= 0) frame.guides.splice(index, 1);
        state.selectedGuide = null;
      }
      state.guideDrag = null;
      state.ignoreClickUntil = Date.now() + 300;
      render();
      return;
    }
    var axis = state.guideDrag.axis;
    state.guideDrag = null;
    var preview = document.getElementById("guide-preview");
    if (preview) preview.hidden = true;
    state.ignoreClickUntil = Date.now() + 300;
    var world = worldPoint(event.clientX, event.clientY);
    var target = frameUnderWorld(world);
    if (!target) {
      state.statusNote = "Направляющая ставится на форму";
      renderStatus();
      return;
    }
    remember();
    if (!target.guides) target.guides = [];
    target.guides.push({
      id: "guide-" + state.nextSerial,
      axis: axis,
      at: Math.round(axis === "x" ? world.x - target.x : world.y - target.y)
    });
    state.nextSerial += 1;
    render();
  });
document.getElementById("toggle-rulers").addEventListener("click", toggleRulers);
function bindCanvasFloats() {
    var stack = document.getElementById("canvas-floats");
    var guidesFold = document.getElementById("guides-settings-toggle");
    var gridFold = document.getElementById("grid-settings-toggle");
    var color = document.getElementById("guide-color");
    var thickness = document.getElementById("guide-thickness");
    var clear = document.getElementById("guide-clear");
    var grid = document.getElementById("grid-settings");
    var guideNoted = false;
    var overlayNoted = false;
    if (stack) {
      stack.addEventListener("pointerdown", function (event) {
        event.stopPropagation();
      });
      stack.addEventListener("click", function (event) {
        event.stopPropagation();
      });
    }
    if (guidesFold) {
      guidesFold.addEventListener("click", function () {
        state.guidesCollapsed = !state.guidesCollapsed;
        renderGuidePanel();
      });
    }
    if (gridFold) {
      gridFold.addEventListener("click", function () {
        state.gridCollapsed = !state.gridCollapsed;
        renderGuidePanel();
      });
    }
    function editGuide(apply) {
      var frame = currentSettingsFrame();
      if (!frame) return;
      if (!guideNoted) {
        remember();
        guideNoted = true;
      }
      ensureCanvasChrome(frame);
      apply(frame);
      applyGuideStyle(frame);
    }
    if (color) {
      color.addEventListener("input", function () {
        if (!/^#[0-9a-fA-F]{6}$/.test(color.value)) return;
        editGuide(function (frame) { frame.guideStyle.color = color.value.toLowerCase(); });
      });
      color.addEventListener("change", function () { guideNoted = false; });
    }
    if (thickness) {
      thickness.addEventListener("input", function () {
        var next = parseInt(thickness.value, 10);
        if (!(next >= 1 && next <= 12)) return;
        editGuide(function (frame) { frame.guideStyle.thickness = next; });
      });
      thickness.addEventListener("change", function () {
        guideNoted = false;
        var frame = currentSettingsFrame();
        if (!frame) return;
        var next = parseInt(thickness.value, 10);
        if (!(next >= 1 && next <= 12)) {
          ensureCanvasChrome(frame);
          thickness.value = String(frame.guideStyle.thickness);
        }
      });
    }
    if (clear) {
      clear.addEventListener("click", function () {
        var frame = currentSettingsFrame();
        if (!frame) return;
        if (!frame.guides || !frame.guides.length) {
          state.statusNote = "На форме нет направляющих";
          renderStatus();
          return;
        }
        remember();
        frame.guides = [];
        if (state.selectedGuide && state.selectedGuide.frameId === frame.id) state.selectedGuide = null;
        state.statusNote = "Направляющие сняты с формы";
        render();
      });
    }
    function applyOverlayField(field) {
      var card = field.closest("[data-overlay]");
      var frame = currentSettingsFrame();
      if (!card || !frame) return;
      var overlay = findOverlay(frame, card.getAttribute("data-overlay"));
      if (!overlay) return;
      var kind = field.getAttribute("data-overlay-field");
      if (kind === "count") {
        var next = parseInt(field.value, 10);
        if (!(next >= 1 && next <= 12)) return;
        overlay.count = next;
      } else if (kind === "size") {
        var cell = parseInt(field.value, 10);
        if (!(cell >= 1 && cell <= 400)) return;
        overlay.size = cell;
      } else if (kind === "color") {
        if (/^#[0-9a-fA-F]{6}$/.test(field.value)) overlay.color = field.value.toLowerCase();
      } else if (kind === "transparency") {
        var amount = parseInt(field.value, 10);
        if (!(amount >= 0 && amount <= 100)) return;
        overlay.transparency = amount;
        var label = card.querySelector(".float-opacity-value");
        if (label) label.textContent = amount + "%";
      } else if (kind === "direction") {
        overlay.direction = field.value === "rows" || field.value === "grid" ? field.value : "columns";
        if (overlay.direction === "rows" && (overlay.align === "left" || overlay.align === "right")) overlay.align = "top";
        if (overlay.direction === "columns" && (overlay.align === "top" || overlay.align === "bottom")) overlay.align = "left";
      } else if (kind === "align") overlay.align = field.value;
      normalizeOverlay(overlay);
      repaintFrameChrome(frame);
    }
    if (grid) {
      grid.addEventListener("input", function (event) {
        var field = event.target.closest("[data-overlay-field]");
        if (!field) return;
        var frame = currentSettingsFrame();
        if (!frame) return;
        if (!overlayNoted) {
          remember();
          overlayNoted = true;
        }
        applyOverlayField(field);
      });
      grid.addEventListener("change", function (event) {
        var field = event.target.closest("[data-overlay-field]");
        if (!field) return;
        if (!overlayNoted) remember();
        overlayNoted = false;
        applyOverlayField(field);
        if (field.getAttribute("data-overlay-field") === "direction") {
          state.gridBodyKey = "";
          render();
        }
      });
      grid.addEventListener("click", function (event) {
        var remove = event.target.closest("[data-overlay-delete]");
        var frame = currentSettingsFrame();
        if (!frame) return;
        if (remove) {
          var id = remove.getAttribute("data-overlay-delete");
          if (!findOverlay(frame, id)) return;
          remember();
          frame.gridOverlays = frame.gridOverlays.filter(function (overlay) { return overlay.id !== id; });
          state.gridBodyKey = "";
          render();
          return;
        }
        if (!event.target.closest("#overlay-add")) return;
        remember();
        ensureCanvasChrome(frame);
        var serial = state.nextSerial;
        state.nextSerial += 1;
        frame.gridOverlays.push(normalizeOverlay({
          id: "ov-" + serial,
          direction: "columns",
          count: 3,
          color: "#2e7d32",
          transparency: 55,
          align: "left"
        }));
        state.gridBodyKey = "";
        render();
      });
    }
  }
bindCanvasFloats();
}
