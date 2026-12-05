import { BUTTON_KIND_PAIRS, BUTTON_TYPES, FLOW_TYPES, ONE_C_INSPECTOR, TYPES } from "../catalog.js";
import { bindOneCProperties, oneCHead, oneCKind, renderOneCSections } from "./inspector-1c.js";
import { renderMeasures } from "../chrome/rulers-guides.js";
import { dom } from "../dom.js";
import { applyZoom } from "../interact/camera.js";
import { deleteSelectedFrame } from "../interact/clipboard.js";
import { bindLaterProperties, laterPropertyExtra, laterPropertyRows, syncFragmentField } from "../later/index.js";
import { applyElementName, nameTaken } from "../model/document.js";
import { remember } from "../model/history.js";
import { currentPage, frameContaining, selectionList } from "../model/tree.js";
import { hideDockTip, watchDockTips } from "./palette.js";
import { state } from "../state.js";
import { applyCharWidth, applyFormHeight, applyFormWidth, canHugContent, charWidthOf, clampCanvas, colorLabel, colorOrAuto, escapeHtml, fontLabel, fontOrStyle, formHeightOf, formWidthOf, groupingOf, hostElement, hugsContent, identValid, isButtonType, isFlowChild, MULTI_MIN_H, nodeSize, pictureLabel, setHugContent, titleControlVisible, titleGapOf, titleHeightOf, usesCharWidth } from "../util.js";
import { applyFrameBox, applyNodeBox, fitStage } from "./canvas.js";
import { markSelection, render, renderStatus, showRefuse, syncDocName } from "./chrome.js";
import { paintTitles } from "./html.js";
import { renderLayers } from "./layers.js";

function glyph(inner) {
  return '<svg viewBox="0 0 16 16" aria-hidden="true">' + inner + "</svg>";
}

export var ICON = {
  groupV: glyph('<rect x="3" y="2.2" width="10" height="3.2" rx="0.7" fill="none" stroke="currentColor" stroke-width="1.3"></rect><rect x="3" y="6.4" width="10" height="3.2" rx="0.7" fill="none" stroke="currentColor" stroke-width="1.3"></rect><rect x="3" y="10.6" width="10" height="3.2" rx="0.7" fill="none" stroke="currentColor" stroke-width="1.3"></rect>'),
  groupH: glyph('<rect x="2.2" y="3" width="3.2" height="10" rx="0.7" fill="none" stroke="currentColor" stroke-width="1.3"></rect><rect x="6.4" y="3" width="3.2" height="10" rx="0.7" fill="none" stroke="currentColor" stroke-width="1.3"></rect><rect x="10.6" y="3" width="3.2" height="10" rx="0.7" fill="none" stroke="currentColor" stroke-width="1.3"></rect>'),
  groupCell: glyph('<rect x="2.5" y="2.5" width="11" height="11" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"></rect><rect x="5.2" y="5.2" width="5.6" height="5.6" rx="0.7" fill="none" stroke="currentColor" stroke-width="1.3"></rect>'),
  hug: glyph('<path d="M6 3.2H3.2V6M10 3.2h2.8V6M6 12.8H3.2V10M10 12.8h2.8V10" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"></path>'),
  auto: glyph('<rect x="3.2" y="3.2" width="9.6" height="9.6" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3" stroke-dasharray="2 1.6"></rect>'),
  fillH: glyph('<path d="M1.8 8h5.2M14.2 8H9M5.2 5.6 1.8 8l3.4 2.4M10.8 5.6 14.2 8l-3.4 2.4" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"></path>'),
  fillV: glyph('<path d="M8 1.8v5.2M8 14.2V9M5.6 5.2 8 1.8 10.4 5.2M5.6 10.8 8 14.2l2.4-3.4" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"></path>'),
  fixed: glyph('<rect x="3.2" y="3.2" width="9.6" height="9.6" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"></rect>'),
  clip: glyph('<path d="M5 1.8v9.4H14.2M1.8 5h9.4v9.2" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"></path>'),
  eye: glyph('<path d="M2 8s2.4-4 6-4 6 4 6 4-2.4 4-6 4-6-4-6-4Z" fill="none" stroke="currentColor" stroke-width="1.3"></path><circle cx="8" cy="8" r="1.6" fill="none" stroke="currentColor" stroke-width="1.3"></circle>'),
  eyeOff: glyph('<path d="M2 8s2.4-4 6-4 6 4 6 4-2.4 4-6 4-6-4-6-4Z" fill="none" stroke="currentColor" stroke-width="1.3"></path><circle cx="8" cy="8" r="1.6" fill="none" stroke="currentColor" stroke-width="1.3"></circle><path d="M3 13 13 3" stroke="currentColor" stroke-width="1.3"></path>'),
  alignL: glyph('<path d="M2.5 2.2v11.6M5.5 4.2h8M5.5 7.5h5.5M5.5 10.8h8" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"></path>'),
  alignCX: glyph('<path d="M8 2.2v11.6M4.2 4.2h7.6M5.2 7.5h5.6M4.2 10.8h7.6" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"></path>'),
  alignR: glyph('<path d="M13.5 2.2v11.6M2.5 4.2h8M5 7.5h6.5M2.5 10.8h8" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"></path>'),
  alignT: glyph('<path d="M2.2 2.5h11.6M4.2 5.5v8M7.5 5.5v5.5M10.8 5.5v8" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"></path>'),
  alignCY: glyph('<path d="M2.2 8h11.6M4.2 4.2v7.6M7.5 5.2v5.6M10.8 4.2v7.6" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"></path>'),
  alignB: glyph('<path d="M2.2 13.5h11.6M4.2 2.5v8M7.5 5v6.5M10.8 2.5v8" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round"></path>'),
  titleLeft: glyph('<rect x="1.8" y="4.2" width="4.2" height="7.6" rx="0.6" fill="none" stroke="currentColor" stroke-width="1.25"></rect><rect x="7.2" y="5.4" width="7" height="5.2" rx="0.6" fill="none" stroke="currentColor" stroke-width="1.25"></rect>'),
  titleTop: glyph('<rect x="3" y="2" width="10" height="3.2" rx="0.6" fill="none" stroke="currentColor" stroke-width="1.25"></rect><rect x="3" y="6.6" width="10" height="7.2" rx="0.6" fill="none" stroke="currentColor" stroke-width="1.25"></rect>'),
  titleNone: glyph('<rect x="3" y="4.4" width="10" height="7.2" rx="0.6" fill="none" stroke="currentColor" stroke-width="1.25"></rect><path d="M3.4 12.8 12.6 3.2" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"></path>'),
  gap: glyph('<path d="M3 3.2v9.6M13 3.2v9.6M6.2 8h3.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linecap="round"></path>')
};

