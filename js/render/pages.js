import { dom } from "../dom.js";
import { frameCamera } from "../interact/camera.js";
import { createPage } from "../model/document.js";
import { remember } from "../model/history.js";
import { focusSelection, pageById, select } from "../model/tree.js";
import { state } from "../state.js";
import { escapeHtml } from "../util.js";
import { render, renderStatus } from "./chrome.js";

export function showPage(pageId) {
    var page = null;
    for (var i = 0; i < state.pages.length; i += 1) {
      if (state.pages[i].id === pageId) page = state.pages[i];
    }
    if (!page) return;
    state.currentPageId = page.id;
    var allowed = [];
    page.frames.forEach(function (frame) {
      function walk(item) {
        allowed.push(item.id);
        (item.children || []).forEach(walk);
      }
      walk(frame);
    });
    var kept = state.selectedIds.filter(function (id) {
      return allowed.indexOf(id) !== -1;
    });
    if (!kept.length) focusSelection(page.frames.length ? page.frames[0].id : null);
    else {
      state.selectedIds = kept;
      if (kept.indexOf(state.selectedId) < 0) state.selectedId = kept[kept.length - 1];
    }
    frameCamera();
    render();
  }

export function askConfirm(message, onYes) {
    var dialog = document.getElementById("confirm-dialog");
    var text = document.getElementById("confirm-text");
    var yes = document.getElementById("confirm-yes");
    var no = document.getElementById("confirm-no");
    if (!dialog || !text || !yes || !no) {
      if (window.confirm(message)) onYes();
      return;
    }
    text.textContent = message;
    dialog.hidden = false;
    function close() {
      dialog.hidden = true;
      yes.removeEventListener("click", accept);
      no.removeEventListener("click", close);
    }
    function accept() {
      close();
      onYes();
    }
    yes.addEventListener("click", accept);
    no.addEventListener("click", close);
    yes.focus();
  }

export function deletePage(pageId) {
    if (state.pages.length <= 1) {
      state.statusNote = "Нельзя удалить последнюю страницу";
      renderStatus();
      return;
    }
    var page = pageById(pageId);
    if (!page) return;
    askConfirm("Удалить страницу «" + page.title + "»?", function () {
      removePageNow(pageId);
    });
  }

export function removePageNow(pageId) {
    if (state.pages.length <= 1) return;
    remember();
    var index = -1;
    for (var i = 0; i < state.pages.length; i += 1) {
      if (state.pages[i].id === pageId) index = i;
    }
    if (index < 0) return;
    var removed = state.pages[index];
    state.pages.splice(index, 1);
    if (state.currentPageId === removed.id) {
      var next = state.pages[Math.min(index, state.pages.length - 1)];
      state.currentPageId = next.id;
      focusSelection(next.frames.length ? next.frames[0].id : null);
      frameCamera();
    }
    render();
  }

export function startRename(pageId) {
    var page = pageById(pageId);
    if (!page) return;
    if (state.currentPageId !== pageId) showPage(pageId);
    if (dom.pageList.querySelector(".page-title-input")) return;
    var button = dom.pageList.querySelector('.page-item[data-page="' + pageId + '"]');
    if (!button) return;
    var input = document.createElement("input");
    input.className = "page-title-input";
    input.type = "text";
    input.value = page.title;
    input.setAttribute("aria-label", "Имя страницы");
    input.autocomplete = "off";
    input.spellcheck = false;
    button.replaceWith(input);
    input.focus();
    input.select();
    var done = false;
    function commit(save) {
      if (done) return;
      done = true;
      if (save) {
        var value = input.value.trim();
        if (value && value !== page.title) {
          remember();
          page.title = value;
        }
      }
      render();
    }
    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        commit(true);
      } else if (event.key === "Escape") {
        event.preventDefault();
        commit(false);
      }
    });
    input.addEventListener("blur", function () {
      commit(true);
    });
  }

export function addPage() {
    remember();
    var page = createPage();
    state.pages.push(page);
    state.currentPageId = page.id;
    focusSelection(page.frames[0].id);
    frameCamera();
    render();
  }

export function renameIcon() {
    return (
      '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">' +
      '<path d="M2.2 11.6 3.4 13.8 6.2 12.8 12.6 6.4 10.4 4.2 4 10.6Z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"></path>' +
      '<path d="M9.6 4.8 11.8 7" fill="none" stroke="currentColor" stroke-width="1.2"></path>' +
      "</svg>"
    );
  }

