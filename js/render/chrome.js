import { TYPES } from "../catalog.js";
import { renderMeasures } from "../chrome/rulers-guides.js";
import { dom } from "../dom.js";
import { alignSelection } from "../interact/group-align.js";
import { syncLaterButtons } from "../later/index.js";
import { currentPage, frameContaining, selectionList } from "../model/tree.js";
import { state } from "../state.js";
import { CANVAS_CAPTION, countElements, hostElement, isFlowChild, shownTitle } from "../util.js";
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
    if (dom.fileTabs) {
      dom.fileTabs.querySelectorAll(".page-tab").forEach(function (tab) {
        var on = state.screen === "editor" && tab.getAttribute("data-file") === state.currentFileId;
        tab.setAttribute("aria-selected", on ? "true" : "false");
      });
    }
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

export function showRefuse(text, x, y, legalNode) {
    var tip = document.getElementById("refuse-tip");
    if (tip && text) {
      tip.textContent = text;
      tip.hidden = false;
      var left = (typeof x === "number" ? x : 24) + 12;
      var top = (typeof y === "number" ? y : 24) + 16;
      var width = tip.offsetWidth || 200;
      if (left + width > window.innerWidth - 8) left = Math.max(8, window.innerWidth - width - 8);
      if (top + 40 > window.innerHeight - 8) top = Math.max(8, (typeof y === "number" ? y : 24) - 36);
      tip.style.left = left + "px";
      tip.style.top = top + "px";
      clearTimeout(state.refuseTimer);
      state.refuseTimer = setTimeout(function () {
        tip.hidden = true;
      }, 1800);
    }
    if (legalNode) {
      var el = hostElement(legalNode);
      if (el) {
        el.classList.add("is-slot-flash");
        setTimeout(function () {
          el.classList.remove("is-slot-flash");
        }, 700);
      }
    }
    if (text) {
      state.statusNote = text;
      renderStatus();
    }
  }

export function hideRefuse() {
    var tip = document.getElementById("refuse-tip");
    if (tip) tip.hidden = true;
  }

export function renderStatus() {
    var frames = currentPage().frames;
    var count = frames.reduce(function (sum, frame) {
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
      return;
    }
    if (state.canvasTool === "hand") {
      dom.statusCanvas.textContent = "Рука двигает полотно";
      return;
    }
    if (state.canvasTool === "zoom") {
      dom.statusCanvas.textContent = "Масштаб: клик приближает, Alt отдаляет, рамка вписывает";
      return;
    }
    if (!frames.length) {
      dom.statusCanvas.textContent = "На странице нет форм";
      return;
    }
    if (frames.length === 1) {
      var hint = count ? "" : " Клик по доку выберет вид, клик по форме поставит его";
      dom.statusCanvas.textContent = "На странице форма «" + (frames[0].name || "Форма") + "»" + hint;
      return;
    }
    dom.statusCanvas.textContent = "На странице форм: " + frames.length;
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

export function renderSelection() {
    renderProperties();
    renderFormTitle();
    renderAlignBar();
    renderStatus();
    syncArmed();
    syncDocName();
    updateFrameActions();
    markSelection();
    syncLaterButtons();
  }

export function render() {
    renderPageList();
    renderCanvas();
    if (!dom.layerTree.querySelector(".inline-edit")) renderLayers();
    renderSelection();
    var row = dom.layerTree.querySelector('.layer-item[data-id="' + state.selectedId + '"]');
    if (row && row.scrollIntoView && !dom.layerTree.querySelector(".inline-edit")) row.scrollIntoView({ block: "nearest" });
    if (state.altHeld) renderMeasures();
  }

export function renderAlignBar() {
    var bar = document.getElementById("align-bar");
    if (!bar) return;
    var nodes = selectionList();
    var flowKids = nodes.length >= 2 && nodes.every(isFlowChild);
    if (nodes.length < 2 || flowKids) {
      bar.hidden = true;
      bar.innerHTML = "";
      return;
    }
    var actions = [
      ["left", "По левому краю", "M4 4v16M8 8h10M8 12h7M8 16h10"],
      ["center", "По центру", "M12 4v16M7 8h10M8 12h8M7 16h10"],
      ["right", "По правому краю", "M20 4v16M6 8h10M9 12h7M6 16h10"],
      ["top", "По верху", "M4 4h16M8 8v10M12 8v7M16 8v10"],
      ["middle", "По середине", "M4 12h16M8 7v10M12 8v8M16 7v10"],
      ["bottom", "По низу", "M4 20h16M8 6v10M12 9v7M16 6v10"],
      ["dist-h", "Равные промежутки по горизонтали", "M4 6v12M20 6v12M8 10h2M14 10h2"],
      ["dist-v", "Равные промежутки по вертикали", "M6 4h12M6 20h12M10 8v2M10 14v2"]
    ];
    bar.hidden = false;
    bar.innerHTML = actions
      .map(function (item) {
        return (
          '<button type="button" data-align="' +
          item[0] +
          '" title="' +
          item[1] +
          '" aria-label="' +
          item[1] +
          '"><svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true"><path d="' +
          item[2] +
          '" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round"></path></svg></button>'
        );
      })
      .join("");
    bar.querySelectorAll("[data-align]").forEach(function (button) {
      button.addEventListener("click", function () {
        alignSelection(button.getAttribute("data-align"));
      });
    });
  }
