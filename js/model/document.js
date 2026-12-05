import { BUTTON_TYPES, CONTAINERS, FLOW_TYPES, ONE_C_INSPECTOR, TYPES } from "../catalog.js";
import { dom } from "../dom.js";
import { render } from "../render/chrome.js";
import { state } from "../state.js";
import { CANVAS_CAPTION, CHAR_PX, defaultGrouping, FORM_LINE_PX, formInnerWidth, identValid, MULTI_MIN_H } from "../util.js";
import { remember } from "./history.js";
import { adoptReason } from "./parent.js";
import { defaultGridOverlays } from "./persist.js";
import { currentPage, findNode, focusSelection, frameContaining, pageOfFrame, parentOfNode } from "./tree.js";

export function nextFrameOrigin(page) {
    var gap = 28;
    var x = 0;
    for (var i = 0; i < page.frames.length; i += 1) {
      var frame = page.frames[i];
      x = Math.max(x, frame.x + frame.width + gap);
    }
    return { x: x, y: 0 };
  }

export function createFrame(page) {
    state.frameCount += 1;
    var origin = nextFrameOrigin(page);
    return {
      id: "frame-" + state.frameCount,
      type: "frame",
      name: "Форма" + state.frameCount,
      title: CANVAS_CAPTION,
      view: "Управляемая форма",
      x: origin.x,
      y: origin.y,
      width: 360,
      height: 420,
      children: [],
      guides: [],
      guideStyle: { color: "#1f4b99", thickness: 1 },
      gridOverlays: defaultGridOverlays(),
      layout: { kind: "columns", count: 3, gap: 16 },
      client: "desktop"
    };
  }

export function createPage() {
    state.pageCount += 1;
    var page = {
      id: "board-" + state.pageCount,
      title: "Страница " + state.pageCount,
      frames: [],
      sections: [],
      comments: []
    };
    page.frames.push(createFrame(page));
    return page;
  }

export function nameTaken(node, name) {
    var frame = node && node.type === "frame" ? node : frameContaining(node && node.id);
    if (!frame) return false;
    var found = false;
    function walk(item) {
      if (!item) return;
      if (item.id !== node.id && item.name === name) found = true;
      (item.children || []).forEach(walk);
    }
    walk(frame);
    return found;
  }

export function applyElementName(node, value) {
    var name = String(value || "").trim();
    if (!identValid(name)) return "Имя: буква или «_», далее буквы, цифры и «_»";
    if (nameTaken(node, name)) return "Имя «" + name + "» уже есть на форме";
    node.name = name;
    return null;
  }

export function addFrame() {
    remember();
    var page = currentPage();
    var frame = createFrame(page);
    page.frames.push(frame);
    focusSelection(frame.id);
    render();
    var sheet = dom.stage.querySelector('.form-sheet[data-id="' + frame.id + '"]');
    if (sheet && sheet.scrollIntoView) sheet.scrollIntoView({ inline: "nearest", block: "nearest" });
  }

export function removeNode(id) {
    var node = findNode(id);
    if (!node || node.frames) return null;
    if (node.type === "frame") {
      var located = pageOfFrame(id);
      if (!located) return null;
      located.page.frames.splice(located.index, 1);
      return node;
    }
    var parent = parentOfNode(id);
    if (!parent || !parent.children) return null;
    var index = -1;
    for (var i = 0; i < parent.children.length; i += 1) {
      if (parent.children[i].id === id) index = i;
    }
    if (index < 0) return null;
    parent.children.splice(index, 1);
    return node;
  }

export function insertAfter(source, copy) {
    if (source.type === "frame") {
      var located = pageOfFrame(source.id);
      if (!located) return;
      located.page.frames.splice(located.index + 1, 0, copy);
      return;
    }
    var parent = parentOfNode(source.id);
    if (!parent) return;
    var index = -1;
    for (var i = 0; i < parent.children.length; i += 1) {
      if (parent.children[i].id === source.id) index = i;
    }
    if (index < 0) parent.children.push(copy);
    else parent.children.splice(index + 1, 0, copy);
  }

export function freshIdentity(node) {
    if (node.type === "frame") {
      state.frameCount += 1;
      node.id = "frame-" + state.frameCount;
      node.name = "Форма" + state.frameCount;
    } else if (TYPES[node.type]) {
      state.nameCount[node.type] = (state.nameCount[node.type] || 0) + 1;
      node.id = "el-" + state.nextSerial;
      state.nextSerial += 1;
      var spec = TYPES[node.type];
      var number = state.nameCount[node.type];
      node.name = spec.view + number;
      node.title = number === 1 ? spec.label : spec.label + " " + number;
    } else {
      node.id = "el-" + state.nextSerial;
      state.nextSerial += 1;
    }
    (node.children || []).forEach(freshIdentity);
  }

export function cloneNode(node) {
    var copy = JSON.parse(JSON.stringify(node));
    freshIdentity(copy);
    return copy;
  }