function pageTabIcon() {
    return (
      '<svg class="page-tab-icon" viewBox="0 0 16 16" aria-hidden="true">' +
      '<path d="M4.2 2.8h5.1L11.8 5.4v7.8H4.2z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"></path>' +
      '<path d="M9.2 2.8v2.6h2.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"></path>' +
      "</svg>"
    );
  }

function pageTabCloseIcon() {
    return (
      '<svg viewBox="0 0 16 16" width="10" height="10" aria-hidden="true">' +
      '<path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></path>' +
      "</svg>"
    );
  }

function onPageChromeClick(event) {
    var lastWrap = event.target.closest(".page-delete-wrap.is-last, .page-tab-close-wrap.is-last");
    if (lastWrap) {
      state.statusNote = "Нельзя удалить последнюю страницу";
      renderStatus();
      return true;
    }
    var remove = event.target.closest("[data-delete]");
    if (remove) {
      event.preventDefault();
      event.stopPropagation();
      deletePage(remove.getAttribute("data-delete"));
      return true;
    }
    var pageEl = event.target.closest("[data-page]");
    if (!pageEl) return false;
    showPage(pageEl.getAttribute("data-page"));
    return true;
  }

export function renderPageTabs() {
    if (!dom.pageTabs) return;
    var canDelete = state.pages.length > 1;
    dom.pageTabs.innerHTML = state.pages
      .map(function (page) {
        var selected = page.id === state.currentPageId;
        return (
          '<div class="page-tab' +
          (canDelete ? "" : " is-single") +
          '" role="tab" data-page="' +
          page.id +
          '" aria-selected="' +
          (selected ? "true" : "false") +
          '" tabindex="' +
          (selected ? "0" : "-1") +
          '" title="' +
          escapeHtml(page.title) +
          '">' +
          pageTabIcon() +
          '<span class="page-tab-title">' +
          escapeHtml(page.title) +
          "</span>" +
          (canDelete
            ? '<span class="page-tab-close-wrap" title="Закрыть страницу"><button type="button" class="page-tab-close" data-delete="' +
              page.id +
              '" aria-label="Закрыть страницу">' +
              pageTabCloseIcon() +
              "</button></span>"
            : "") +
          "</div>"
        );
      })
      .join("");
    var active = dom.pageTabs.querySelector('.page-tab[aria-selected="true"]');
    if (active && active.scrollIntoView) active.scrollIntoView({ inline: "nearest", block: "nearest" });
  }

export function renderPageList() {
    var canDelete = state.pages.length > 1;
    dom.pageList.innerHTML = state.pages
      .map(function (page) {
        var current = page.id === state.currentPageId ? ' aria-current="true"' : "";
        return (
          '<li class="page-row"><button type="button" class="page-item" data-page="' +
          page.id +
          '"' +
          current +
          '><span class="page-title">' +
          escapeHtml(page.title) +
          "</span></button>" +
          '<button type="button" class="icon-button" data-rename="' +
          page.id +
          '" aria-label="Переименовать страницу" title="Переименовать">' +
          renameIcon() +
          "</button>" +
          '<span class="page-delete-wrap' +
          (canDelete ? "" : " is-last") +
          '" title="' +
          (canDelete ? "Удалить страницу" : "Нельзя удалить последнюю страницу") +
          '"><button type="button" class="icon-button" data-delete="' +
          page.id +
          '" aria-label="' +
          (canDelete ? "Удалить страницу" : "Нельзя удалить последнюю страницу") +
          '"' +
          (canDelete ? "" : " disabled") +
          ">×</button></span></li>"
        );
      })
      .join("");
    renderPageTabs();
  }

export function bindPages() {
dom.pageList.addEventListener("click", function (event) {
    var rename = event.target.closest("[data-rename]");
    if (rename) {
      startRename(rename.getAttribute("data-rename"));
      return;
    }
    onPageChromeClick(event);
  });
dom.pageList.addEventListener("dblclick", function (event) {
    var button = event.target.closest("[data-page]");
    if (!button) return;
    startRename(button.getAttribute("data-page"));
  });
if (dom.pageTabs) {
    dom.pageTabs.addEventListener("click", onPageChromeClick);
    dom.pageTabs.addEventListener("keydown", function (event) {
      if (event.target.closest(".page-tab-close")) return;
      if (event.key !== "Enter" && event.key !== " ") return;
      var tab = event.target.closest(".page-tab");
      if (!tab) return;
      event.preventDefault();
      showPage(tab.getAttribute("data-page"));
    });
  }
document.getElementById("add-page").addEventListener("click", addPage);
var addTab = document.getElementById("add-page-tab");
if (addTab) addTab.addEventListener("click", addPage);
}