export function propSection(title, inner) {
    if (!inner) return "";
    return (
      '<section class="prop-section">' +
      '<h4 class="prop-section-title">' +
      title +
      "</h4>" +
      inner +
      "</section>"
    );
  }

export function sameField(nodes, read) {
    if (!nodes.length) return { mixed: true, value: "" };
    var first = read(nodes[0]);
    for (var i = 1; i < nodes.length; i += 1) {
      if (read(nodes[i]) !== first) return { mixed: true, value: "" };
    }
    return { mixed: false, value: first };
  }

export function renderProperties() {
    hideDockTip();
    var nodes = selectionList();
    var node = nodes.length ? nodes[nodes.length - 1] : null;
    if (!node || !node.type) {
      dom.propertiesMount.innerHTML =
        '<div class="prop-head">' +
        '<h3 class="properties-kind">Страница</h3>' +
        '<p class="properties-note">' +
        escapeHtml(currentPage().title) +
        "</p>" +
        '<p class="properties-note">На странице нет формы. Кнопка «Новая форма» добавляет экран формы.</p>' +
        "</div>";
      return;
    }
    var many = nodes.length > 1;
    var isFrame = node.type === "frame";
    var spec = isFrame ? null : TYPES[node.type];
    var buttons = nodes.every(isButtonType);
    var inspectorKind = oneCKind(nodes);
    var kind = many ? "Выбрано: " + nodes.length : spec ? spec.label : "Форма";
    var viewField = sameField(nodes, function (item) {
      return item.type === "frame" ? "Управляемая форма" : item.view;
    });
    var nameField = sameField(nodes, function (item) {
      return item.name;
    });
    var titleField = sameField(nodes, function (item) {
      return item.title;
    });
    var view = viewField.mixed ? "Смешано" : viewField.value;
    var framesOnly = nodes.every(function (item) { return item.type === "frame"; });
    var titleRow = framesOnly
      ? ""
      : '<div class="property-row"><dt><label for="prop-title">Заголовок</label></dt><dd>' +
        '<input id="prop-title" class="title-input" type="text" autocomplete="off" spellcheck="false" value="' +
        escapeHtml(titleField.mixed ? "" : titleField.value) +
        '" placeholder="' +
        (titleField.mixed ? "Смешано" : "") +
        '">' +
        "</dd></div>";
    var nameRow =
      '<div class="property-row"><dt><label for="prop-name">Имя</label></dt><dd>' +
      '<input id="prop-name" class="title-input" type="text" autocomplete="off" spellcheck="false" value="' +
        escapeHtml(nameField.mixed ? "" : nameField.value || "") +
        '" placeholder="' +
        (nameField.mixed ? "Смешано" : "") +
        '">' +
        '<p id="prop-name-hint" class="prop-error" hidden>буква или «_», далее буквы, цифры и «_»</p>' +
        "</dd></div>";
    var viewRow = '<div class="property-row"><dt>Вид</dt><dd>' + escapeHtml(view) + "</dd></div>";
    if (buttons) {
      dom.propertiesMount.innerHTML =
        oneCHead("Кнопка 1С", "Управляемая форма") +
        buttonOneCSections(nodes) +
        laterPropertyExtra(nodes);
    } else if (inspectorKind) {
      var meta = ONE_C_INSPECTOR[inspectorKind];
      dom.propertiesMount.innerHTML =
        oneCHead(meta.title, meta.note) +
        propSection("Положение", positionFields(nodes)) +
        renderOneCSections(nodes, inspectorKind) +
        laterPropertyExtra(nodes);
    } else {
      var laterNote = spec && !ONE_C_INSPECTOR[node.type] && !buttons
        ? "Свойства этого вида будут добавлены позже"
        : view;
      dom.propertiesMount.innerHTML =
        '<div class="prop-head">' +
        '<h3 class="properties-kind">' +
        escapeHtml(kind) +
        "</h3>" +
        '<p class="properties-note">' +
        escapeHtml(laterNote) +
        "</p>" +
        "</div>" +
        propSection("Положение", positionFields(nodes)) +
        propSection("Макет", layoutFields(nodes)) +
        propSection("Оформление", appearanceFields(nodes)) +
        propSection(
          "Платформа",
          '<dl class="property-list">' +
            nameRow +
            titleRow +
            viewRow +
            platformKindRows(nodes) +
            laterPropertyRows(nodes) +
            "</dl>"
        ) +
        laterPropertyExtra(nodes);
    }

    var titleInput = document.getElementById("prop-title");
    if (titleInput && !titleInput.readOnly) {
      var titleNoted = false;
      titleInput.addEventListener("input", function (event) {
        if (!titleNoted) {
          remember();
          titleNoted = true;
        }
        nodes.forEach(function (item) {
          if (item.type === "frame") return;
          item.title = event.target.value;
          if (item.fragmentRole === "instance") item.overrideTitle = true;
          if (item.fragmentRole === "master") syncFragmentField(item, "title");
          paintTitles(item);
        });
        syncDocName();
      });
    }
    var nameInput = document.getElementById("prop-name");
    if (nameInput) {
      var nameHint = document.getElementById("prop-name-hint");
      function showNameError(err) {
        nameInput.classList.toggle("is-invalid", !!err);
        if (nameHint) {
          nameHint.hidden = !err;
          nameHint.textContent = err || "буква или «_», далее буквы, цифры и «_»";
        }
      }
      nameInput.addEventListener("input", function () {
        if (nameField.mixed && !nameInput.value) return;
        var typed = nameInput.value;
        var err = null;
        nodes.forEach(function (item) {
          var why = !identValid(String(typed || "").trim())
            ? "Имя: буква или «_», далее буквы, цифры и «_»"
            : nameTaken(item, String(typed || "").trim())
              ? "Имя «" + String(typed).trim() + "» уже есть на форме"
              : null;
          if (why && !err) err = why;
        });
        showNameError(err);
      });
      nameInput.addEventListener("change", function () {
        if (nameField.mixed && !nameInput.value) return;
        var err = null;
        nodes.forEach(function (item) {
          var why = !identValid(String(nameInput.value || "").trim())
            ? "Имя: буква или «_», далее буквы, цифры и «_»"
            : nameTaken(item, String(nameInput.value || "").trim())
              ? "Имя «" + String(nameInput.value).trim() + "» уже есть на форме"
              : null;
          if (why && !err) err = why;
        });
        if (err) {
          showNameError(err);
          showRefuse(err, nameInput.getBoundingClientRect().left, nameInput.getBoundingClientRect().bottom);
          nameInput.value = nameField.mixed ? "" : nodes[0].name || "";
          nameInput.classList.add("is-invalid");
          return;
        }
        remember();
        nodes.forEach(function (item) {
          applyElementName(item, nameInput.value);
        });
        showNameError(null);
        renderLayers();
        markSelection();
      });
    }
    bindCoords(nodes);
    bindSize(nodes);
    bindMetricScrub(nodes);
    bindPlatformProperties(nodes);
    bindButtonProperties(nodes);
    bindOneCProperties(nodes);
    bindLaterProperties(nodes);
    var deleteButton = document.getElementById("delete-frame-prop");
    if (deleteButton) deleteButton.addEventListener("click", deleteSelectedFrame);
    watchDockTips(dom.propertiesMount);
  }