export function addElement(type, parent, x, y, width, height, index, options) {
    var spec = TYPES[type];
    if (!spec || !parent) return false;
    var silent = options && options.silent;
    if (type === "page" && parent.type !== "pages") {
      if (parent.type !== "frame" && parent.type !== "group") {
        state.statusNote = adoptReason(type, parent) || "Страница встаёт только внутрь группы «Страницы»";
        return false;
      }
      if (!silent) remember();
      var wrap = { silent: true };
      var pagesParent = null;
      (parent.children || []).forEach(function (child) {
        if (child.type === "pages") pagesParent = child;
      });
      if (!pagesParent) {
        if (!addElement("pages", parent, x, y, undefined, undefined, index, wrap)) return false;
        (parent.children || []).forEach(function (child) {
          if (child.type === "pages") pagesParent = child;
        });
      }
      if (!pagesParent) return false;
      return addElement("page", pagesParent, x, y, width, height, undefined, wrap);
    }
    var reason = adoptReason(type, parent);
    if (reason) {
      state.statusNote = reason;
      return false;
    }
    if (!silent) remember();
    state.nameCount[type] = (state.nameCount[type] || 0) + 1;
    var number = state.nameCount[type];
    var element = {
      id: "el-" + state.nextSerial,
      type: type,
      canvas: spec.canvas,
      name: spec.view + number,
      title: number === 1 ? spec.label : spec.label + " " + number,
      view: spec.view,
      x: x,
      y: y,
      children: []
    };
    if (typeof width === "number") element.width = width;
    if (typeof height === "number") element.height = height;
    if (type === "input" && typeof width === "number") element.widthChars = Math.max(1, Math.round(width / CHAR_PX));
    if (type === "input" && typeof height === "number" && height >= MULTI_MIN_H) {
      element.multiline = true;
      element.height = Math.max(MULTI_MIN_H, height);
    }
    if (parent.type === "frame" && typeof width === "number") {
      var inner = formInnerWidth(parent);
      if (width > inner) parent.width = Math.round(width + 24);
    }
    if (FLOW_TYPES[type] || CONTAINERS[type]) {
      element.grouping = defaultGrouping(type);
      element.childGap = 8;
      element.stretchH = "auto";
      element.stretchV = "auto";
    }
    if (FLOW_TYPES[type]) {
      element.hugContent = typeof width !== "number" && typeof height !== "number";
    }
    if (type === "group") {
      element.display = "weak";
      element.behavior = "collapsible";
      element.showTitle = true;
      element.collapsedTitle = "show";
      element.itemsWidth = "auto";
    }
    if (type === "checkbox") {
      element.checkKind = "auto";
      element.titlePosition = "right";
      element.tooltipDisplay = "auto";
      element.stretchH = "auto";
    }
    if (type === "radio") {
      element.radioKind = "tumbler";
      element.titlePosition = "top";
      element.choiceList = "";
      element.tooltipDisplay = "auto";
    }
    if (type === "input") element.multiline = false;
    if (type === "table") {
      element.tableDisplay = "list";
      element.showHeader = true;
      element.showFooter = false;
      element.gridH = true;
      element.gridV = true;
      element.titlePosition = "top";
      element.stretchH = "auto";
      element.hugContent = false;
    }
    if (type === "pages") element.pagesDisplay = "top";
    if (type === "calendar") {
      element.calendarDisplay = "auto";
      element.stretchH = "auto";
      element.stretchV = "auto";
    }
    if (type === "page") {
      element.picture = "";
      element.itemsWidth = "auto";
    }
    if (ONE_C_INSPECTOR[type]) {
      element.backColor = "auto";
      element.textColor = "auto";
      element.titleColor = "auto";
      element.fontStyle = "style";
      var defaultH = type === "table" ? 5 : 0;
      if (typeof width === "number") {
        element.formWidth = Math.max(0, Math.round(width / CHAR_PX));
      } else {
        element.formWidth = 0;
        delete element.width;
      }
      if (typeof height === "number") {
        element.formHeight = Math.max(0, Math.round(height / FORM_LINE_PX));
        if (element.formHeight === 0) delete element.height;
      } else {
        element.formHeight = defaultH;
        if (defaultH > 0) element.height = defaultH * FORM_LINE_PX;
        else delete element.height;
      }
    }
    if (BUTTON_TYPES[type]) {
      if (type === "button") element.title = number === 1 ? "Записать" : "Записать " + number;
      element.buttonDisplay = "text";
      element.picture = "";
      element.tooltipDisplay = "auto";
      element.defaultButton = true;
      element.marked = false;
      element.backColor = "auto";
      element.textColor = "auto";
      element.borderColor = "auto";
      element.fontStyle = "style";
      element.titleHeight = 0;
      if (typeof width === "number") {
        element.formWidth = Math.max(0, Math.round(width / CHAR_PX));
      } else {
        element.formWidth = 16;
        element.width = 16 * CHAR_PX;
      }
      if (typeof height === "number") {
        element.formHeight = Math.max(0, Math.round(height / FORM_LINE_PX));
        if (element.formHeight === 0) delete element.height;
      } else {
        element.formHeight = 0;
        delete element.height;
      }
      var host = parent.type === "frame" ? parent : frameContaining(parent.id);
      if (host) {
        function clearDefault(list) {
          (list || []).forEach(function (item) {
            if (BUTTON_TYPES[item.type]) item.defaultButton = false;
            if (item.children) clearDefault(item.children);
          });
        }
        clearDefault(host.children);
      }
    }
    state.nextSerial += 1;
    if (!parent.children) parent.children = [];
    if (typeof index === "number" && index >= 0 && index <= parent.children.length) parent.children.splice(index, 0, element);
    else parent.children.push(element);
    focusSelection(element.id);
    render();
    return true;
  }
