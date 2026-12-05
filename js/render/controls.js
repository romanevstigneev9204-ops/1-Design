import { containsId } from "../model/tree.js";
import { state } from "../state.js";
import { calendarHtml, escapeHtml, groupClass, groupHeadHtml, svg } from "../util.js";
import { childrenHtml, shell, titleHtml } from "./html.js";

export function renderPages(node) {
    var pageNodes = node.children.filter(function (child) {
      return child.canvas === "page";
    });
    var others = node.children.filter(function (child) {
      return child.canvas !== "page";
    });
    var active = pageNodes[0] || null;
    pageNodes.forEach(function (page) {
      if (containsId(page, state.selectedId)) active = page;
    });
    var tabs;
    if (pageNodes.length) {
      tabs = pageNodes
        .map(function (page) {
          var on = active && page.id === active.id ? " is-on" : "";
          return '<button type="button" class="tab' + on + '" data-id="' + page.id + '">' + titleHtml(page) + "</button>";
        })
        .join("");
    } else {
      tabs = '<span class="tab is-on">' + titleHtml(node) + "</span>";
    }
    var body = "";
    if (active) {
      var pageInner = renderControls(active.children);
      body = String(pageInner).trim() ? pageInner : '<p class="control-empty">Страница пуста</p>';
    }
    var rest = renderControls(others);
    if (String(rest).trim()) body += rest;
    if (!String(body).trim()) body = '<p class="control-empty">Нет страниц</p>';
    var tabsHtml = node.pagesDisplay === "none" ? "" : '<div class="tabs">' + tabs + "</div>";
    return shell(node, "control-pages", tabsHtml + '<div class="page-body">' + body + "</div>");
  }