export function metricInput(id, label, field) {
    var wide = label.length > 2 ? " is-wide" : "";
    return (
      '<label class="metric-field' +
      wide +
      '"><span>' +
      label +
      '</span><input id="' +
      id +
      '" class="title-input coord-input" type="number" step="1" value="' +
      (field.mixed ? "" : field.value) +
      '" placeholder="' +
      (field.mixed ? "Смешано" : "") +
      '"></label>'
    );
  }

export function positionFields(nodes) {
    var charMode = nodes.length && nodes.every(usesCharWidth);
    var flow = nodes.length && nodes.every(isFlowChild);
    var oneCSize = nodes.length && nodes.every(function (item) {
      return isButtonType(item) || ONE_C_INSPECTOR[item.type];
    });
    var xField = sameField(nodes, function (item) {
      return Math.round(typeof item.x === "number" ? item.x : 0);
    });
    var yField = sameField(nodes, function (item) {
      return Math.round(typeof item.y === "number" ? item.y : 0);
    });
    var wField = sameField(nodes, function (item) {
      return charMode ? charWidthOf(item) : nodeSize(item).w;
    });
    var hField = sameField(nodes, function (item) {
      return nodeSize(item).h;
    });
    var html = "";
    if (!flow) {
      html += metricInput("prop-x", "X", xField) + metricInput("prop-y", "Y", yField);
    }
    if (!oneCSize) {
      html += metricInput("prop-w", charMode ? "Символы" : "W", wField) + metricInput("prop-h", "H", hField);
    }
    if (!html) return "";
    return '<div class="prop-metrics">' + html + "</div>";
  }

export function appearanceFields(nodes) {
    var visible = sameField(nodes, function (item) { return item.visible === false ? "no" : "yes"; });
    return (
      '<div class="prop-toolbar">' +
      iconToggle(
        "prop-visible",
        visible.value !== "no",
        visible.mixed ? "Видимость" : visible.value === "no" ? "Показать" : "Скрыть",
        visible.value === "no" ? ICON.eyeOff : ICON.eye,
        visible.mixed
      ) +
      '<span class="prop-inline-label">Видимость</span>' +
      "</div>"
    );
  }

