import { ONE_C_INSPECTOR } from "../catalog.js";
import { applyFormHeight, applyFormWidth, canHugContent, colorLabel, colorOrAuto, escapeHtml, fontLabel, fontOrStyle, formHeightOf, formWidthOf, groupingOf, hostElement, pictureLabel, setHugContent, titlePositionOf } from "../util.js";
import { applyNodeBox } from "./canvas.js";
import { bindCheck, bindPicker, bindSelect, bindText, checkRow, fieldRow, numberRow, pickerRow, propSection, sameField, selectBox } from "./properties.js";

var TITLE_SIDE = [
  ["left", "Слева"],
  ["right", "Справа"],
  ["top", "Сверху"],
  ["bottom", "Снизу"],
  ["none", "Нет"]
];
var TOOLTIP = [
  ["auto", "Авто"],
  ["none", "Нет"],
  ["balloon", "Всплывающая"]
];
var STRETCH = [
  ["auto", "Авто"],
  ["yes", "Да"],
  ["no", "Нет"]
];
var GROUPING = [
  ["vertical", "Вертикальная"],
  ["horizontal", "Горизонтальная"],
  ["cell", "В ячейке"]
];
var ITEMS_WIDTH = [
  ["auto", "Авто"],
  ["left", "Лево"],
  ["equal", "Одинаковая"]
];
var DISPLAY = [
  ["none", "Нет"],
  ["weak", "Слабое выделение"],
  ["normal", "Обычное выделение"],
  ["strong", "Сильное выделение"]
];
var BEHAVIOR = [
  ["usual", "Обычное"],
  ["collapsible", "Свертываемая"],
  ["popup", "Всплывающая"]
];
var RADIO_KIND = [
  ["auto", "Авто"],
  ["radio", "Переключатель"],
  ["tumbler", "Тумблер"]
];
var CALENDAR_SHOW = [
  ["auto", "Авто"],
  ["month", "Месяц"]
];

function yesNo(nodes, read) {
  return sameField(nodes, function (item) {
    return read(item) ? "yes" : "no";
  });
}

function dl(rows) {
  return '<dl class="property-list">' + rows.join("") + "</dl>";
}

function titleRow(nodes) {
  var titleField = sameField(nodes, function (item) {
    return item.title;
  });
  return fieldRow(
    '<label for="prop-title">Заголовок</label>',
    '<input id="prop-title" class="title-input" type="text" autocomplete="off" spellcheck="false" value="' +
      escapeHtml(titleField.mixed ? "" : titleField.value) +
      '" placeholder="' +
      (titleField.mixed ? "Смешано" : "") +
      '">'
  );
}

function sideRow(nodes) {
  var field = sameField(nodes, function (item) {
    return titlePositionOf(item);
  });
  return fieldRow("Положение заголовка", selectBox("prop-title-side", field.value || "left", TITLE_SIDE, field.mixed));
}

function tooltipRow(nodes) {
  var field = sameField(nodes, function (item) {
    return item.tooltipDisplay || "auto";
  });
  return fieldRow("Отображение подсказки", selectBox("prop-tooltip-display", field.value || "auto", TOOLTIP, field.mixed));
}

function visEn(nodes, withReadOnly) {
  var rows = [
    checkRow("prop-visible-check", "Видимость", yesNo(nodes, function (item) { return item.visible !== false; })),
    checkRow("prop-enabled-check", "Доступность", yesNo(nodes, function (item) { return item.enabled !== false; }))
  ];
  if (withReadOnly) {
    rows.push(checkRow("prop-readonly-check", "Только просмотр", yesNo(nodes, function (item) { return !!item.readOnly; })));
  }
  return dl(rows);
}

function sizeRows(nodes, extra) {
  var widthField = sameField(nodes, function (item) {
    return formWidthOf(item);
  });
  var heightField = sameField(nodes, function (item) {
    return formHeightOf(item);
  });
  return [numberRow("prop-form-w", "Ширина", widthField), numberRow("prop-form-h", "Высота", heightField)].concat(extra || []);
}

function stretchRow(id, label, nodes, axis) {
  var field = sameField(nodes, function (item) {
    return item[axis] || "auto";
  });
  return fieldRow(label, selectBox(id, field.value || "auto", STRETCH, field.mixed));
}

function pictureMenu() {
  return pickMenu([
    ["", "Не задана"],
    ["Найти", "Найти"],
    ["Справка", "Справка"]
  ]);
}

function fontMenu() {
  return pickMenu([
    ["style", "Из стиля"],
    ["Arial", "Arial"],
    ["Times New Roman", "Times New Roman"],
    ["Courier New", "Courier New"]
  ]);
}

