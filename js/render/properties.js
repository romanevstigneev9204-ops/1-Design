import { FLOW_TYPES, TYPES } from "../catalog.js";
import { renderMeasures } from "../chrome/rulers-guides.js";
import { dom } from "../dom.js";
import { applyZoom } from "../interact/camera.js";
import { deleteSelectedFrame } from "../interact/clipboard.js";
import { bindLaterProperties, laterPropertyExtra, laterPropertyRows, syncFragmentField } from "../later/index.js";
import { applyElementName, nameTaken } from "../model/document.js";
import { remember } from "../model/history.js";
import { currentPage, selectionList } from "../model/tree.js";
import { state } from "../state.js";
import { applyCharWidth, canHugContent, charWidthOf, clampCanvas, escapeHtml, groupingOf, hostElement, hugsContent, identValid, isFlowChild, MULTI_MIN_H, nodeSize, setHugContent, usesCharWidth } from "../util.js";
import { applyFrameBox, applyNodeBox, fitStage } from "./canvas.js";
import { markSelection, render, renderStatus, showRefuse, syncDocName } from "./chrome.js";
import { paintTitles } from "./html.js";
import { renderLayers } from "./layers.js";

export function sameField(nodes, read) {
    if (!nodes.length) return { mixed: true, value: "" };
    var first = read(nodes[0]);
    for (var i = 1; i < nodes.length; i += 1) {
      if (read(nodes[i]) !== first) return { mixed: true, value: "" };
    }
    return { mixed: false, value: first };
  }

export function renderProperties() {
    var nodes = selectionList();
    var node = nodes.length ? nodes[nodes.length - 1] : null;
    if (!node || !node.type) {
      dom.propertiesMount.innerHTML =
        '<h3 class="properties-kind">Страница</h3>' +
        '<p class="properties-note">' +
        escapeHtml(currentPage().title) +
        "</p>" +
        '<p class="properties-note">На странице нет формы. Кнопка «Новая форма» добавляет экран формы.</p>';
      return;
    }
    var many = nodes.length > 1;
    var isFrame = node.type === "frame";
    var spec = isFrame ? null : TYPES[node.type];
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
    dom.propertiesMount.innerHTML =
      '<h3 class="properties-kind">' +
      escapeHtml(kind) +
      "</h3>" +
      '<p class="properties-note">' +
      escapeHtml(view) +
      "</p>" +
      '<dl class="property-list">' +
      '<div class="property-row"><dt><label for="prop-name">Имя</label></dt><dd>' +
      '<input id="prop-name" class="title-input" type="text" autocomplete="off" spellcheck="false" value="' +
        escapeHtml(nameField.mixed ? "" : nameField.value || "") +
        '" placeholder="' +
        (nameField.mixed ? "Смешано" : "") +
        '">' +
        '<p id="prop-name-hint" class="prop-error" hidden>буква или «_», далее буквы, цифры и «_»</p>' +
        "</dd></div>" +
      titleRow +
      coordFields(nodes) +
      '<div class="property-row"><dt>Вид</dt><dd>' +
      escapeHtml(view) +
      "</dd></div>" +
      platformPropertyRows(nodes) +
      laterPropertyRows(nodes) +
      "</dl>" +
      laterPropertyExtra(nodes);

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
    bindLaterProperties(nodes);
    var deleteButton = document.getElementById("delete-frame-prop");
    if (deleteButton) deleteButton.addEventListener("click", deleteSelectedFrame);
  }

