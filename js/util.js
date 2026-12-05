import { BUTTON_TYPES, FLOW_TYPES, ONE_C_INSPECTOR, TYPES } from "./catalog.js";
import { dom } from "./dom.js";
import { frameContaining, pageOfFrame, parentOfNode } from "./model/tree.js";
import { titleHtml } from "./render/html.js";
import { state } from "./state.js";

export var CHAR_PX = 8;
export var FORM_LINE_PX = 16;
export var NUDGE_LARGE = 10;
export var CANVAS_MIN = -5000;
export var CANVAS_MAX = 5000;
export var CANVAS_SIZE = CANVAS_MAX - CANVAS_MIN;
export var CANVAS_CAPTION = "1С:Проектирование интерфейсов";
export var FORM_PAD = 12;
export var MULTI_MIN_H = 56;
export var DUP_STEP = 16;


export function svg(inner) {
    return '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true">' + inner + "</svg>";
  }

export function canvasOffset(value) {
    return value - CANVAS_MIN;
  }

export function clampCanvas(value) {
    if (value < CANVAS_MIN) return CANVAS_MIN;
    if (value > CANVAS_MAX) return CANVAS_MAX;
    return value;
  }

export function stockFormTitle(title) {
    return title === "Новая форма" || /^Новая форма \d+$/.test(String(title || ""));
  }

export function typeLabel(type) {
    if (type === "frame") return "Форма";
    var spec = TYPES[type];
    return spec ? spec.label : String(type || "элемент");
  }

export function parentKindLabel(parent) {
    if (!parent) return "контейнер";
    if (parent.type === "frame") return parent.name || "Форма";
    return typeLabel(parent.type);
  }

export function isFlowParent(node) {
    return !!(node && (node.type === "frame" || FLOW_TYPES[node.type]));
  }

export function isFlowChild(node) {
    if (!node || node.type === "frame") return false;
    var parent = parentOfNode(node.id);
    return !!(parent && isFlowParent(parent));
  }

export function formInnerWidth(frame) {
    if (!frame) return 336;
    return Math.max(80, (frame.width || 360) - FORM_PAD * 2);
  }

export function groupingOf(node) {
    if (!node) return "vertical";
    if (node.grouping === "horizontal" || node.grouping === "cell" || node.grouping === "vertical") return node.grouping;
    if (node.type === "commands" || node.type === "buttonGroup") return "horizontal";
    return "vertical";
  }

export function defaultGrouping(type) {
    return type === "commands" || type === "buttonGroup" ? "horizontal" : "vertical";
  }

export function isLocked(node) {
    if (!node) return false;
    if (node.locked) return true;
    if (node.type === "frame") return false;
    var cur = parentOfNode(node.id);
    while (cur && !cur.frames) {
      if (cur.type === "frame") return false;
      if (cur.locked) return true;
      cur = parentOfNode(cur.id);
    }
    return false;
  }

export function identValid(name) {
    return /^[A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_]*$/.test(String(name || ""));
  }

export function childrenAlignClass(node) {
    var grouping = groupingOf(node);
    var cls = "";
    var h = node.hAlign || "left";
    var v = node.vAlign || "top";
    var main = grouping === "horizontal" ? h : v;
    var cross = grouping === "horizontal" ? v : h;
    if (node.mainAlign === "between") cls += " is-main-between";
    else if (main === "center" || main === "middle") cls += " is-main-center";
    else if (main === "right" || main === "bottom" || main === "end") cls += " is-main-end";
    if (cross === "center" || cross === "middle") cls += " is-cross-center";
    else if (cross === "right" || cross === "bottom" || cross === "end") cls += " is-cross-end";
    if (node.throughAlign === "use") cls += " is-through";
    return cls;
  }

export function groupClass(node) {
    var cls = "control-group";
    var display = node.display || "normal";
    if (display === "none") cls += " is-display-none";
    else if (display === "weak") cls += " is-display-weak";
    else if (display === "strong") cls += " is-display-strong";
    if (node.throughAlign === "use") cls += " is-through";
    if (node.behavior === "collapsible" && node.open === false) cls += " is-collapsed-group";
    if (node.behavior === "popup" && node.open !== true) cls += " is-collapsed-group";
    return cls;
  }