function pickMenu(items) {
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

function colorMenu(id, current) {
  var raw = colorOrAuto(current);
  var hex = "#ffffff";
  if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(raw)) {
    hex = raw.length === 4 ? "#" + raw.charAt(1) + raw.charAt(1) + raw.charAt(2) + raw.charAt(2) + raw.charAt(3) + raw.charAt(3) : raw;
  }
  return (
    pickMenu([["auto", "Авто"]]) +
    '<label class="prop-pick-item prop-pick-color">Цвет<input id="' +
    id +
    '-native" type="color" value="' +
    hex +
    '"></label>'
  );
}

function lookRows(nodes, opts) {
  opts = opts || {};
  var rows = [];
  if (opts.back) {
    var backField = sameField(nodes, function (item) { return colorOrAuto(item.backColor); });
    rows.push(pickerRow("prop-back-color", "Цвет фона", colorLabel(backField.value), backField.mixed, colorMenu("prop-back-color", backField.value)));
  }
  if (opts.titleColor) {
    var titleColor = sameField(nodes, function (item) { return colorOrAuto(item.titleColor); });
    rows.push(pickerRow("prop-title-color", "Цвет заголовка", colorLabel(titleColor.value), titleColor.mixed, colorMenu("prop-title-color", titleColor.value)));
  } else {
    var textField = sameField(nodes, function (item) { return colorOrAuto(item.textColor); });
    rows.push(pickerRow("prop-text-color", "Цвет текста", colorLabel(textField.value), textField.mixed, colorMenu("prop-text-color", textField.value)));
  }
  var fontField = sameField(nodes, function (item) { return fontOrStyle(item.fontStyle); });
  rows.push(
    pickerRow(
      "prop-font-style",
      opts.titleFont ? "Шрифт заголовка" : "Шрифт",
      fontLabel(fontField.value),
      fontField.mixed,
      fontMenu()
    )
  );
  return dl(rows);
}

function wrap(parts) {
  return '<div class="prop-1c">' + parts.join("") + "</div>";
}

export function oneCKind(nodes) {
  if (!nodes.length) return null;
  var first = nodes[0].type;
  if (!ONE_C_INSPECTOR[first]) return null;
  for (var i = 1; i < nodes.length; i += 1) {
    if (nodes[i].type !== first) return null;
  }
  return first;
}

export function oneCHead(title, note) {
  return (
    '<div class="prop-head prop-head-1c">' +
    '<div class="prop-head-row">' +
    '<h3 class="properties-kind">' +
    escapeHtml(title) +
    "</h3>" +
    '<span class="prop-version">8.3</span>' +
    "</div>" +
    '<p class="properties-note">' +
    escapeHtml(note) +
    "</p></div>"
  );
}

export function renderOneCSections(nodes, kind) {
  if (kind === "checkbox") return checkboxSections(nodes);
  if (kind === "radio") return radioSections(nodes);
  if (kind === "table") return tableSections(nodes);
  if (kind === "calendar") return calendarSections(nodes);
  if (kind === "group") return groupSections(nodes);
  if (kind === "page") return pageSections(nodes);
  return "";
}

function checkboxSections(nodes) {
  return wrap([
    propSection("Основные", dl([titleRow(nodes), sideRow(nodes)])),
    propSection("Представление", dl([tooltipRow(nodes)])),
    propSection("Состояние", visEn(nodes, true)),
    propSection("Размещение", dl(sizeRows(nodes, [stretchRow("prop-form-stretch-h", "Горизонтальное растяжение", nodes, "stretchH")]))),
    propSection("Оформление", lookRows(nodes, {}))
  ]);
}

function radioSections(nodes) {
  var radio = sameField(nodes, function (item) { return item.radioKind || "tumbler"; });
  var list = sameField(nodes, function (item) { return item.choiceList || ""; });
  return wrap([
    propSection("Основные", dl([titleRow(nodes), sideRow(nodes)])),
    propSection(
      "Представление",
      dl([
        fieldRow("Вид переключателя", selectBox("prop-radio-kind", radio.value || "tumbler", RADIO_KIND, radio.mixed)),
        pickerRow(
          "prop-choice-list",
          "Список выбора",
          list.mixed ? "" : list.value ? "Задан" : "Не задан",
          list.mixed,
          pickMenu([
            ["", "Не задан"],
            ["Вариант 1;Вариант 2", "Вариант 1; Вариант 2"]
          ])
        ),
        tooltipRow(nodes)
      ])
    ),
    propSection("Состояние", visEn(nodes, true)),
    propSection("Размещение", dl(sizeRows(nodes))),
    propSection("Оформление", lookRows(nodes, {}))
  ]);
}