export function renderControl(node) {
    if (node.canvas === "context") return "";
    var kind = node.canvas;
    if (kind === "field") {
      return shell(
        node,
        "control-field",
        '<div class="field-row">' +
          titleHtml(node) +
          '<span class="fake-input' +
          (node.multiline ? " is-multi" : "") +
          '" aria-hidden="true"></span></div>'
      );
    }
    if (kind === "labelField") {
      return shell(
        node,
        "control-field",
        '<div class="field-row">' + titleHtml(node) + '<span class="value-text">Значение</span></div>'
      );
    }
    if (kind === "label") return shell(node, "control-text", titleHtml(node));
    if (kind === "checkbox") {
      var mark = "check-box";
      if (node.checkKind === "switch") mark = "check-switch";
      if (node.checkKind === "tumbler") mark = "check-tumbler";
      return shell(node, "control-check", '<span class="' + mark + '" aria-hidden="true"></span>' + titleHtml(node));
    }
    if (kind === "radio") {
      var choices = String(node.choiceList || "")
        .split(";")
        .map(function (item) { return item.trim(); })
        .filter(Boolean);
      if (choices.length < 2) choices = ["Вариант 1", "Вариант 2"];
      var radioBody =
        node.radioKind === "tumbler"
          ? '<div class="tumbler-bar">' +
            choices
              .map(function (label, index) {
                return "<span" + (index === 0 ? ' class="is-on"' : "") + ">" + escapeHtml(label) + "</span>";
              })
              .join("") +
            "</div>"
          : '<div class="radio-list">' +
            choices
              .map(function (label, index) {
                return (
                  '<div class="radio-option"><span class="radio-dot' +
                  (index === 0 ? " is-on" : "") +
                  '" aria-hidden="true"></span><span>' +
                  escapeHtml(label) +
                  "</span></div>"
                );
              })
              .join("") +
            "</div>";
      return shell(node, "control-radio", titleHtml(node) + radioBody);
    }
    if (kind === "progress") {
      return shell(node, "control-progress", titleHtml(node) + '<div class="progress" aria-hidden="true"><span class="progress-fill"></span></div>');
    }
    if (kind === "track") {
      return shell(node, "control-track", titleHtml(node) + '<div class="track" aria-hidden="true"><span class="track-knob"></span></div>');
    }
    if (kind === "pictureField") {
      return shell(node, "control-picture", '<div class="picture-frame">картинка</div>' + titleHtml(node));
    }
    if (kind === "calendar") return shell(node, "control-calendar", titleHtml(node) + calendarHtml());
    if (kind === "stub") {
      return shell(node, "control-stub", titleHtml(node) + '<span class="stub-view">' + escapeHtml(node.view) + "</span>");
    }
    if (kind === "button") return shell(node, "control-button" + buttonFlags(node), buttonFaceHtml(node));
    if (kind === "commandButton") return shell(node, "control-command-button" + buttonFlags(node), buttonFaceHtml(node));
    if (kind === "hyperlink" || kind === "commandHyperlink") return shell(node, "control-link" + buttonFlags(node), buttonFaceHtml(node));
    if (kind === "table") {
      var tableLabel = node.tableDisplay === "tree" ? "Дерево" : node.tableDisplay === "hierarchical" ? "Иерархический список" : "Список";
      var gridClass = "fake-table";
      if (node.gridH !== false) gridClass += " is-grid-h";
      if (node.gridV !== false) gridClass += " is-grid-v";
      var head = node.showHeader === false ? "" : '<div class="table-head">' + tableLabel + "</div>";
      var body =
        node.tableDisplay === "tree"
          ? '<div class="table-tree">· Строка</div><div class="table-tree is-nested">· Вложенная</div>'
          : "<div></div><div></div>";
      var foot = node.showFooter ? '<div class="table-foot">Подвал</div>' : "";
      return shell(node, "control-table", titleHtml(node) + '<div class="' + gridClass + '">' + head + body + foot + "</div>" + (node.children.length ? childrenHtml(node, "") : ""));
    }
    if (kind === "group") return shell(node, groupClass(node), groupHeadHtml(node) + childrenHtml(node, "В группе нет элементов"));
    if (kind === "commands") return shell(node, "control-commands", titleHtml(node) + childrenHtml(node, "Панель пуста"));
    if (kind === "pages") return renderPages(node);
    if (kind === "page") {
      var tabPic = node.picture
        ? '<svg class="button-picture" viewBox="0 0 16 16" aria-hidden="true"><rect x="1.75" y="2.5" width="12.5" height="11" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.2"></rect></svg>'
        : "";
      return shell(node, "control-page", '<div class="tab is-on">' + tabPic + titleHtml(node) + "</div>" + childrenHtml(node, "Страница пуста"));
    }
    if (kind === "buttonGroup") return shell(node, "control-button-group", titleHtml(node) + childrenHtml(node, "Нет кнопок"));
    if (kind === "columnGroup") return shell(node, "control-columns", titleHtml(node) + childrenHtml(node, "Нет колонок"));
    if (kind === "popup") {
      return shell(
        node,
        "control-popup",
        titleHtml(node) + '<svg class="chevron icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4.5 10 8 6 11.5"></path></svg>'
      );
    }
    if (kind === "decorationPicture") {
      return shell(node, "control-picture", '<div class="picture-frame">декорация</div>' + titleHtml(node));
    }
    if (kind === "search") {
      return shell(
        node,
        "control-search",
        '<span class="fake-input search-input">' +
          svg('<circle cx="7" cy="7" r="3.2"></circle><path d="M9.4 9.4 13 13"></path>').replace('class="icon"', 'class="icon search-glyph"') +
          titleHtml(node) +
          "</span>"
      );
    }
    if (kind === "searchControl") {
      return shell(
        node,
        "control-search-button",
        svg('<circle cx="7" cy="7" r="3.2"></circle><path d="M9.4 9.4 13 13"></path>').replace('class="icon"', 'class="icon search-glyph"') +
          titleHtml(node)
      );
    }
    if (kind === "viewStatus") return shell(node, "control-status", titleHtml(node));
    return shell(node, "control-stub", titleHtml(node) + '<span class="stub-view">' + escapeHtml(node.view) + "</span>");
  }

export function renderControls(nodes) {
    return nodes.map(renderControl).join("");
  }

function buttonFlags(node) {
    var flags = "";
    if (node.defaultButton) flags += " is-default";
    if (node.marked) flags += " is-marked";
    var mode = node.buttonDisplay || "text";
    if (mode === "picture") flags += " is-picture-only";
    return flags;
  }

function buttonFaceHtml(node) {
    var mode = node.buttonDisplay || "text";
    var picture = String(node.picture || "").trim();
    var showPic = mode === "picture" || mode === "pictureAndText" || (mode === "auto" && picture);
    var showText = mode !== "picture";
    var html = "";
    if (showPic) {
      html +=
        '<svg class="button-picture" viewBox="0 0 16 16" aria-hidden="true">' +
        '<rect x="1.75" y="2.5" width="12.5" height="11" rx="1.5" fill="none" stroke="currentColor" stroke-width="1.2"></rect>' +
        '<circle cx="5.4" cy="6.15" r="1.05" fill="currentColor"></circle>' +
        '<path d="M2.4 11.6 5.9 8.5l2.15 1.7 1.9-1.45 3.55 2.85" fill="none" stroke="currentColor" stroke-width="1.2"></path>' +
        "</svg>";
    }
    if (showText) html += titleHtml(node);
    return html || titleHtml(node);
  }