export function layoutFields(nodes) {
    var html = "";
    var tools = "";
    var groups = nodes.filter(function (item) {
      return item.type === "group" || item.type === "page" || item.type === "columnGroup";
    });
    if (groups.length && groups.length === nodes.length) {
      var grouping = sameField(nodes, function (item) { return groupingOf(item); });
      tools += iconSet(
        "prop-grouping",
        grouping.value || "vertical",
        [
          { value: "vertical", tip: "Вертикальная", svg: ICON.groupV },
          { value: "horizontal", tip: "Горизонтальная", svg: ICON.groupH },
          { value: "cell", tip: "В ячейке", svg: ICON.groupCell }
        ],
        grouping.mixed
      );
    }
    var hugHosts = nodes.filter(canHugContent);
    if (hugHosts.length && hugHosts.length === nodes.length) {
      var hug = sameField(nodes, function (item) { return hugsContent(item) ? "yes" : "no"; });
      tools += iconToggle("prop-hug", hug.value === "yes", "Обнять контент", ICON.hug, hug.mixed);
    }
    if (nodes.every(function (item) { return item.type === "frame"; })) {
      var clip = sameField(nodes, function (item) { return item.clip ? "yes" : "no"; });
      tools += iconToggle("prop-clip", clip.value === "yes", "Обрезка", ICON.clip, clip.mixed);
    }
    if (tools) html += '<div class="prop-toolbar">' + tools + "</div>";

    var stretchable = nodes.filter(function (item) { return item.type !== "frame"; });
    if (stretchable.length && stretchable.length === nodes.length) {
      var stretchH = sameField(nodes, function (item) { return item.stretchH || "auto"; });
      var stretchV = sameField(nodes, function (item) { return item.stretchV || "auto"; });
      html +=
        '<div class="prop-stretch">' +
        '<div class="prop-icon-line"><span class="prop-icon-axis" aria-hidden="true">W</span>' +
        iconSet(
          "prop-stretch-h",
          stretchH.value || "auto",
          [
            { value: "auto", tip: "Растягивать по горизонтали: Авто", svg: ICON.auto },
            { value: "yes", tip: "Растягивать по горизонтали: Да", svg: ICON.fillH },
            { value: "no", tip: "Растягивать по горизонтали: Нет", svg: ICON.fixed }
          ],
          stretchH.mixed
        ) +
        "</div>" +
        '<div class="prop-icon-line"><span class="prop-icon-axis" aria-hidden="true">H</span>' +
        iconSet(
          "prop-stretch-v",
          stretchV.value || "auto",
          [
            { value: "auto", tip: "Растягивать по вертикали: Авто", svg: ICON.auto },
            { value: "yes", tip: "Растягивать по вертикали: Да", svg: ICON.fillV },
            { value: "no", tip: "Растягивать по вертикали: Нет", svg: ICON.fixed }
          ],
          stretchV.mixed
        ) +
        "</div></div>";
    }

    var flowHosts = nodes.filter(function (item) {
      return FLOW_TYPES[item.type];
    });
    if (flowHosts.length && flowHosts.length === nodes.length) {
      var gap = sameField(nodes, function (item) { return typeof item.childGap === "number" ? item.childGap : 8; });
      var hAlign = sameField(nodes, function (item) { return item.hAlign || "left"; });
      var vAlign = sameField(nodes, function (item) { return item.vAlign || "top"; });
      html +=
        '<div class="prop-layout-split">' +
        '<div class="prop-align">' +
        iconSet(
          "prop-halign",
          hAlign.value || "left",
          [
            { value: "left", tip: "Горизонтально: лево", svg: ICON.alignL },
            { value: "center", tip: "Горизонтально: центр", svg: ICON.alignCX },
            { value: "right", tip: "Горизонтально: право", svg: ICON.alignR }
          ],
          hAlign.mixed
        ) +
        iconSet(
          "prop-valign",
          vAlign.value || "top",
          [
            { value: "top", tip: "Вертикально: верх", svg: ICON.alignT },
            { value: "center", tip: "Вертикально: центр", svg: ICON.alignCY },
            { value: "bottom", tip: "Вертикально: низ", svg: ICON.alignB }
          ],
          vAlign.mixed
        ) +
        "</div>" +
        '<div class="prop-metrics prop-metrics-stack">' +
        '<label class="metric-field" data-tip="Интервал"><span aria-hidden="true">' +
        ICON.gap +
        '</span><input id="prop-gap" class="title-input coord-input" type="number" min="0" max="64" step="1" value="' +
        (gap.mixed ? "" : gap.value) +
        '" placeholder="' +
        (gap.mixed ? "Смешано" : "") +
        '" aria-label="Интервал"></label>' +
        "</div></div>";
    }
    if (nodes.every(titleControlVisible)) {
      var titleGap = sameField(nodes, function (item) { return titleGapOf(item); });
      html +=
        '<div class="prop-metrics prop-metrics-stack">' +
        '<label class="metric-field is-wide" data-tip="Расстояние до поля"><span>До поля</span><input id="prop-title-gap" class="title-input coord-input" type="number" min="0" max="200" step="1" value="' +
        (titleGap.mixed ? "" : titleGap.value) +
        '" placeholder="' +
        (titleGap.mixed ? "Смешано" : "") +
        '"></label></div>';
    }
    return html;
  }

export function readCoord(input) {
    if (!input || input.value.trim() === "" || input.value === "-") return null;
    var value = Number(input.value);
    if (!isFinite(value)) return null;
    return Math.round(value);
  }

export function bindCoords(nodes) {
    var xInput = document.getElementById("prop-x");
    var yInput = document.getElementById("prop-y");
    if (!xInput || !yInput) return;
    var noted = false;
    function write(axis, input) {
      var value = readCoord(input);
      if (value === null) return;
      if (!noted) {
        remember();
        noted = true;
      }
      nodes.forEach(function (node) {
        node[axis] = node.type === "frame" ? clampCanvas(value) : value;
        if (node.type === "frame") {
          var sheet = dom.stage.querySelector('.form-sheet[data-id="' + node.id + '"]');
          if (sheet) applyFrameBox(node, sheet);
        } else {
          var control = dom.stage.querySelector('.control[data-id="' + node.id + '"]');
          if (control) control.style[axis === "x" ? "left" : "top"] = value + "px";
        }
      });
      if (nodes.some(function (node) { return node.type === "frame"; })) {
        fitStage();
        applyZoom();
      }
      if (state.altHeld) renderMeasures();
    }
    xInput.addEventListener("input", function () {
      write("x", xInput);
    });
    yInput.addEventListener("input", function () {
      write("y", yInput);
    });
  }

export function bindSize(nodes) {
    var wInput = document.getElementById("prop-w");
    var hInput = document.getElementById("prop-h");
    var charMode = nodes.length && nodes.every(usesCharWidth);
    var noted = false;
    function write(axis, input) {
      var value = readCoord(input);
      if (value === null) return;
      if (value < 1) value = 1;
      if (!noted) {
        remember();
        noted = true;
      }
      nodes.forEach(function (node) {
        var size = nodeSize(node);
        if (canHugContent(node) && hugsContent(node)) setHugContent(node, false);
        if (axis === "w") {
          if (charMode && usesCharWidth(node)) applyCharWidth(node, value);
          else node.width = value;
        } else node.height = value;
        if (node.type !== "frame") {
          if (typeof node.width !== "number") node.width = size.w;
          if (typeof node.height !== "number") node.height = size.h;
        }
        applyNodeBox(node, hostElement(node));
      });
      syncHugSelect(nodes);
      if (nodes.some(function (node) { return node.type === "frame"; })) {
        fitStage();
        applyZoom();
      }
    }
    if (wInput) wInput.addEventListener("input", function () {
      write("w", wInput);
    });
    if (hInput) hInput.addEventListener("input", function () {
      write("h", hInput);
    });
  }