export function groupHeadHtml(node) {
    var showTitle = node.showTitle !== false && node.display !== "none";
    var toggle = "";
    var closed = node.behavior === "popup" ? node.open !== true : node.open === false;
    if (node.behavior === "collapsible" || node.behavior === "popup") {
      toggle =
        '<button type="button" class="group-toggle" data-toggle-group="' +
        node.id +
        '" aria-expanded="' +
        (closed ? "false" : "true") +
        '" aria-label="' +
        (closed ? "Развернуть группу" : "Свернуть группу") +
        '">' +
        (closed ? "▸" : "▾") +
        "</button>";
    }
    if (closed && node.collapsedTitle === "hide") showTitle = false;
    if (!showTitle && !toggle) return "";
    return '<div class="group-head">' + toggle + (showTitle ? titleHtml(node) : "") + "</div>";
  }

export function groupCollapsed(node) {
    if (!node) return false;
    if (node.behavior === "collapsible") return node.open === false;
    if (node.behavior === "popup") return node.open !== true;
    return false;
  }

export function usesCharWidth(node) {
    return !!(node && node.type === "input");
  }

export function charWidthOf(node) {
    if (typeof node.widthChars === "number") return Math.max(1, Math.round(node.widthChars));
    return Math.max(1, Math.round(nodeSize(node).w / CHAR_PX));
  }

export function applyCharWidth(node, chars) {
    var value = Math.max(1, Math.round(chars));
    node.widthChars = value;
    node.width = value * CHAR_PX;
  }

export function isButtonType(node) {
    return !!(node && BUTTON_TYPES[node.type]);
  }

export function formWidthOf(node) {
    if (typeof node.formWidth === "number") return Math.max(0, Math.round(node.formWidth));
    if (typeof node.width === "number") return Math.max(0, Math.round(node.width / CHAR_PX));
    if (isButtonType(node)) return 16;
    return 0;
  }

export function formHeightOf(node) {
    if (typeof node.formHeight === "number") return Math.max(0, Math.round(node.formHeight));
    if (typeof node.height === "number") return Math.max(0, Math.round(node.height / FORM_LINE_PX));
    if (node && node.type === "table") return 5;
    return 0;
  }

export function titleHeightOf(node) {
    if (typeof node.titleHeight === "number") return Math.max(0, Math.round(node.titleHeight));
    return 0;
  }

export function applyFormWidth(node, chars) {
    var value = Math.max(0, Math.round(Number(chars) || 0));
    node.formWidth = value;
    if (value > 0) node.width = value * CHAR_PX;
    else delete node.width;
  }

export function applyFormHeight(node, lines) {
    var value = Math.max(0, Math.round(Number(lines) || 0));
    node.formHeight = value;
    if (value > 0) node.height = value * FORM_LINE_PX;
    else delete node.height;
  }

export function colorOrAuto(value) {
    var raw = String(value == null ? "auto" : value).trim();
    if (!raw || raw.toLowerCase() === "auto" || raw === "Авто") return "auto";
    return raw;
  }

export function colorLabel(value) {
    return colorOrAuto(value) === "auto" ? "Авто" : String(value);
  }

export function fontOrStyle(value) {
    var raw = String(value == null ? "style" : value).trim();
    if (!raw || raw === "style" || raw === "Из стиля") return "style";
    return raw;
  }

export function fontLabel(value) {
    return fontOrStyle(value) === "style" ? "Из стиля" : String(value);
  }

export function pictureLabel(value) {
    return String(value || "").trim() ? String(value).trim() : "Не задана";
  }

export function hostElement(node) {
    if (!node) return null;
    if (node.type === "frame") return dom.stage.querySelector('.form-sheet[data-id="' + node.id + '"]');
    return dom.stage.querySelector('.control[data-id="' + node.id + '"]');
  }

export function dropBody(node) {
    if (!node) return null;
    if (node.type === "frame") {
      var sheet = hostElement(node);
      return sheet ? sheet.querySelector(".form-sheet-body") : null;
    }
    return hostElement(node);
  }

export function isTyping(event) {
    function field(el) {
      if (!el || !el.tagName) return false;
      return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable;
    }
    return field(event.target) || field(document.activeElement);
  }

export function bodyPoint(event, body) {
    var rect = body.getBoundingClientRect();
    return {
      x: Math.round((event.clientX - rect.left) / state.zoom + body.scrollLeft),
      y: Math.round((event.clientY - rect.top) / state.zoom + body.scrollTop)
    };
  }