export function metricInput(id, label, field) {
    return (
      '<label class="metric-field"><span>' +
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

export function coordFields(nodes) {
    var charMode = nodes.length && nodes.every(usesCharWidth);
    var flow = nodes.length && nodes.every(isFlowChild);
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
    var coords = flow
      ? ""
      : '<div class="metric-block"><p class="coord-caption">Координаты</p><div class="metric-line">' +
        metricInput("prop-x", "X", xField) +
        metricInput("prop-y", "Y", yField) +
        "</div></div>";
    var hugHosts = nodes.filter(canHugContent);
    var hugRow = "";
    if (hugHosts.length && hugHosts.length === nodes.length) {
      var hug = sameField(nodes, function (item) { return hugsContent(item) ? "yes" : "no"; });
      hugRow = fieldRow(
        "Обнять контент",
        selectBox("prop-hug", hug.value || "yes", [["yes", "Да"], ["no", "Нет"]], hug.mixed)
      );
    }
    return (
      coords +
      '<div class="metric-block"><p class="coord-caption">Размеры</p><div class="metric-line">' +
      metricInput("prop-w", charMode ? "Символы" : "Ширина", wField) +
      metricInput("prop-h", "Высота", hField) +
      "</div></div>" +
      hugRow
    );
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
  }

export function syncHugSelect(nodes) {
    var hugInput = document.getElementById("prop-hug");
    if (!hugInput || document.activeElement === hugInput) return;
    var list = nodes || [];
    if (!list.length || !list.every(canHugContent)) return;
    var hug = sameField(list, function (item) { return hugsContent(item) ? "yes" : "no"; });
    hugInput.value = hug.mixed ? "" : hug.value;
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
    if (node) syncHugSelect([node]);
  }

export function fieldRow(label, inner) {
    return '<div class="property-row"><dt>' + label + "</dt><dd>" + inner + "</dd></div>";
  }

export function selectBox(id, value, pairs, mixed) {
    var html = '<select id="' + id + '" class="title-input">';
    if (mixed) html += '<option value="" selected>Смешано</option>';
    pairs.forEach(function (pair) {
      html += '<option value="' + pair[0] + '"' + (!mixed && String(pair[0]) === String(value) ? " selected" : "") + ">" + escapeHtml(pair[1]) + "</option>";
    });
    return html + "</select>";
  }

export function platformPropertyRows(nodes) {
    var html = "";
    var groups = nodes.filter(function (item) {
      return item.type === "group" || item.type === "page" || item.type === "columnGroup";
    });
    if (groups.length && groups.length === nodes.length) {
      var grouping = sameField(nodes, function (item) { return groupingOf(item); });
      html += fieldRow(
        "Группировка",
        selectBox(
          "prop-grouping",
          grouping.value || "vertical",
          [["vertical", "Вертикальная"], ["horizontal", "Горизонтальная"], ["cell", "В ячейке"]],
          grouping.mixed
        )
      );
    }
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
    var flowHosts = nodes.filter(function (item) {
      return FLOW_TYPES[item.type];
    });
    if (flowHosts.length && flowHosts.length === nodes.length) {
      var gap = sameField(nodes, function (item) { return typeof item.childGap === "number" ? item.childGap : 8; });
      var hAlign = sameField(nodes, function (item) { return item.hAlign || "left"; });
      var vAlign = sameField(nodes, function (item) { return item.vAlign || "top"; });
      html += fieldRow(
        '<label for="prop-gap">Интервал</label>',
        '<input id="prop-gap" class="title-input" type="number" min="0" max="64" step="1" value="' +
          (gap.mixed ? "" : gap.value) +
          '" placeholder="' +
          (gap.mixed ? "Смешано" : "") +
          '">'
      );
      html += fieldRow("Горизонтальное положение", selectBox("prop-halign", hAlign.value || "left", [["left", "Лево"], ["center", "Центр"], ["right", "Право"]], hAlign.mixed));
      html += fieldRow("Вертикальное положение", selectBox("prop-valign", vAlign.value || "top", [["top", "Верх"], ["center", "Центр"], ["bottom", "Низ"]], vAlign.mixed));
    }
    var stretchable = nodes.filter(function (item) { return item.type !== "frame"; });
    if (stretchable.length && stretchable.length === nodes.length) {
      var stretchH = sameField(nodes, function (item) { return item.stretchH || "auto"; });
      var stretchV = sameField(nodes, function (item) { return item.stretchV || "auto"; });
      html += fieldRow("Растягивать по горизонтали", selectBox("prop-stretch-h", stretchH.value || "auto", [["auto", "Авто"], ["yes", "Да"], ["no", "Нет"]], stretchH.mixed));
      html += fieldRow("Растягивать по вертикали", selectBox("prop-stretch-v", stretchV.value || "auto", [["auto", "Авто"], ["yes", "Да"], ["no", "Нет"]], stretchV.mixed));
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
    if (nodes.every(function (item) { return item.type === "frame"; })) {
      var clip = sameField(nodes, function (item) { return item.clip ? "yes" : "no"; });
      html += fieldRow("Обрезка", selectBox("prop-clip", clip.value || "no", [["no", "Нет"], ["yes", "Да"]], clip.mixed));
    }
    return html;
  }

export function bindPlatformProperties(nodes) {
    bindSelect("prop-hug", function (value) {
      nodes.forEach(function (node) {
        setHugContent(node, value === "yes");
      });
    });
    bindSelect("prop-grouping", function (value) {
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
    bindSelect("prop-halign", function (value) {
      nodes.forEach(function (node) { node.hAlign = value; });
    });
    bindSelect("prop-valign", function (value) {
      nodes.forEach(function (node) { node.vAlign = value; });
    });
    bindSelect("prop-stretch-h", function (value) {
      nodes.forEach(function (node) { node.stretchH = value; });
    });
    bindSelect("prop-stretch-v", function (value) {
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
    bindSelect("prop-clip", function (value) {
      nodes.forEach(function (node) { node.clip = value === "yes"; });
    });
    bindText("prop-gap", function (value) {
      var gap = parseInt(value, 10);
      if (!isFinite(gap) || gap < 0) return;
      nodes.forEach(function (node) { node.childGap = gap; });
    });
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
