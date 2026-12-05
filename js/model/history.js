import { render } from "../render/chrome.js";
import { state } from "../state.js";
import { dropSections, scheduleSave, settleCanvasChrome, settleFormTitles } from "./persist.js";

export function captureState() {
    return JSON.parse(
      JSON.stringify({
        pages: state.pages,
        selectedIds: state.selectedIds,
        selectedId: state.selectedId,
        currentPageId: state.currentPageId,
        nextSerial: state.nextSerial,
        nameCount: state.nameCount,
        frameCount: state.frameCount,
        pageCount: state.pageCount,
        fragments: state.fragments
      })
    );
  }

export function restoreState(snapshot) {
    state.historyMute = true;
    state.pages = snapshot.pages;
    state.selectedIds = snapshot.selectedIds.slice();
    state.selectedId = snapshot.selectedId;
    state.currentPageId = snapshot.currentPageId;
    state.nextSerial = snapshot.nextSerial;
    state.nameCount = snapshot.nameCount;
    state.frameCount = snapshot.frameCount;
    state.pageCount = snapshot.pageCount;
    state.fragments = snapshot.fragments || [];
    dropSections(state.pages);
    settleFormTitles(state.pages);
    settleCanvasChrome(state.pages);
    state.historyMute = false;
    render();
    updateHistoryButtons();
    scheduleSave();
  }

export function remember() {
    if (state.historyMute) return;
    state.historyPast.push(captureState());
    if (state.historyPast.length > 100) state.historyPast.shift();
    state.historyFuture = [];
    updateHistoryButtons();
    scheduleSave();
  }

export function undo() {
    if (!state.historyPast.length) return;
    state.historyFuture.push(captureState());
    state.statusNote = "Отменено";
    restoreState(state.historyPast.pop());
    updateHistoryButtons();
  }

export function redo() {
    if (!state.historyFuture.length) return;
    state.historyPast.push(captureState());
    state.statusNote = "Повторено";
    restoreState(state.historyFuture.pop());
    updateHistoryButtons();
  }

export function updateHistoryButtons() {
    var undoButton = document.getElementById("undo");
    var redoButton = document.getElementById("redo");
    if (undoButton) undoButton.disabled = !state.historyPast.length;
    if (redoButton) redoButton.disabled = !state.historyFuture.length;
  }

export function bindHistory() {
document.getElementById("undo").addEventListener("click", undo);
document.getElementById("redo").addEventListener("click", redo);
updateHistoryButtons();
}