export function placeBox(drag, x, y) {
    var left = Math.min(drag.startX, x);
    var top = Math.min(drag.startY, y);
    var width = Math.abs(x - drag.startX);
    var height = Math.abs(y - drag.startY);
    if (left < 0) {
      width += left;
      left = 0;
    }
    if (top < 0) {
      height += top;
      top = 0;
    }
    return { x: left, y: top, width: Math.max(0, width), height: Math.max(0, height) };
  }

export function countElements(nodes) {
    return nodes.reduce(function (sum, node) {
      return sum + 1 + countElements(node.children);
    }, 0);
  }

export function shownTitle(node) {
    if (!String(node.title).trim()) return "без заголовка";
    return node.title;
  }

export var TITLE_GAP_TYPES = {
    input: true,
    labelField: true,
    checkbox: true,
    radio: true,
    progress: true,
    track: true,
    pictureField: true,
    calendar: true,
    period: true,
    textDoc: true,
    spreadsheet: true,
    formatted: true,
    html: true,
    pdf: true,
    chart: true,
    gantt: true,
    dendrogram: true,
    geo: true,
    schema: true,
    planner: true,
    table: true,
    decorationPicture: true
  };

export var TITLE_TOP_DEFAULT = {
    radio: true,
    progress: true,
    track: true,
    pictureField: true,
    calendar: true,
    period: true,
    textDoc: true,
    spreadsheet: true,
    formatted: true,
    html: true,
    pdf: true,
    chart: true,
    gantt: true,
    dendrogram: true,
    geo: true,
    schema: true,
    planner: true,
    table: true,
    decorationPicture: true
  };

export function usesTitleControl(node) {
    return !!(node && TITLE_GAP_TYPES[node.type]);
  }

export function titlePositionOf(node) {
    if (!node || node.type === "frame") return "none";
    if (node.titlePosition === "top" || node.titlePosition === "none" || node.titlePosition === "left" || node.titlePosition === "right" || node.titlePosition === "bottom") {
      return node.titlePosition;
    }
    if (node.type === "checkbox") return "right";
    return TITLE_TOP_DEFAULT[node.type] ? "top" : "left";
  }

export function usesOneCPaint(node) {
    return isButtonType(node) || !!(node && ONE_C_INSPECTOR[node.type]);
  }

export function titleControlVisible(node) {
    return usesTitleControl(node) && titlePositionOf(node) !== "none";
  }

export function defaultTitleGap(node) {
    if (!node) return 8;
    if (node.type === "radio") return 6;
    if (node.canvas === "stub") return 4;
    if (node.type === "progress" || node.type === "track" || node.type === "calendar") return 0;
    return 8;
  }

export function titleGapOf(node) {
    if (!node) return 8;
    if (typeof node.titleGap === "number" && isFinite(node.titleGap)) {
      return Math.max(0, Math.round(node.titleGap));
    }
    return defaultTitleGap(node);
  }

export function paintTitleGap(node) {
    var el = hostElement(node);
    if (!el || !usesTitleControl(node)) return;
    el.style.setProperty("--title-gap", titleGapOf(node) + "px");
  }

export function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

export function calendarHtml() {
    var names = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
    var head = names
      .map(function (name) {
        return "<span>" + name + "</span>";
      })
      .join("");
    var cells = "";
    for (var day = 1; day <= 35; day += 1) {
      cells += "<span>" + (day <= 30 ? String(day) : "") + "</span>";
    }
    return (
      '<div class="calendar" aria-hidden="true"><div class="calendar-head">' +
      head +
      '</div><div class="calendar-grid">' +
      cells +
      "</div></div>"
    );
  }

export function minNodeSize(node) {
    if (node && node.type === "frame") return { w: 200, h: 120 };
    if (node && usesCharWidth(node)) return { w: CHAR_PX, h: 16 };
    return { w: 16, h: 16 };
  }

export function hugsContent(node) {
    if (!node || node.type === "frame") return false;
    if (node.hugContent === true) return true;
    if (node.hugContent === false) return false;
    return !!(FLOW_TYPES[node.type] && typeof node.width !== "number" && typeof node.height !== "number");
  }

export function canHugContent(node) {
    if (!node || node.type === "frame") return false;
    if (node.type === "group") return true;
    return !!FLOW_TYPES[node.type];
  }

export function setHugContent(node, on) {
    if (!canHugContent(node)) return;
    if (on) {
      node.hugContent = true;
      delete node.width;
      delete node.height;
      return;
    }
    keepLaidOutSize(node);
    node.hugContent = false;
  }

