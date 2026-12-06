import { applyZoom, frameCamera } from "../interact/camera.js";
import { createPage } from "../model/document.js";
import { restoreState } from "../model/history.js";
import {
  countForms,
  ensureLibrary,
  fileMatches,
  nextFileName,
  readFiles,
  writeFile,
  writeFiles,
  writeOpenIds
} from "../model/persist.js";
import { state } from "../state.js";
import { escapeHtml } from "../util.js";
import { render } from "./chrome.js";

function ruCount(n, one, few, many) {
  var m10 = n % 10;
  var m100 = n % 100;
  if (m10 === 1 && m100 !== 11) return n + " " + one;
  if (m10 >= 2 && m10 <= 4 && (m100 < 12 || m100 > 14)) return n + " " + few;
  return n + " " + many;
}

function formatWhen(ts) {
  if (!ts) return "";
  return new Date(ts).toLocaleString("ru-RU", {
    timeZone: "Asia/Krasnoyarsk",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit"
  });
}

function applyScreen() {
  var app = document.querySelector(".app");
  if (app) app.classList.toggle("is-home", state.screen === "home");
  var homeScreen = document.getElementById("home-screen");
  if (homeScreen) homeScreen.hidden = state.screen !== "home";
  var homeBtn = document.getElementById("go-home");
  if (homeBtn) {
    if (state.screen === "home") homeBtn.setAttribute("aria-current", "true");
    else homeBtn.removeAttribute("aria-current");
  }
}

function persistOpenIds() {
  writeOpenIds(state.openFileIds || []);
}

function addOpenFile(id) {
  if (!id) return;
  if (!state.openFileIds) state.openFileIds = [];
  if (state.openFileIds.indexOf(id) < 0) state.openFileIds.push(id);
  persistOpenIds();
}

function fileById(id) {
  var files = readFiles();
  for (var i = 0; i < files.length; i += 1) {
    if (files[i].id === id) return files[i];
  }
  return null;
}

function applyView(view) {
  if (view && typeof view.zoom === "number") {
    state.zoom = view.zoom;
    if (typeof view.panX === "number") state.panX = view.panX;
    if (typeof view.panY === "number") state.panY = view.panY;
    applyZoom();
    return;
  }
  frameCamera();
}

function blankDocument() {
  state.pages = [];
  state.currentPageId = null;
  state.selectedId = null;
  state.selectedIds = [];
  state.historyPast = [];
  state.historyFuture = [];
  state.fragments = [];
  state.frameCount = 0;
  state.pageCount = 0;
  state.nextSerial = 1;
  state.nameCount = {};
  state.zoom = 1;
  state.armedType = null;
  state.canvasTool = "cursor";
  state.statusNote = "";
  var page = createPage();
  state.pages = [page];
  state.currentPageId = page.id;
  state.selectedId = page.frames[0].id;
  state.selectedIds = [state.selectedId];
  frameCamera();
}

function fileTabIcon() {
  return (
    '<svg class="page-tab-icon" viewBox="0 0 16 16" aria-hidden="true">' +
    '<path d="M4.2 2.8h5.1L11.8 5.4v7.8H4.2z" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"></path>' +
    '<path d="M9.2 2.8v2.6h2.6" fill="none" stroke="currentColor" stroke-width="1.3" stroke-linejoin="round"></path>' +
    "</svg>"
  );
}

function fileTabCloseIcon() {
  return (
    '<svg viewBox="0 0 16 16" width="10" height="10" aria-hidden="true">' +
    '<path d="M4.2 4.2l7.6 7.6M11.8 4.2l-7.6 7.6" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round"></path>' +
    "</svg>"
  );
}

export function renderFileTabs() {
  var mount = document.getElementById("file-tabs");
  if (!mount) return;
  var onEditor = state.screen === "editor";
  mount.innerHTML = (state.openFileIds || [])
    .map(function (id) {
      var file = fileById(id);
      if (!file) return "";
      var selected = onEditor && id === state.currentFileId;
      return (
        '<div class="page-tab" role="tab" data-file="' +
        escapeHtml(file.id) +
        '" aria-selected="' +
        (selected ? "true" : "false") +
        '" tabindex="' +
        (selected ? "0" : "-1") +
        '" title="' +
        escapeHtml(file.name || "Файл") +
        '">' +
        fileTabIcon() +
        '<span class="page-tab-title">' +
        escapeHtml(file.name || "Файл") +
        '</span><span class="page-tab-close-wrap" title="Закрыть файл"><button type="button" class="page-tab-close" data-close-file="' +
        escapeHtml(file.id) +
        '" aria-label="Закрыть файл">' +
        fileTabCloseIcon() +
        "</button></span></div>"
      );
    })
    .join("");
  var active = mount.querySelector('.page-tab[aria-selected="true"]');
  if (active && active.scrollIntoView) active.scrollIntoView({ inline: "nearest", block: "nearest" });
}