export function bindMetricScrub(nodes) {
    function scrub(id, apply) {
      var input = document.getElementById(id);
      if (!input) return;
      var label = input.previousElementSibling;
      if (!label) return;
      label.addEventListener("pointerdown", function (event) {
        if (event.button !== 0) return;
        event.preventDefault();
        var startX = event.clientX;
        var startVal = Number(input.value);
        if (!isFinite(startVal)) startVal = 0;
        var noted = false;
        function move(ev) {
          var next = Math.round(startVal + (ev.clientX - startX) / 2);
          input.value = String(next);
          if (!noted) {
            remember();
            noted = true;
          }
          apply(next);
        }
        function up() {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
        }
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
      });
    }
    var charMode = nodes.length && nodes.every(usesCharWidth);
    scrub("prop-x", function (value) {
      nodes.forEach(function (node) {
        node.x = node.type === "frame" ? clampCanvas(value) : Math.max(0, value);
        applyNodeBox(node, hostElement(node));
      });
      if (nodes.some(function (node) { return node.type === "frame"; })) {
        fitStage();
        applyZoom();
      }
    });
    scrub("prop-y", function (value) {
      nodes.forEach(function (node) {
        node.y = node.type === "frame" ? clampCanvas(value) : Math.max(0, value);
        applyNodeBox(node, hostElement(node));
      });
      if (nodes.some(function (node) { return node.type === "frame"; })) {
        fitStage();
        applyZoom();
      }
    });
    scrub("prop-w", function (value) {
      if (value < 1) value = 1;
      nodes.forEach(function (node) {
        if (canHugContent(node) && hugsContent(node)) setHugContent(node, false);
        if (charMode && usesCharWidth(node)) applyCharWidth(node, value);
        else node.width = value;
        applyNodeBox(node, hostElement(node));
      });
      syncHugSelect(nodes);
    });
    scrub("prop-h", function (value) {
      if (value < 1) value = 1;
      nodes.forEach(function (node) {
        if (canHugContent(node) && hugsContent(node)) setHugContent(node, false);
        node.height = value;
        applyNodeBox(node, hostElement(node));
      });
      syncHugSelect(nodes);
    });
    scrub("prop-gap", function (value) {
      if (value < 0) value = 0;
      if (value > 64) value = 64;
      nodes.forEach(function (node) { node.childGap = value; });
    });
  }

export function syncHugSelect(nodes) {
    var hugInput = document.getElementById("prop-hug");
    if (!hugInput || document.activeElement === hugInput) return;
    var list = nodes || [];
    if (!list.length || !list.every(canHugContent)) return;
    var hug = sameField(list, function (item) { return hugsContent(item) ? "yes" : "no"; });
    syncIconToggle(hugInput, hug.mixed ? null : hug.value === "yes");
  }

export function syncCoordFields(node) {
    var xInput = document.getElementById("prop-x");
    var yInput = document.getElementById("prop-y");
    var wInput = document.getElementById("prop-w");
    var hInput = document.getElementById("prop-h");
    var size = nodeSize(node);
    var charMode = usesCharWidth(node);
    if (xInput && document.activeElement !== xInput) xInput.value = String(node.x);
    if (yInput && document.activeElement !== yInput) yInput.value = String(node.y);
    if (wInput && document.activeElement !== wInput) wInput.value = String(charMode ? charWidthOf(node) : size.w);
    if (hInput && document.activeElement !== hInput) hInput.value = String(size.h);
    var formW = document.getElementById("prop-form-w");
    var formH = document.getElementById("prop-form-h");
    var titleH = document.getElementById("prop-title-h");
    if (formW && document.activeElement !== formW) formW.value = String(formWidthOf(node));
    if (formH && document.activeElement !== formH) formH.value = String(formHeightOf(node));
    if (titleH && document.activeElement !== titleH) titleH.value = String(titleHeightOf(node));
    if (node) syncHugSelect([node]);
  }

export function fieldRow(label, inner) {
    var icon = /\bprop-icon/.test(inner);
    return (
      '<div class="property-row' +
      (icon ? " property-icons" : "") +
      '"><dt>' +
      label +
      "</dt><dd>" +
      inner +
      "</dd></div>"
    );
  }

export function checkRow(id, label, field) {
    var checked = !field.mixed && field.value === "yes";
    var text = field.mixed ? "Смешано" : checked ? "Да" : "Нет";
    return fieldRow(
      label,
      '<label class="prop-check"><input id="' +
        id +
        '" type="checkbox"' +
        (checked ? " checked" : "") +
        (field.mixed ? ' data-mixed="1"' : "") +
        '><span id="' +
        id +
        '-label">' +
        text +
        "</span></label>"
    );
  }

export function pickItems(items) {
    return items
      .map(function (item) {
        return (
          '<button type="button" class="prop-pick-item" data-pick-value="' +
          escapeHtml(item[0]) +
          '">' +
          escapeHtml(item[1]) +
          "</button>"
        );
      })
      .join("");
  }

export function pickerRow(id, label, text, mixed, menuHtml) {
    return fieldRow(
      label,
      '<div class="prop-picker">' +
        '<input id="' +
        id +
        '" class="title-input" type="text" readonly tabindex="0" value="' +
        escapeHtml(mixed ? "" : text) +
        '" placeholder="' +
        (mixed ? "Смешано" : "") +
        '">' +
        '<button type="button" class="prop-ellipsis" id="' +
        id +
        '-pick" aria-label="Выбрать" data-picker="' +
        id +
        '">…</button>' +
        '<div class="prop-pick-menu" id="' +
        id +
        '-menu" hidden>' +
        menuHtml +
        "</div></div>"
    );
  }

export function numberRow(id, label, field) {
    return fieldRow(
      label,
      '<input id="' +
        id +
        '" class="title-input" type="number" min="0" step="1" value="' +
        (field.mixed ? "" : field.value) +
        '" placeholder="' +
        (field.mixed ? "Смешано" : "") +
        '">'
    );
  }