function tableSections(nodes) {
  return wrap([
    propSection("Основные", dl([titleRow(nodes), sideRow(nodes)])),
    propSection(
      "Представление",
      dl([
        checkRow("prop-header-check", "Шапка", yesNo(nodes, function (item) { return item.showHeader !== false; })),
        checkRow("prop-footer-check", "Подвал", yesNo(nodes, function (item) { return !!item.showFooter; })),
        checkRow("prop-grid-h-check", "Линии по горизонтали", yesNo(nodes, function (item) { return item.gridH !== false; })),
        checkRow("prop-grid-v-check", "Линии по вертикали", yesNo(nodes, function (item) { return item.gridV !== false; }))
      ])
    ),
    propSection("Состояние", visEn(nodes, true)),
    propSection("Размещение", dl(sizeRows(nodes, [stretchRow("prop-form-stretch-h", "Горизонтальное растяжение", nodes, "stretchH")]))),
    propSection("Оформление", lookRows(nodes, { back: true }))
  ]);
}

function calendarSections(nodes) {
  var show = sameField(nodes, function (item) { return item.calendarDisplay || "auto"; });
  return wrap([
    propSection(
      "Представление",
      dl([fieldRow("Отображение", selectBox("prop-calendar-display", show.value || "auto", CALENDAR_SHOW, show.mixed))])
    ),
    propSection("Состояние", visEn(nodes, true)),
    propSection(
      "Размещение",
      dl(
        sizeRows(nodes, [
          stretchRow("prop-form-stretch-h", "Горизонтальное растяжение", nodes, "stretchH"),
          stretchRow("prop-form-stretch-v", "Вертикальное растяжение", nodes, "stretchV")
        ])
      )
    ),
    propSection("Оформление", lookRows(nodes, { back: true }))
  ]);
}

function groupSections(nodes) {
  var showTitle = yesNo(nodes, function (item) { return item.showTitle !== false; });
  var display = sameField(nodes, function (item) { return item.display || "weak"; });
  var behavior = sameField(nodes, function (item) { return item.behavior || "collapsible"; });
  var collapsedTitle = sameField(nodes, function (item) { return item.collapsedTitle || "show"; });
  var collapsed = yesNo(nodes, function (item) { return item.open === false; });
  var grouping = sameField(nodes, function (item) { return groupingOf(item); });
  var itemsWidth = sameField(nodes, function (item) { return item.itemsWidth || "auto"; });
  return wrap([
    propSection("Основные", dl([titleRow(nodes), checkRow("prop-show-title-check", "Отображать заголовок", showTitle)])),
    propSection(
      "Представление",
      dl([
        fieldRow("Отображение", selectBox("prop-display", display.value || "weak", DISPLAY, display.mixed)),
        fieldRow("Поведение", selectBox("prop-behavior", behavior.value || "collapsible", BEHAVIOR, behavior.mixed)),
        fieldRow(
          "Заголовок свёрнутой группы",
          selectBox("prop-collapsed-title", collapsedTitle.value || "show", [["show", "Показать"], ["hide", "Не показывать"]], collapsedTitle.mixed)
        ),
        checkRow("prop-collapsed-check", "Свёрнута", collapsed)
      ])
    ),
    propSection("Состояние", visEn(nodes, false)),
    propSection(
      "Размещение",
      dl(
        [
          fieldRow("Группировка", selectBox("prop-grouping", grouping.value || "vertical", GROUPING, grouping.mixed)),
          fieldRow("Ширина элементов", selectBox("prop-items-width", itemsWidth.value || "auto", ITEMS_WIDTH, itemsWidth.mixed))
        ].concat(
          sizeRows(nodes, [
            stretchRow("prop-form-stretch-h", "Горизонтальное растяжение", nodes, "stretchH"),
            stretchRow("prop-form-stretch-v", "Вертикальное растяжение", nodes, "stretchV")
          ])
        )
      )
    ),
    propSection("Оформление", lookRows(nodes, { back: true }))
  ]);
}

