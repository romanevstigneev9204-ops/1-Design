import { toggleLayout } from "../chrome/grid.js";
import { deleteSelectedGuide, renderMeasures, toggleRulers } from "../chrome/rulers-guides.js";
import { dom } from "../dom.js";
import { exitPreview, syncLaterButtons } from "../later/index.js";
import { redo, remember, undo } from "../model/history.js";
import { moveSelectionOrder } from "../model/parent.js";
import { findNode, select, selectAll, selectRelative, selectionList } from "../model/tree.js";
import { render, renderStatus, syncArmed } from "../render/chrome.js";
import { closeDockMenu, renderPalette } from "../render/palette.js";
import { state } from "../state.js";
import { commandKey, isTyping } from "../util.js";
import { fitPageView, fitSelectionView, setZoomAt } from "./camera.js";
import { copySelection, deleteSelectedObject, duplicateSelection, nudgeSelection, pasteSelection, replaceFromClipboard } from "./clipboard.js";
import { closeEditorMenu, startInlineEdit } from "./context-menu.js";
import { groupSelection, suggestGroups, ungroupSelection } from "./group-align.js";
import { cancelPlaceDrag } from "./place.js";
import { disarmTool, selectCanvasTool } from "./tools.js";

export function bindKeyboard() {
document.addEventListener("keydown", function (event) {
    if (state.screen === "home") {
      if (event.code === "Space" && !isTyping(event)) event.preventDefault();
      return;
    }
    if (event.code === "Space") {
      if (isTyping(event)) return;
      event.preventDefault();
      if (event.repeat || state.spaceHold) return;
      if (state.canvasTool !== "cursor" || state.armedType || state.laterTool || state.previewOn) return;
      state.spaceHold = "cursor";
      state.canvasTool = "hand";
      syncArmed();
      renderPalette();
      renderStatus();
      return;
    }
    if (event.code === "AltLeft") {
      state.altHeld = true;
      if (!isTyping(event)) event.preventDefault();
      syncArmed();
      renderMeasures();
      return;
    }
    if (event.key === "Escape") {
      var onCanvasTitle = event.target && event.target.closest && event.target.closest(".js-title");
      if (isTyping(event) && onCanvasTitle) {
        event.target.blur();
        return;
      }
      if (isTyping(event)) event.target.blur();
      if (state.placeDrag) {
        cancelPlaceDrag();
        disarmTool();
        return;
      }
      if (dom.editorMenu && !dom.editorMenu.hidden) {
        closeEditorMenu();
        return;
      }
      if (state.openDockGroup) {
        closeDockMenu();
        return;
      }
      if (state.previewOn) {
        exitPreview();
        return;
      }
      if (state.laterTool) {
        state.laterTool = null;
        state.linkFromId = null;
        syncLaterButtons();
        renderStatus();
        return;
      }
      if (state.armedType) {
        disarmTool();
        return;
      }
      if (state.canvasTool === "cursor" && state.selectedId) select(null);
      return;
    }
    if (isTyping(event)) return;
    if (commandKey(event) && event.code === "KeyZ" && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      undo();
      return;
    }
    if (commandKey(event) && !event.altKey && ((event.code === "KeyZ" && event.shiftKey) || event.code === "KeyY")) {
      event.preventDefault();
      redo();
      return;
    }
    if (commandKey(event) && event.code === "KeyD" && !event.shiftKey) {
      event.preventDefault();
      duplicateSelection();
      return;
    }
    if (commandKey(event) && event.code === "KeyC" && !event.shiftKey) {
      event.preventDefault();
      copySelection(false);
      return;
    }
    if (commandKey(event) && event.code === "KeyX" && !event.shiftKey) {
      event.preventDefault();
      copySelection(true);
      return;
    }
    if (commandKey(event) && event.code === "KeyV" && event.shiftKey) {
      event.preventDefault();
      pasteSelection("over");
      return;
    }
    if (commandKey(event) && event.code === "KeyV") {
      event.preventDefault();
      pasteSelection("new");
      return;
    }
    if (commandKey(event) && event.code === "KeyR" && event.shiftKey) {
      event.preventDefault();
      replaceFromClipboard();
      return;
    }
    if (commandKey(event) && event.altKey && event.shiftKey && event.code === "KeyA") {
      event.preventDefault();
      suggestGroups();
      return;
    }
    if (commandKey(event) && event.code === "KeyG" && event.shiftKey) {
      event.preventDefault();
      ungroupSelection();
      return;
    }
    if (commandKey(event) && event.code === "KeyG") {
      event.preventDefault();
      groupSelection();
      return;
    }
    if (commandKey(event) && event.code === "KeyH" && event.shiftKey) {
      event.preventDefault();
      var hideNodes = selectionList();
      if (hideNodes.length) {
        remember();
        hideNodes.forEach(function (node) {
          node.visible = node.visible === false;
        });
        render();
      }
      return;
    }
    if (commandKey(event) && event.code === "KeyR" && !event.shiftKey) {
      event.preventDefault();
      var renameNode = state.selectedId ? findNode(state.selectedId) : null;
      var row = renameNode ? dom.layerTree.querySelector('.layer-item[data-id="' + renameNode.id + '"] .layer-title') : null;
      if (renameNode && row) startInlineEdit(renameNode, "name", row);
      return;
    }
    if (!commandKey(event) && !event.altKey && event.shiftKey && event.code === "Digit1") {
      event.preventDefault();
      fitPageView();
      return;
    }
    if (!commandKey(event) && !event.altKey && event.shiftKey && event.code === "Digit2") {
      event.preventDefault();
      fitSelectionView();
      return;
    }
    if (commandKey(event) && event.code === "Digit0") {
      event.preventDefault();
      var midX = dom.viewport.clientWidth / 2;
      var midY = dom.viewport.clientHeight / 2;
      setZoomAt(1, dom.viewport.getBoundingClientRect().left + midX, dom.viewport.getBoundingClientRect().top + midY);
      return;
    }
    if (!commandKey(event) && !event.altKey && !event.shiftKey && event.code === "KeyV") {
      event.preventDefault();
      selectCanvasTool("cursor");
      return;
    }
    if (!commandKey(event) && !event.altKey && !event.shiftKey && event.code === "KeyH") {
      event.preventDefault();
      selectCanvasTool("hand");
      return;
    }
    if (!commandKey(event) && !event.altKey && !event.shiftKey && event.code === "KeyZ") {
      event.preventDefault();
      selectCanvasTool("zoom");
      return;
    }
    if (!commandKey(event) && !event.altKey && event.shiftKey && event.code === "KeyR") {
      event.preventDefault();
      toggleRulers();
      return;
    }
    if (!commandKey(event) && !event.altKey && event.shiftKey && event.code === "KeyG") {
      event.preventDefault();
      toggleLayout();
      return;
    }
    if (commandKey(event) && event.code === "KeyA" && !event.shiftKey) {
      event.preventDefault();
      selectAll();
      return;
    }
    if (event.key === "Tab") {
      event.preventDefault();
      selectRelative(event.shiftKey ? -1 : 1);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      selectRelative(event.shiftKey ? "parent" : "child");
      return;
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowRight" || event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      nudgeSelection(event);
      return;
    }
    if (event.code === "BracketLeft" || event.code === "BracketRight") {
      event.preventDefault();
      var later = event.code === "BracketRight";
      if (commandKey(event)) moveSelectionOrder(later ? "end" : "start");
      else moveSelectionOrder(later ? 1 : -1);
      return;
    }
    if (event.key !== "Delete" && event.key !== "Backspace") return;
    if (state.selectedGuide) {
      event.preventDefault();
      deleteSelectedGuide();
      return;
    }
    event.preventDefault();
    deleteSelectedObject();
  });
}