export function buttonOneCSections(nodes) {
    var titleField = sameField(nodes, function (item) { return item.title; });
    var kindField = sameField(nodes, function (item) { return item.type; });
    var displayField = sameField(nodes, function (item) { return item.buttonDisplay || "text"; });
    var pictureField = sameField(nodes, function (item) { return item.picture || ""; });
    var tipField = sameField(nodes, function (item) { return item.tooltipDisplay || "auto"; });
    var visible = sameField(nodes, function (item) { return item.visible === false ? "no" : "yes"; });
    var enabled = sameField(nodes, function (item) { return item.enabled === false ? "no" : "yes"; });
    var defBtn = sameField(nodes, function (item) { return item.defaultButton ? "yes" : "no"; });
    var marked = sameField(nodes, function (item) { return item.marked ? "yes" : "no"; });
    var widthField = sameField(nodes, function (item) { return formWidthOf(item); });
    var heightField = sameField(nodes, function (item) { return formHeightOf(item); });
    var titleHField = sameField(nodes, function (item) { return titleHeightOf(item); });
    var backField = sameField(nodes, function (item) { return colorOrAuto(item.backColor); });
    var textField = sameField(nodes, function (item) { return colorOrAuto(item.textColor); });
    var borderField = sameField(nodes, function (item) { return colorOrAuto(item.borderColor); });
    var fontField = sameField(nodes, function (item) { return fontOrStyle(item.fontStyle); });
    var pictureMenu =
      pickItems([
        ["", "Не задана"],
        ["Найти", "Найти"],
        ["Справка", "Справка"],
        ["Отмена", "Отмена"],
        ["Записать", "Записать"],
        ["ЗаписатьИЗакрыть", "ЗаписатьИЗакрыть"]
      ]);
    var fontMenu = pickItems([
      ["style", "Из стиля"],
      ["Arial", "Arial"],
      ["Times New Roman", "Times New Roman"],
      ["Courier New", "Courier New"]
    ]);
    function colorMenu(id, current) {
      var hex = paintColorSafe(current) || "#ffffff";
      return (
        pickItems([["auto", "Авто"]]) +
        '<label class="prop-pick-item prop-pick-color">Цвет<input id="' +
        id +
        '-native" type="color" value="' +
        hex +
        '"></label>'
      );
    }
    var basics =
      '<dl class="property-list">' +
      fieldRow(
        '<label for="prop-title">Заголовок</label>',
        '<input id="prop-title" class="title-input" type="text" autocomplete="off" spellcheck="false" value="' +
          escapeHtml(titleField.mixed ? "" : titleField.value) +
          '" placeholder="' +
          (titleField.mixed ? "Смешано" : "") +
          '">'
      ) +
      fieldRow("Вид", selectBox("prop-button-kind", kindField.value || "button", BUTTON_KIND_PAIRS, kindField.mixed)) +
      "</dl>";
    var present =
      '<dl class="property-list">' +
      fieldRow(
        "Отображение",
        selectBox(
          "prop-button-display",
          displayField.value || "text",
          [
            ["auto", "Авто"],
            ["text", "Текст"],
            ["picture", "Картинка"],
            ["pictureAndText", "Картинка и текст"]
          ],
          displayField.mixed
        )
      ) +
      pickerRow("prop-picture", "Картинка", pictureLabel(pictureField.value), pictureField.mixed, pictureMenu) +
      fieldRow(
        "Отображение подсказки",
        selectBox(
          "prop-tooltip-display",
          tipField.value || "auto",
          [
            ["auto", "Авто"],
            ["none", "Нет"],
            ["balloon", "Всплывающая"]
          ],
          tipField.mixed
        )
      ) +
      "</dl>";
    var stateBlock =
      '<dl class="property-list">' +
      checkRow("prop-visible-check", "Видимость", visible) +
      checkRow("prop-enabled-check", "Доступность", enabled) +
      checkRow("prop-default-check", "Кнопка по умолчанию", defBtn) +
      checkRow("prop-marked-check", "Пометка", marked) +
      "</dl>";
    var place =
      '<dl class="property-list">' +
      numberRow("prop-form-w", "Ширина", widthField) +
      numberRow("prop-form-h", "Высота", heightField) +
      numberRow("prop-title-h", "Высота заголовка", titleHField) +
      "</dl>";
    var look =
      '<dl class="property-list">' +
      pickerRow("prop-back-color", "Цвет фона", colorLabel(backField.value), backField.mixed, colorMenu("prop-back-color", backField.value)) +
      pickerRow("prop-text-color", "Цвет текста", colorLabel(textField.value), textField.mixed, colorMenu("prop-text-color", textField.value)) +
      pickerRow("prop-border-color", "Цвет рамки", colorLabel(borderField.value), borderField.mixed, colorMenu("prop-border-color", borderField.value)) +
      pickerRow("prop-font-style", "Шрифт", fontLabel(fontField.value), fontField.mixed, fontMenu) +
      "</dl>";
    return (
      '<div class="prop-1c">' +
      propSection("Основные", basics) +
      propSection("Представление", present) +
      propSection("Состояние", stateBlock) +
      propSection("Размещение", place) +
      propSection("Оформление", look) +
      "</div>"
    );
  }

function paintColorSafe(value) {
    var raw = colorOrAuto(value);
    if (raw === "auto") return "";
    if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(raw)) {
      if (raw.length === 4) {
        return "#" + raw.charAt(1) + raw.charAt(1) + raw.charAt(2) + raw.charAt(2) + raw.charAt(3) + raw.charAt(3);
      }
      return raw;
    }
    return "";
  }

export function selectBox(id, value, pairs, mixed) {
    var html = '<select id="' + id + '" class="title-input">';
    if (mixed) html += '<option value="" selected>Смешано</option>';
    pairs.forEach(function (pair) {
      html += '<option value="' + pair[0] + '"' + (!mixed && String(pair[0]) === String(value) ? " selected" : "") + ">" + escapeHtml(pair[1]) + "</option>";
    });
    return html + "</select>";
  }

export function iconSet(id, value, items, mixed) {
    return (
      '<div class="prop-icon-set" id="' +
      id +
      '"' +
      (mixed ? ' data-mixed="1"' : "") +
      ">" +
      items
        .map(function (item) {
          var on = !mixed && String(item.value) === String(value);
          return (
            '<button type="button" class="prop-icon' +
            (on ? " is-on" : "") +
            '" data-value="' +
            item.value +
            '" data-tip="' +
            escapeHtml(item.tip) +
            '" aria-label="' +
            escapeHtml(item.tip) +
            '" aria-pressed="' +
            (on ? "true" : "false") +
            '">' +
            item.svg +
            "</button>"
          );
        })
        .join("") +
      "</div>"
    );
  }

export function iconToggle(id, isOn, tip, svg, mixed) {
    var pressed = !mixed && !!isOn;
    return (
      '<button type="button" class="prop-icon' +
      (pressed ? " is-on" : "") +
      (mixed ? " is-mixed" : "") +
      '" id="' +
      id +
      '" data-tip="' +
      escapeHtml(tip) +
      '" aria-label="' +
      escapeHtml(tip) +
      '" aria-pressed="' +
      (pressed ? "true" : "false") +
      '">' +
      svg +
      "</button>"
    );
  }