function pageSections(nodes) {
  var picture = sameField(nodes, function (item) { return item.picture || ""; });
  var grouping = sameField(nodes, function (item) { return groupingOf(item); });
  var itemsWidth = sameField(nodes, function (item) { return item.itemsWidth || "auto"; });
  return wrap([
    propSection(
      "Основные",
      dl([
        titleRow(nodes),
        pickerRow("prop-picture", "Картинка", pictureLabel(picture.value), picture.mixed, pictureMenu())
      ])
    ),
    propSection("Состояние", visEn(nodes, false)),
    propSection(
      "Размещение",
      dl(
        [
          fieldRow("Группировка", selectBox("prop-grouping", grouping.value || "vertical", GROUPING, grouping.mixed)),
          fieldRow("Ширина элементов", selectBox("prop-items-width", itemsWidth.value || "auto", ITEMS_WIDTH, itemsWidth.mixed))
        ].concat(sizeRows(nodes))
      )
    ),
    propSection("Оформление", lookRows(nodes, { back: true, titleColor: true, titleFont: true }))
  ]);
}

export function bindOneCProperties(nodes) {
  if (!oneCKind(nodes)) return;
  bindSelect("prop-title-side", function (value) {
    nodes.forEach(function (node) { node.titlePosition = value; });
  });
  bindSelect("prop-tooltip-display", function (value) {
    nodes.forEach(function (node) { node.tooltipDisplay = value; });
  });
  bindCheck("prop-visible-check", function (on) {
    nodes.forEach(function (node) { node.visible = on; });
  });
  bindCheck("prop-enabled-check", function (on) {
    nodes.forEach(function (node) { node.enabled = on; });
  });
  bindCheck("prop-readonly-check", function (on) {
    nodes.forEach(function (node) { node.readOnly = on; });
  });
  bindCheck("prop-header-check", function (on) {
    nodes.forEach(function (node) { node.showHeader = on; });
  });
  bindCheck("prop-footer-check", function (on) {
    nodes.forEach(function (node) { node.showFooter = on; });
  });
  bindCheck("prop-grid-h-check", function (on) {
    nodes.forEach(function (node) { node.gridH = on; });
  });
  bindCheck("prop-grid-v-check", function (on) {
    nodes.forEach(function (node) { node.gridV = on; });
  });
  bindCheck("prop-show-title-check", function (on) {
    nodes.forEach(function (node) { node.showTitle = on; });
  });
  bindCheck("prop-collapsed-check", function (on) {
    nodes.forEach(function (node) { node.open = on ? false : true; });
  });
  bindSelect("prop-collapsed-title", function (value) {
    nodes.forEach(function (node) { node.collapsedTitle = value; });
  });
  bindSelect("prop-calendar-display", function (value) {
    nodes.forEach(function (node) { node.calendarDisplay = value; });
  });
  bindSelect("prop-items-width", function (value) {
    nodes.forEach(function (node) { node.itemsWidth = value; });
  });
  bindSelect("prop-grouping", function (value) {
    nodes.forEach(function (node) {
      node.grouping = value;
      if (node.hugContent) {
        delete node.width;
        delete node.height;
      }
    });
  });
  bindSelect("prop-form-stretch-h", function (value) {
    nodes.forEach(function (node) { node.stretchH = value; });
  });
  bindSelect("prop-form-stretch-v", function (value) {
    nodes.forEach(function (node) { node.stretchV = value; });
  });
  bindText("prop-form-w", function (value) {
    var chars = parseInt(value, 10);
    if (!isFinite(chars) || chars < 0) return;
    nodes.forEach(function (node) {
      if (canHugContent(node) && chars > 0) setHugContent(node, false);
      applyFormWidth(node, chars);
      applyNodeBox(node, hostElement(node));
    });
  });
  bindText("prop-form-h", function (value) {
    var lines = parseInt(value, 10);
    if (!isFinite(lines) || lines < 0) return;
    nodes.forEach(function (node) {
      if (canHugContent(node) && lines > 0) setHugContent(node, false);
      applyFormHeight(node, lines);
      applyNodeBox(node, hostElement(node));
    });
  });
  bindPicker("prop-picture", function (value) {
    nodes.forEach(function (node) { node.picture = value; });
  });
  bindPicker("prop-choice-list", function (value) {
    nodes.forEach(function (node) { node.choiceList = value; });
  });
  bindPicker("prop-back-color", function (value) {
    nodes.forEach(function (node) { node.backColor = colorOrAuto(value); });
  });
  bindPicker("prop-text-color", function (value) {
    nodes.forEach(function (node) { node.textColor = colorOrAuto(value); });
  });
  bindPicker("prop-title-color", function (value) {
    nodes.forEach(function (node) { node.titleColor = colorOrAuto(value); });
  });
  bindPicker("prop-font-style", function (value) {
    nodes.forEach(function (node) { node.fontStyle = fontOrStyle(value); });
  });
}