export function renderHome() {
  var mount = document.getElementById("home-list");
  var search = document.getElementById("home-search");
  if (!mount) return;
  if (search && search.value !== state.fileQuery) search.value = state.fileQuery;
  var query = state.fileQuery;
  var files = readFiles()
    .filter(function (file) {
      return fileMatches(file, query);
    })
    .sort(function (a, b) {
      return (b.updatedAt || 0) - (a.updatedAt || 0);
    });
  if (!files.length) {
    mount.innerHTML =
      '<p class="home-empty">' +
      (String(query || "").trim() ? "Ничего не найдено" : "Пока нет файлов") +
      "</p>";
    return;
  }
  mount.innerHTML = files
    .map(function (file) {
      var pages = file.state && file.state.pages ? file.state.pages : [];
      var forms = countForms(pages);
      var meta = [
        ruCount(pages.length, "страница", "страницы", "страниц"),
        ruCount(forms, "форма", "формы", "форм"),
        formatWhen(file.updatedAt)
      ]
        .filter(Boolean)
        .join(" · ");
      var current = file.id === state.currentFileId ? ' aria-current="true"' : "";
      return (
        '<button type="button" class="home-file" data-file="' +
        escapeHtml(file.id) +
        '"' +
        current +
        '><span class="home-file-icon" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M7 3.8h7.2L17.8 7.4V20.2H7z" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"></path><path d="M14.1 3.8v3.7h3.7" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linejoin="round"></path></svg></span><span class="home-file-copy"><span class="home-file-name">' +
        escapeHtml(file.name || "Файл") +
        '</span><span class="home-file-meta">' +
        escapeHtml(meta) +
        "</span></span></button>"
      );
    })
    .join("");
}

export function showHome() {
  if (state.screen !== "home") writeFile();
  state.screen = "home";
  state.fileQuery = "";
  applyScreen();
  renderHome();
  renderFileTabs();
  var search = document.getElementById("home-search");
  if (search) search.focus();
}

export function showEditor() {
  state.screen = "editor";
  applyScreen();
  render();
  renderFileTabs();
}

export function switchToFile(id) {
  var file = fileById(id);
  if (!file || !file.state || !file.state.pages || !file.state.pages.length) return;
  addOpenFile(id);
  if (state.currentFileId === id) {
    if (state.screen !== "editor") showEditor();
    else renderFileTabs();
    return;
  }
  if (state.currentFileId) writeFile();
  state.historyPast = [];
  state.historyFuture = [];
  state.currentFileId = id;
  state.screen = "editor";
  applyScreen();
  restoreState(file.state);
  applyView(file.view);
  writeFile();
  renderFileTabs();
}

export function closeFileTab(id) {
  var index = (state.openFileIds || []).indexOf(id);
  if (index < 0) return;
  if (id === state.currentFileId) writeFile();
  state.openFileIds.splice(index, 1);
  persistOpenIds();
  if (id !== state.currentFileId) {
    renderFileTabs();
    if (state.screen === "home") renderHome();
    return;
  }
  if (state.openFileIds.length) {
    switchToFile(state.openFileIds[Math.min(index, state.openFileIds.length - 1)]);
    return;
  }
  state.currentFileId = null;
  showHome();
}

export function openFile(id) {
  switchToFile(id);
}

export function createNewFile() {
  if (state.currentFileId) writeFile();
  var files = readFiles();
  var id = "file-" + Date.now();
  blankDocument();
  state.currentFileId = id;
  state.screen = "editor";
  files.unshift({
    id: id,
    name: nextFileName(files),
    updatedAt: Date.now(),
    state: null
  });
  writeFiles(files);
  addOpenFile(id);
  applyScreen();
  frameCamera();
  render();
  writeFile();
  renderFileTabs();
}

export function bindHome() {
  ensureLibrary();
  applyScreen();
  renderFileTabs();
  var homeBtn = document.getElementById("go-home");
  if (homeBtn) {
    homeBtn.addEventListener("click", function () {
      if (state.screen === "home") {
        var search = document.getElementById("home-search");
        if (search) search.focus();
        return;
      }
      showHome();
    });
  }
  var add = document.getElementById("home-new");
  if (add) add.addEventListener("click", createNewFile);
  var addTab = document.getElementById("add-file-tab");
  if (addTab) addTab.addEventListener("click", createNewFile);
  var search = document.getElementById("home-search");
  if (search) {
    search.addEventListener("input", function () {
      state.fileQuery = search.value;
      renderHome();
    });
  }
  var list = document.getElementById("home-list");
  if (list) {
    list.addEventListener("click", function (event) {
      var button = event.target.closest("[data-file]");
      if (!button) return;
      openFile(button.getAttribute("data-file"));
    });
  }
  var tabs = document.getElementById("file-tabs");
  if (tabs) {
    tabs.addEventListener("click", function (event) {
      var close = event.target.closest("[data-close-file]");
      if (close) {
        event.preventDefault();
        event.stopPropagation();
        closeFileTab(close.getAttribute("data-close-file"));
        return;
      }
      var tab = event.target.closest("[data-file]");
      if (tab) switchToFile(tab.getAttribute("data-file"));
    });
    tabs.addEventListener("keydown", function (event) {
      if (event.target.closest("[data-close-file]")) return;
      if (event.key !== "Enter" && event.key !== " ") return;
      var tab = event.target.closest("[data-file]");
      if (!tab) return;
      event.preventDefault();
      switchToFile(tab.getAttribute("data-file"));
    });
  }
}