export function syncIconToggle(button, isOn) {
    if (!button) return;
    if (isOn === null) {
      button.classList.remove("is-on");
      button.classList.add("is-mixed");
      button.setAttribute("aria-pressed", "false");
      return;
    }
    button.classList.toggle("is-on", !!isOn);
    button.classList.remove("is-mixed");
    button.setAttribute("aria-pressed", isOn ? "true" : "false");
  }

export function platformKindRows(nodes) {
    var html = "";
    if (nodes.every(function (item) { return item.type === "group"; })) {
      var display = sameField(nodes, function (item) { return item.display || "normal"; });
      var behavior = sameField(nodes, function (item) { return item.behavior || "usual"; });
      var showTitle = sameField(nodes, function (item) { return item.showTitle === false ? "no" : "yes"; });
      var through = sameField(nodes, function (item) { return item.throughAlign || "auto"; });
      html += fieldRow(
        "Отображение",
        selectBox(
          "prop-display",
          display.value || "normal",
          [["none", "Нет"], ["weak", "Слабое выделение"], ["normal", "Обычное выделение"], ["strong", "Сильное выделение"]],
          display.mixed
        )
      );
      html += fieldRow(
        "Поведение",
        selectBox(
          "prop-behavior",
          behavior.value || "usual",
          [["usual", "Обычное"], ["collapsible", "Свертываемая"], ["popup", "Всплывающая"]],
          behavior.mixed
        )
      );
      html += fieldRow("Отображать заголовок", selectBox("prop-show-title", showTitle.value || "yes", [["yes", "Да"], ["no", "Нет"]], showTitle.mixed));
      html += fieldRow(
        "Сквозное выравнивание",
        selectBox("prop-through", through.value || "auto", [["auto", "Авто"], ["use", "Использовать"], ["dont", "Не использовать"]], through.mixed)
      );
    }
    if (nodes.every(function (item) { return item.type === "checkbox"; })) {
      var check = sameField(nodes, function (item) { return item.checkKind || "auto"; });
      html += fieldRow(
        "Вид флажка",
        selectBox("prop-check-kind", check.value || "auto", [["auto", "Авто"], ["check", "Флажок"], ["switch", "Выключатель"], ["tumbler", "Тумблер"]], check.mixed)
      );
    }
    if (nodes.every(function (item) { return item.type === "radio"; })) {
      var radio = sameField(nodes, function (item) { return item.radioKind || "auto"; });
      html += fieldRow(
        "Вид переключателя",
        selectBox("prop-radio-kind", radio.value || "auto", [["auto", "Авто"], ["radio", "Переключатель"], ["tumbler", "Тумблер"]], radio.mixed)
      );
    }
    if (nodes.every(function (item) { return item.type === "input"; })) {
      var multi = sameField(nodes, function (item) { return item.multiline ? "yes" : "no"; });
      html += fieldRow("Многострочный режим", selectBox("prop-multiline", multi.value || "no", [["no", "Нет"], ["yes", "Да"]], multi.mixed));
    }
    if (nodes.every(function (item) { return item.type === "table"; })) {
      var table = sameField(nodes, function (item) { return item.tableDisplay || "list"; });
      html += fieldRow(
        "Отображение",
        selectBox("prop-table-display", table.value || "list", [["list", "Список"], ["tree", "Дерево"], ["hierarchical", "Иерархический список"]], table.mixed)
      );
    }
    if (nodes.every(function (item) { return item.type === "pages"; })) {
      var pagesSide = sameField(nodes, function (item) { return item.pagesDisplay || "top"; });
      html += fieldRow(
        "Отображение страниц",
        selectBox(
          "prop-pages-display",
          pagesSide.value || "top",
          [["top", "Закладки сверху"], ["bottom", "Закладки снизу"], ["left", "Закладки слева"], ["right", "Закладки справа"], ["none", "Нет"]],
          pagesSide.mixed
        )
      );
    }
    return html;
  }

export function bindPlatformProperties(nodes) {
    bindIconToggle("prop-hug", function (value) {
      nodes.forEach(function (node) {
        setHugContent(node, value === "yes");
      });
    });
    bindIconSet("prop-grouping", function (value) {
      nodes.forEach(function (node) {
        node.grouping = value;
        if (hugsContent(node)) {
          delete node.width;
          delete node.height;
        }
      });
    });
    bindSelect("prop-display", function (value) {
      nodes.forEach(function (node) { node.display = value; });
    });
    bindSelect("prop-behavior", function (value) {
      nodes.forEach(function (node) { node.behavior = value; });
    });
    bindSelect("prop-show-title", function (value) {
      nodes.forEach(function (node) { node.showTitle = value === "yes"; });
    });
    bindSelect("prop-through", function (value) {
      nodes.forEach(function (node) { node.throughAlign = value; });
    });
    bindIconSet("prop-halign", function (value) {
      nodes.forEach(function (node) { node.hAlign = value; });
    });
    bindIconSet("prop-valign", function (value) {
      nodes.forEach(function (node) { node.vAlign = value; });
    });
    bindIconSet("prop-stretch-h", function (value) {
      nodes.forEach(function (node) { node.stretchH = value; });
    });
    bindIconSet("prop-stretch-v", function (value) {
      nodes.forEach(function (node) { node.stretchV = value; });
    });
    bindSelect("prop-check-kind", function (value) {
      nodes.forEach(function (node) { node.checkKind = value; });
    });
    bindSelect("prop-radio-kind", function (value) {
      nodes.forEach(function (node) { node.radioKind = value; });
    });
    bindSelect("prop-multiline", function (value) {
      nodes.forEach(function (node) {
        node.multiline = value === "yes";
        if (node.multiline) node.height = Math.max(MULTI_MIN_H, nodeSize(node).h, 64);
        else if (typeof node.height === "number" && node.height > 32) node.height = 32;
      });
    });
    bindSelect("prop-table-display", function (value) {
      nodes.forEach(function (node) { node.tableDisplay = value; });
    });
    bindSelect("prop-pages-display", function (value) {
      nodes.forEach(function (node) { node.pagesDisplay = value; });
    });
    bindIconToggle("prop-clip", function (value) {
      nodes.forEach(function (node) { node.clip = value === "yes"; });
    });
    bindText("prop-gap", function (value) {
      var gap = parseInt(value, 10);
      if (!isFinite(gap) || gap < 0) return;
      nodes.forEach(function (node) { node.childGap = gap; });
    });
  }

