import { dom } from "../dom.js";
import { syncLaterButtons } from "../later/index.js";
import { ensureCanvasChrome } from "../model/persist.js";
import { currentPage } from "../model/tree.js";
import { renderCanvas } from "../render/canvas.js";
import { state } from "../state.js";
import { bandLayout, colorWithAlpha, escapeHtml } from "../util.js";

export function normalizeOverlay(overlay) {
    if (!overlay) return overlay;
    if (overlay.direction === "rows" || overlay.direction === "grid") overlay.direction = overlay.direction;
    else overlay.direction = "columns";
    var count = parseInt(overlay.count, 10);
    overlay.count = count >= 1 && count <= 12 ? count : 4;
    var cell = parseInt(overlay.size, 10);
    overlay.size = cell >= 1 && cell <= 400 ? cell : 32;
    if (!/^#[0-9a-fA-F]{6}$/.test(String(overlay.color || ""))) overlay.color = overlay.direction === "rows" ? "#c44747" : "#1f4b99";
    else overlay.color = String(overlay.color).toLowerCase();
    var transparency = parseInt(overlay.transparency, 10);
    overlay.transparency = transparency >= 0 && transparency <= 100 ? transparency : 55;
    if (overlay.direction === "columns") {
      if (overlay.align !== "left" && overlay.align !== "right" && overlay.align !== "center") overlay.align = "left";
    } else if (overlay.direction === "rows" && overlay.align !== "top" && overlay.align !== "bottom" && overlay.align !== "center") overlay.align = "top";
    return overlay;
  }

export function gridVisual(size) {
    var cell = size >= 1 ? size : 1;
    var screen = cell * state.zoom;
    var stride = 1;
    if (screen < 8) stride = 2;
    if (screen * 2 < 8) stride = 4;
    if (screen * 4 < 8) stride = 8;
    var step = cell * stride;
    var thickness = 1 / state.zoom;
    if (thickness > step * 0.35) thickness = step * 0.35;
    return { step: step, thickness: thickness };
  }

export function gridLineStyle(overlay) {
    var visual = gridVisual(overlay.size);
    var ink = colorWithAlpha(overlay.color, overlay.transparency);
    var t = visual.thickness.toFixed(2);
    return "background-image:linear-gradient(to right," + ink + " " + t + "px,transparent " + t + "px),linear-gradient(to bottom," + ink + " " + t + "px,transparent " + t + "px);background-size:" + visual.step + "px " + visual.step + "px";
  }

export function syncGridScale() {
    if (!state.showLayout || !dom.stage) return;
    var page = currentPage();
    (page.frames || []).forEach(function (frame) {
      var sheet = dom.stage.querySelector('.form-sheet[data-id="' + frame.id + '"]');
      if (!sheet) return;
      var nodes = sheet.querySelectorAll(":scope > .layout-guides > .layout-grid");
      var grids = (frame.gridOverlays || []).filter(function (overlay) { return overlay.direction === "grid"; });
      if (nodes.length !== grids.length) return;
      for (var i = 0; i < grids.length; i += 1) nodes[i].style.cssText = gridLineStyle(grids[i]);
    });
  }

export function layoutHtml(frame) {
    if (!state.showLayout || !frame) return "";
    ensureCanvasChrome(frame);
    var width = Math.max(1, (frame.width || 0) - 2);
    var height = Math.max(1, (frame.height || 0) - 28);
    var marks = frame.gridOverlays.map(function (overlay) {
      if (overlay.direction === "grid") {
        return '<span class="layout-grid" style="' + gridLineStyle(overlay) + '"></span>';
      }
      var vertical = overlay.direction === "columns";
      var placed = bandLayout(vertical ? width : height, overlay.count, overlay.align);
      var color = colorWithAlpha(overlay.color, overlay.transparency);
      return placed.offsets.map(function (offset) {
        if (vertical) return '<span class="layout-band is-col" style="left:' + offset + "px;width:" + placed.band + "px;background:" + color + '"></span>';
        return '<span class="layout-band is-row" style="top:' + offset + "px;height:" + placed.band + "px;background:" + color + '"></span>';
      }).join("");
    }).join("");
    return '<div class="layout-guides" aria-hidden="true">' + marks + "</div>";
  }

export function toggleLayout() {
    state.showLayout = !state.showLayout;
    renderCanvas();
    syncLaterButtons();
  }

export function findOverlay(frame, id) {
    var list = frame && frame.gridOverlays ? frame.gridOverlays : [];
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

export function overlayOptions(direction, align) {
    var pairs = direction === "rows"
      ? [["top", "Сверху"], ["bottom", "Снизу"], ["center", "От центра"]]
      : [["left", "Слева"], ["right", "Справа"], ["center", "По центру"]];
    return pairs.map(function (pair) {
      return '<option value="' + pair[0] + '"' + (pair[0] === align ? " selected" : "") + ">" + pair[1] + "</option>";
    }).join("");
  }

export function gridBodySignature(frame) {
    if (!frame) return "none";
    ensureCanvasChrome(frame);
    return frame.id + ":" + frame.gridOverlays.map(function (overlay) {
      return overlay.id + ":" + overlay.direction;
    }).join("|");
  }

export function syncOverlayFields(frame) {
    if (!frame) return;
    frame.gridOverlays.forEach(function (overlay) {
      var card = null;
      var cards = document.querySelectorAll("#grid-settings .overlay-card");
      for (var i = 0; i < cards.length; i += 1) {
        if (cards[i].getAttribute("data-overlay") === overlay.id) card = cards[i];
      }
      if (!card) return;
      var count = card.querySelector('[data-overlay-field="count"]');
      var size = card.querySelector('[data-overlay-field="size"]');
      var color = card.querySelector('[data-overlay-field="color"]');
      var transparency = card.querySelector('[data-overlay-field="transparency"]');
      var align = card.querySelector('[data-overlay-field="align"]');
      var value = card.querySelector(".float-opacity-value");
      if (count && document.activeElement !== count) count.value = String(overlay.count);
      if (size && document.activeElement !== size) size.value = String(overlay.size);
      if (color && document.activeElement !== color) color.value = overlay.color;
      if (transparency && document.activeElement !== transparency) transparency.value = String(overlay.transparency);
      if (align && document.activeElement !== align) align.value = overlay.align;
      if (value && document.activeElement !== transparency) value.textContent = overlay.transparency + "%";
    });
  }

export function renderGridBody(frame) {
    var body = document.getElementById("grid-settings-body");
    if (!body) return;
    if (!frame) {
      body.innerHTML = '<p class="float-note">Нет текущей формы</p>';
      state.gridBodyKey = "none";
      return;
    }
    ensureCanvasChrome(frame);
    var key = gridBodySignature(frame);
    if (key === state.gridBodyKey && body.querySelector(".overlay-card, .overlay-add, .float-note")) {
      syncOverlayFields(frame);
      return;
    }
    var html = frame.gridOverlays.map(function (overlay, index) {
      var countLabel = overlay.direction === "rows" ? "Строк" : "Столбцов";
      var directionRow = '<div class="float-row"><label for="ov-dir-' + index + '">Направление</label>' +
        '<select id="ov-dir-' + index + '" class="title-input" data-overlay-field="direction">' +
        '<option value="columns"' + (overlay.direction === "columns" ? " selected" : "") + ">Столбцы</option>" +
        '<option value="rows"' + (overlay.direction === "rows" ? " selected" : "") + ">Строки</option>" +
        '<option value="grid"' + (overlay.direction === "grid" ? " selected" : "") + ">Сетка</option></select></div>";
      var opacityRow = '<div class="float-row"><label for="ov-opacity-' + index + '">Прозрачность</label>' +
        '<span class="float-opacity"><input id="ov-opacity-' + index + '" type="range" min="0" max="100" step="1" data-overlay-field="transparency" value="' + overlay.transparency + '">' +
        '<span class="float-opacity-value">' + overlay.transparency + "%</span></span></div>";
      var fields = overlay.direction === "grid"
        ? directionRow +
          '<div class="float-row"><label for="ov-size-' + index + '">Размер клетки</label>' +
          '<input id="ov-size-' + index + '" class="title-input" type="number" min="1" max="400" step="1" data-overlay-field="size" value="' + overlay.size + '"></div>' +
          '<div class="float-row"><label for="ov-color-' + index + '">Цвет</label>' +
          '<input id="ov-color-' + index + '" class="float-color" type="color" data-overlay-field="color" value="' + overlay.color + '"></div>' +
          opacityRow
        : directionRow +
          '<div class="float-row"><label for="ov-count-' + index + '">' + countLabel + "</label>" +
          '<input id="ov-count-' + index + '" class="title-input" type="number" min="1" max="12" step="1" data-overlay-field="count" value="' + overlay.count + '"></div>' +
          '<div class="float-row"><label for="ov-color-' + index + '">Цвет</label>' +
          '<input id="ov-color-' + index + '" class="float-color" type="color" data-overlay-field="color" value="' + overlay.color + '"></div>' +
          opacityRow +
          '<div class="float-row"><label for="ov-align-' + index + '">Выравнивание</label>' +
          '<select id="ov-align-' + index + '" class="title-input" data-overlay-field="align">' + overlayOptions(overlay.direction, overlay.align) + "</select></div>";
      return '<section class="overlay-card" data-overlay="' + escapeHtml(overlay.id) + '">' +
        '<div class="overlay-card-head"><span>Наложение ' + (index + 1) + "</span>" +
        '<button type="button" class="toolbar-button overlay-delete" data-overlay-delete="' + escapeHtml(overlay.id) + '">Удалить</button></div>' +
        fields +
        "</section>";
    }).join("");
    if (!frame.gridOverlays.length) html = '<p class="float-note">Наложений нет</p>';
    body.innerHTML = html + '<button type="button" class="toolbar-button overlay-add" id="overlay-add">Добавить наложение</button>';
    state.gridBodyKey = key;
  }

export function bindGrid() {
document.getElementById("toggle-layout").addEventListener("click", toggleLayout);
}
