import { state } from "../state.js";
import { childrenAlignClass, clientHides, colorOrAuto, escapeHtml, fontOrStyle, groupCollapsed, groupingOf, hugsContent, isFlowChild, isLocked, paintColor, shownTitle, titleGapOf, titleHeightOf, titlePositionOf, usesOneCPaint, usesTitleControl } from "../util.js";
import { resizeHandlesHtml } from "./canvas.js";
import { renderControls } from "./controls.js";

export function titleHtml(node) {
    var empty = !String(node.title).trim();
    return (
      '<span class="js-title' +
      (empty ? " is-placeholder" : "") +
      '" data-title-for="' +
      node.id +
      '">' +
      escapeHtml(shownTitle(node)) +
      "</span>"
    );
  }

export function childrenHtml(node, emptyText) {
    if (groupCollapsed(node)) return "";
    var inner = node.children.length ? renderControls(node.children) : "";
    if (!String(inner).trim()) inner = '<p class="control-empty">' + emptyText + "</p>";
    var grouping = groupingOf(node);
    var cls = "control-children" + childrenAlignClass(node);
    if (grouping === "horizontal") cls += " control-children-row";
    if (grouping === "cell") cls += " is-cell";
    var gap = typeof node.childGap === "number" ? node.childGap : 8;
    return '<div class="' + cls + '" data-grouping="' + grouping + '" style="gap:' + gap + 'px">' + inner + "</div>";
  }

export function shell(node, className, body) {
    var selected = node.id === state.selectedId ? " is-selected" : "";
    var hug = hugsContent(node);
    var sized = !hug && (typeof node.width === "number" || typeof node.height === "number");
    var flags = "";
    if (node.suggested) flags += " is-suggested";
    if (node.condition) flags += " has-condition";
    if (node.visible === false) flags += " is-hidden";
    if (node.enabled === false) flags += " is-disabled";
    var titlePos = titlePositionOf(node);
    if (titlePos === "top") flags += " is-title-top";
    if (titlePos === "none") flags += " is-title-none";
    if (titlePos === "right") flags += " is-title-right";
    if (titlePos === "left") flags += " is-title-left";
    if (titlePos === "bottom") flags += " is-title-bottom";
    if (node.readOnly) flags += " is-readonly";
    if (node.itemsWidth === "equal") flags += " is-items-equal";
    if (node.fragmentRole) flags += " is-fragment-" + node.fragmentRole;
    if (node.link) flags += " has-link";
    if (clientHides(node)) flags += " is-client-off";
    if (isFlowChild(node)) flags += " is-flow";
    if (isLocked(node) && node.type !== "frame") flags += " is-locked";
    if (hug) flags += " is-hug";
    if (node.stretchH === "yes") flags += " is-fill-h";
    if (node.stretchV === "yes") flags += " is-fill-v";
    if (node.pagesDisplay === "left") flags += " is-pages-left";
    if (node.pagesDisplay === "right") flags += " is-pages-right";
    if (node.pagesDisplay === "bottom") flags += " is-pages-bottom";
    if (node.pagesDisplay === "none") flags += " is-pages-none";
    var style = "";
    var flow = isFlowChild(node);
    if (!flow && typeof node.x === "number" && typeof node.y === "number") {
      style = "left:" + node.x + "px;top:" + node.y + "px";
    }
    if (!hug && node.stretchH !== "yes" && typeof node.width === "number") style += (style ? ";" : "") + "width:" + node.width + "px";
    if (!hug && node.stretchV !== "yes" && typeof node.height === "number") style += (style ? ";" : "") + "height:" + node.height + "px";
    if (node.font) style += (style ? ";" : "") + "font-family:" + escapeHtml(node.font);
    if (paintColor(node.color)) style += (style ? ";" : "") + "color:" + paintColor(node.color);
    if (usesTitleControl(node)) style += (style ? ";" : "") + "--title-gap:" + titleGapOf(node) + "px";
    if (usesOneCPaint(node)) {
      var textColor = paintColor(colorOrAuto(node.textColor) === "auto" ? "" : node.textColor);
      var backColor = paintColor(colorOrAuto(node.backColor) === "auto" ? "" : node.backColor);
      var borderColor = paintColor(colorOrAuto(node.borderColor) === "auto" ? "" : node.borderColor);
      var titleColor = paintColor(colorOrAuto(node.titleColor) === "auto" ? "" : node.titleColor);
      var fontName = fontOrStyle(node.fontStyle);
      if (textColor) style += (style ? ";" : "") + "color:" + textColor;
      if (backColor) style += (style ? ";" : "") + "background:" + backColor;
      if (borderColor) style += (style ? ";" : "") + "border-color:" + borderColor;
      if (titleColor) style += (style ? ";" : "") + "--title-color:" + titleColor;
      if (fontName !== "style") style += (style ? ";" : "") + "font-family:" + escapeHtml(fontName);
      if (titleHeightOf(node) > 0) style += (style ? ";" : "") + "--title-height:" + titleHeightOf(node) + "em";
    }
    if (style) style = ' style="' + style + '"';
    var handles = node.id === state.selectedId && state.selectedIds.length === 1 ? resizeHandlesHtml() : "";
    return (
      '<div class="control ' +
      className +
      selected +
      flags +
      (sized ? " is-sized" : "") +
      '"' +
      style +
      ' data-canvas="' +
      node.canvas +
      '" data-id="' +
      node.id +
      '" tabindex="0">' +
      body +
      handles +
      "</div>"
    );
  }

export function paintTitles(node) {
    var text = shownTitle(node);
    var empty = !String(node.title).trim();
    document.querySelectorAll('[data-title-for="' + node.id + '"]').forEach(function (el) {
      if (el === document.activeElement) return;
      el.textContent = text;
      el.classList.toggle("is-placeholder", empty);
    });
  }