export function bindButtonProperties(nodes) {
    if (!nodes.length || !nodes.every(isButtonType)) return;
    bindSelect("prop-button-kind", function (value) {
      var spec = TYPES[value];
      if (!spec || !BUTTON_TYPES[value]) return;
      nodes.forEach(function (node) {
        node.type = value;
        node.canvas = spec.canvas;
        node.view = spec.view;
      });
    });
    bindSelect("prop-button-display", function (value) {
      nodes.forEach(function (node) { node.buttonDisplay = value; });
    });
    bindSelect("prop-tooltip-display", function (value) {
      nodes.forEach(function (node) { node.tooltipDisplay = value; });
    });
    bindCheck("prop-visible-check", function (on) {
      nodes.forEach(function (node) {
        node.visible = on;
        if (node.fragmentRole === "instance") node.overrideVisible = true;
        if (node.fragmentRole === "master") syncFragmentField(node, "visible");
      });
    });
    bindCheck("prop-enabled-check", function (on) {
      nodes.forEach(function (node) { node.enabled = on; });
    });
    bindCheck("prop-default-check", function (on) {
      nodes.forEach(function (node) {
        setDefaultButton(node, on);
      });
    });
    bindCheck("prop-marked-check", function (on) {
      nodes.forEach(function (node) { node.marked = on; });
    });
    bindText("prop-form-w", function (value) {
      var chars = parseInt(value, 10);
      if (!isFinite(chars) || chars < 0) return;
      nodes.forEach(function (node) {
        applyFormWidth(node, chars);
        applyNodeBox(node, hostElement(node));
      });
    });
    bindText("prop-form-h", function (value) {
      var lines = parseInt(value, 10);
      if (!isFinite(lines) || lines < 0) return;
      nodes.forEach(function (node) {
        applyFormHeight(node, lines);
        applyNodeBox(node, hostElement(node));
      });
    });
    bindText("prop-title-h", function (value) {
      var lines = parseInt(value, 10);
      if (!isFinite(lines) || lines < 0) return;
      nodes.forEach(function (node) {
        node.titleHeight = Math.round(lines);
        applyNodeBox(node, hostElement(node));
      });
    });
    bindPicker("prop-picture", function (value) {
      nodes.forEach(function (node) { node.picture = value; });
    });
    bindPicker("prop-back-color", function (value) {
      nodes.forEach(function (node) { node.backColor = colorOrAuto(value); });
    });
    bindPicker("prop-text-color", function (value) {
      nodes.forEach(function (node) { node.textColor = colorOrAuto(value); });
    });
    bindPicker("prop-border-color", function (value) {
      nodes.forEach(function (node) { node.borderColor = colorOrAuto(value); });
    });
    bindPicker("prop-font-style", function (value) {
      nodes.forEach(function (node) { node.fontStyle = fontOrStyle(value); });
    });
  }

function setDefaultButton(node, on) {
    node.defaultButton = !!on;
    if (!on) return;
    var frame = frameContaining(node.id);
    if (!frame) return;
    function walk(list) {
      (list || []).forEach(function (item) {
        if (item !== node && BUTTON_TYPES[item.type]) item.defaultButton = false;
        if (item.children) walk(item.children);
      });
    }
    walk(frame.children);
  }

export function bindCheck(id, apply) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("change", function () {
      remember();
      apply(el.checked);
      render();
    });
  }

export function bindPicker(id, apply) {
    var input = document.getElementById(id);
    var pick = document.getElementById(id + "-pick");
    var menu = document.getElementById(id + "-menu");
    if (!input || !menu) return;
    function open() {
      document.querySelectorAll(".prop-pick-menu").forEach(function (item) {
        if (item !== menu) item.hidden = true;
      });
      menu.hidden = !menu.hidden;
    }
    function choose(value) {
      remember();
      apply(value);
      render();
    }
    input.addEventListener("click", function (event) {
      event.stopPropagation();
      open();
    });
    if (pick) pick.addEventListener("click", function (event) {
      event.preventDefault();
      event.stopPropagation();
      open();
    });
    menu.addEventListener("click", function (event) {
      event.stopPropagation();
      var item = event.target.closest("[data-pick-value]");
      if (!item) return;
      choose(item.getAttribute("data-pick-value") || "");
    });
    var native = document.getElementById(id + "-native");
    if (native) {
      native.addEventListener("change", function () {
        choose(native.value);
      });
      native.addEventListener("click", function (event) {
        event.stopPropagation();
      });
    }
    if (!bindPicker.outsideBound) {
      document.addEventListener("click", function (event) {
        if (event.target.closest(".prop-picker")) return;
        document.querySelectorAll(".prop-pick-menu").forEach(function (item) {
          item.hidden = true;
        });
      });
      bindPicker.outsideBound = true;
    }
  }

export function bindSelect(id, apply) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("change", function () {
      if (!el.value) return;
      remember();
      apply(el.value);
      render();
    });
  }

export function bindIconSet(id, apply) {
    var root = document.getElementById(id);
    if (!root) return;
    root.querySelectorAll(".prop-icon").forEach(function (button) {
      button.addEventListener("click", function () {
        var value = button.getAttribute("data-value");
        if (!value) return;
        remember();
        apply(value);
        render();
      });
    });
  }

export function bindIconToggle(id, apply) {
    var button = document.getElementById(id);
    if (!button) return;
    button.addEventListener("click", function () {
      var next = button.getAttribute("aria-pressed") === "true" ? "no" : "yes";
      remember();
      apply(next);
      render();
    });
  }

export function bindText(id, apply) {
    var el = document.getElementById(id);
    if (!el) return;
    var noted = false;
    el.addEventListener("input", function () {
      if (!noted) {
        remember();
        noted = true;
      }
      apply(el.value);
    });
    el.addEventListener("change", function () { render(); });
  }