export function nodeSize(node) {
    var hug = hugsContent(node);
    var width = !hug && typeof node.width === "number" ? node.width : null;
    var height = !hug && typeof node.height === "number" ? node.height : null;
    if (usesCharWidth(node) && typeof node.widthChars === "number" && width === null) {
      width = node.widthChars * CHAR_PX;
    }
    if (node.type !== "frame" && (width === null || height === null)) {
      var el = hostElement(node);
      if (el) {
        if (width === null) width = el.offsetWidth;
        if (height === null) height = el.offsetHeight;
      }
    }
    if (width === null) width = node.type === "frame" ? 360 : 260;
    if (height === null) height = node.type === "frame" ? 420 : 32;
    return { w: Math.round(width), h: Math.round(height) };
  }

export function keepLaidOutSize(node) {
    if (!node || node.type === "frame") return;
    var size = nodeSize(node);
    if (typeof node.width !== "number") node.width = size.w;
    if (typeof node.height !== "number") node.height = size.h;
    if (usesCharWidth(node) && typeof node.widthChars !== "number") {
      node.widthChars = Math.max(1, Math.round(size.w / CHAR_PX));
    }
  }

export function canvasPoint(clientX, clientY) {
    var host = document.getElementById("canvas").getBoundingClientRect();
    return { x: clientX - host.left, y: clientY - host.top };
  }

export function commandKey(event) {
    return event.ctrlKey || event.metaKey;
  }

export function paintColor(value) {
    if (!value) return "";
    var named = { "синий": "#1f4b99", "красный": "#c44747", "зелёный": "#2e7d32", "зеленый": "#2e7d32", "серый": "#5c6573", "чёрный": "#1a1d23", "черный": "#1a1d23" };
    var key = String(value).toLowerCase();
    if (named[key]) return named[key];
    if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) return value;
    return "";
  }

export function clientHides(node) {
    if (!node || !node.clientOnly || node.clientOnly === "both") return false;
    var frame = frameContaining(node.id);
    var mode = frame && frame.client === "mobile" ? "mobile" : "desktop";
    return node.clientOnly !== mode;
  }

export function worldPoint(clientX, clientY) {
    var rect = dom.stage.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / state.zoom + CANVAS_MIN,
      y: (clientY - rect.top) / state.zoom + CANVAS_MIN
    };
  }

export function colorWithAlpha(hex, transparency) {
    var h = String(hex || "").replace("#", "");
    if (!/^[0-9a-fA-F]{6}$/.test(h)) h = "1f4b99";
    var n = parseInt(h, 16);
    var alpha = (100 - Math.max(0, Math.min(100, transparency))) / 100;
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + alpha.toFixed(3) + ")";
  }

export function bandLayout(size, count, align) {
    var n = count;
    var gutter = n > 1 ? 8 : 0;
    var span = Math.round(size * 0.78);
    var band = Math.floor((span - gutter * (n - 1)) / n);
    if (band < 6) {
      gutter = n > 1 ? 4 : 0;
      band = Math.max(4, Math.floor((size - gutter * (n - 1)) / n));
    }
    var total = n * band + gutter * (n - 1);
    if (total > size) {
      band = Math.max(2, Math.floor((size - gutter * (n - 1)) / n));
      total = n * band + gutter * (n - 1);
    }
    var extra = Math.max(0, size - total);
    var start = 0;
    if (align === "right" || align === "bottom") start = extra;
    else if (align === "center") start = Math.round(extra / 2);
    var offsets = [];
    for (var i = 0; i < n; i += 1) offsets.push(start + i * (band + gutter));
    return { band: band, offsets: offsets };
  }

export function chevronSvg(up) {
    var d = up ? "M3.2 10.4 8 5.6l4.8 4.8" : "M3.2 5.6 8 10.4l4.8-4.8";
    return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
  }

export function setFloatFold(button, collapsed) {
    if (!button) return;
    var label = collapsed ? "Развернуть" : "Свернуть";
    button.title = label;
    button.setAttribute("aria-label", label);
    button.setAttribute("aria-expanded", collapsed ? "false" : "true");
    button.innerHTML = chevronSvg(!collapsed);
  }

export function parentLabel(node) {
    if (!node) return "";
    if (node.type === "frame") {
      var owner = pageOfFrame(node.id);
      return owner ? owner.page.title : "";
    }
    var parent = parentOfNode(node.id);
    return parent ? parent.name || parent.title || "" : "";
  }
