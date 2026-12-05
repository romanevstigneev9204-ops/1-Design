import { TYPES } from "../catalog.js";
import { renderMeasures } from "../chrome/rulers-guides.js";
import { dom } from "../dom.js";
import { alignSelection } from "../interact/group-align.js";
import { syncLaterButtons } from "../later/index.js";
import { currentPage, frameContaining, selectionList } from "../model/tree.js";
import { state } from "../state.js";
import { CANVAS_CAPTION, countElements, shownTitle } from "../util.js";
import { renderCanvas } from "./canvas.js";
import { renderLayers } from "./layers.js";
import { renderPageList } from "./pages.js";
import { renderProperties } from "./properties.js";

export function syncArmed() {
    var canvas = document.getElementById("canvas");
    if (!canvas) return;
    canvas.classList.toggle("is-armed", !!state.armedType);
    canvas.classList.toggle("is-hand", state.canvasTool === "hand" && !state.armedType);
    canvas.classList.toggle("is-cursor", state.canvasTool === "cursor" && !state.armedType);
    canvas.classList.toggle("is-zoom", state.canvasTool === "zoom" && !state.armedType);
    canvas.classList.toggle("is-zoom-out", state.canvasTool === "zoom" && !state.armedType && state.altHeld);
  }

export function markSelection() {
    dom.stage.querySelectorAll(".form-sheet, .control").forEach(function (el) {
      el.classList.toggle("is-selected", state.selectedIds.indexOf(el.getAttribute("data-id")) !== -1);
    });
    dom.layerTree.querySelectorAll(".layer-item").forEach(function (row) {
      if (state.selectedIds.indexOf(row.getAttribute("data-id")) !== -1) row.setAttribute("aria-current", "true");
      else row.removeAttribute("aria-current");
    });
    dom.pageList.querySelectorAll(".page-item").forEach(function (button) {
      if (button.getAttribute("data-page") === state.currentPageId) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  }

export function syncDocName() {
    if (!dom.docName) return;
    var frame = frameContaining(state.selectedId);
    if (!frame) {
      dom.docName.removeAttribute("data-title-for");
      dom.docName.textContent = currentPage().title;
      dom.docName.classList.remove("is-placeholder");
      return;
    }
    dom.docName.setAttribute("data-title-for", frame.id);
    dom.docName.textContent = shownTitle(frame);
    dom.docName.classList.toggle("is-placeholder", !String(frame.title).trim());
  }

export function renderStatus() {
    var count = currentPage().frames.reduce(function (sum, frame) {
      return sum + countElements(frame.children);
    }, 0);
    dom.statusCount.textContent = "Элементы: " + count;
    if (state.statusNote) {
      dom.statusCanvas.textContent = state.statusNote;
      state.statusNote = "";
      return;
    }
    if (state.previewOn) {
      dom.statusCanvas.textContent = "Просмотр формы. Кнопка без связи действие не выполняет";
      return;
    }
    if (state.laterTool === "comment") {
      dom.statusCanvas.textContent = "Клик ставит замечание на форму или элемент";
      return;
    }
    if (state.laterTool === "link") {
      dom.statusCanvas.textContent = state.linkFromId ? "Укажите форму или страницу для перехода" : "Выберите кнопку, затем форму или страницу";
      return;
    }
    if (state.armedType && TYPES[state.armedType]) {
      dom.statusCanvas.textContent = "Клик поставит «" + TYPES[state.armedType].label + "», протягивание задаст размер";
    }     else if (state.canvasTool === "hand") dom.statusCanvas.textContent = "Рука двигает полотно";
    else if (state.canvasTool === "zoom") dom.statusCanvas.textContent = "Масштаб: клик приближает, Alt отдаляет, рамка вписывает";
    else if (!currentPage().frames.length) dom.statusCanvas.textContent = "На странице нет форм";
    else dom.statusCanvas.textContent = count ? "На холсте есть элементы" : "Холст пуст";
  }

export function updateFrameActions() {
    var button = document.getElementById("delete-frame");
    if (button) button.disabled = !frameContaining(state.selectedId);
  }

export function renderFormTitle() {
    var title = document.getElementById("form-title");
    if (!title) return;
    title.textContent = CANVAS_CAPTION;
  }

export function render() {
    renderPageList();
    renderCanvas();
    renderLayers();
    renderProperties();
    renderFormTitle();
    renderAlignBar();
    renderStatus();
    syncArmed();
    syncDocName();
    updateFrameActions();
    markSelection();
    syncLaterButtons();
    var row = dom.layerTree.querySelector('.layer-item[data-id="' + state.selectedId + '"]');
    if (row && row.scrollIntoView) row.scrollIntoView({ block: "nearest" });
    if (state.altHeld) renderMeasures();
  }

export function renderAlignBar() {
    var bar = document.getElementById("align-bar");
    if (!bar) return;
    var nodes = selectionList();
    if (nodes.length < 2) {
      bar.hidden = true;
      bar.innerHTML = "";
      return;
    }
    var actions = [
      ["left", "По левому краю"],
      ["center", "По центру"],
      ["right", "По правому краю"],
      ["top", "По верху"],
      ["middle", "По середине"],
      ["bottom", "По низу"],
      ["dist-h", "Равные промежутки по горизонтали"],
      ["dist-v", "Равные промежутки по вертикали"]
    ];
    bar.hidden = false;
    bar.innerHTML = actions
      .map(function (item) {
        return '<button type="button" data-align="' + item[0] + '" title="' + item[1] + '">' + item[1] + "</button>";
      })
      .join("");
    bar.querySelectorAll("[data-align]").forEach(function (button) {
      button.addEventListener("click", function () {
        alignSelection(button.getAttribute("data-align"));
      });
    });
  }
