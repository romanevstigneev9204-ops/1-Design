import { normalizeOverlay } from "../chrome/grid.js";
import { state } from "../state.js";
import { CANVAS_CAPTION, stockFormTitle } from "../util.js";
import { captureState } from "./history.js";
import { findNode } from "./tree.js";

export var FILE_KEY = "fesco-prototype-file";

export var VERSION_KEY = "fesco-prototype-versions";

export var COPY_KEY = "fesco-prototype-copy";

export var FILES_KEY = "fesco-prototype-files";

export var OPEN_ID_KEY = "fesco-prototype-open-id";

export var OPEN_IDS_KEY = "fesco-prototype-open-ids";

export function settleFormTitles(list) {
    (list || []).forEach(function (page) {
      (page.frames || []).forEach(function (frame) {
        if (frame && frame.type === "frame" && stockFormTitle(frame.title)) frame.title = CANVAS_CAPTION;
      });
    });
  }

export function dropSections(list) {
    (list || []).forEach(function (page) {
      if (page) page.sections = [];
    });
  }

export function pageExtras(page) {
    page.sections = [];
    if (!page.comments) page.comments = [];
    return page;
  }

export function defaultGridOverlays() {
    return [
      { id: "ov-columns", direction: "columns", count: 4, color: "#1f4b99", transparency: 82, align: "left" },
      { id: "ov-rows", direction: "rows", count: 4, color: "#c44747", transparency: 86, align: "top" }
    ];
  }

export function settleCanvasChrome(list) {
    (list || []).forEach(function (page) {
      (page.frames || []).forEach(ensureCanvasChrome);
    });
  }

export function ensureCanvasChrome(frame) {
    if (!frame || frame.type !== "frame") return frame;
    if (!frame.guideStyle || typeof frame.guideStyle !== "object") frame.guideStyle = { color: "#1f4b99", thickness: 1 };
    if (!/^#[0-9a-fA-F]{6}$/.test(String(frame.guideStyle.color || ""))) frame.guideStyle.color = "#1f4b99";
    else frame.guideStyle.color = String(frame.guideStyle.color).toLowerCase();
    var thickness = parseInt(frame.guideStyle.thickness, 10);
    frame.guideStyle.thickness = thickness >= 1 && thickness <= 12 ? thickness : 1;
    if (!Array.isArray(frame.gridOverlays)) frame.gridOverlays = defaultGridOverlays();
    frame.gridOverlays.forEach(normalizeOverlay);
    return frame;
  }

export function scheduleSave() {
    if (state.historyMute) return;
    if (state.screen === "home") return;
    if (state.saveTimer) clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(writeFile, 200);
  }

function storageGet(key) {
    try {
      return localStorage.getItem(key);
    } catch (error) {
      return null;
    }
  }

function storageSet(key, value) {
    try {
      localStorage.setItem(key, value);
      return true;
    } catch (error) {
      return false;
    }
  }

export function readFiles() {
    try {
      var list = JSON.parse(storageGet(FILES_KEY) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (error) {
      return [];
    }
  }

export function writeFiles(list) {
    storageSet(FILES_KEY, JSON.stringify(list || []));
  }

export function readOpenIds() {
    try {
      var list = JSON.parse(storageGet(OPEN_IDS_KEY) || "[]");
      return Array.isArray(list)
        ? list.filter(function (id) {
            return typeof id === "string" && id;
          })
        : [];
    } catch (error) {
      return [];
    }
  }

export function writeOpenIds(list) {
    storageSet(OPEN_IDS_KEY, JSON.stringify(list || []));
  }

export function countForms(pages) {
    var n = 0;
    (pages || []).forEach(function (page) {
      n += (page.frames || []).length;
    });
    return n;
  }

export function fileMatches(file, query) {
    var q = String(query || "").trim().toLowerCase();
    if (!q) return true;
    if (String(file.name || "").toLowerCase().indexOf(q) !== -1) return true;
    var pages = file.state && file.state.pages ? file.state.pages : [];
    for (var i = 0; i < pages.length; i += 1) {
      var page = pages[i];
      if (String(page.title || "").toLowerCase().indexOf(q) !== -1) return true;
      var frames = page.frames || [];
      for (var j = 0; j < frames.length; j += 1) {
        var frame = frames[j];
        if (String(frame.name || "").toLowerCase().indexOf(q) !== -1) return true;
        if (String(frame.title || "").toLowerCase().indexOf(q) !== -1) return true;
      }
    }
    return false;
  }

export function nextFileName(list) {
    var used = {};
    (list || []).forEach(function (file) {
      used[file.name] = true;
    });
    var n = 1;
    while (used["Файл " + n]) n += 1;
    return "Файл " + n;
  }

export function saveOpenToLibrary() {
    if (!state.currentFileId || state.screen === "home") return;
    var files = readFiles();
    var snapshot = captureState();
    var found = false;
    for (var i = 0; i < files.length; i += 1) {
      if (files[i].id === state.currentFileId) {
        files[i].state = snapshot;
        files[i].updatedAt = Date.now();
        files[i].view = { panX: state.panX, panY: state.panY, zoom: state.zoom };
        if (!files[i].name) files[i].name = nextFileName(files);
        found = true;
        break;
      }
    }
    if (!found) {
      files.unshift({
        id: state.currentFileId,
        name: nextFileName(files),
        updatedAt: Date.now(),
        state: snapshot,
        view: { panX: state.panX, panY: state.panY, zoom: state.zoom }
      });
    }
    writeFiles(files);
    storageSet(OPEN_ID_KEY, state.currentFileId);
    writeOpenIds(state.openFileIds || []);
  }

export function ensureLibrary() {
    var files = readFiles();
    var openId = storageGet(OPEN_ID_KEY);
    if (!files.length) {
      var id = openId || "file-" + Date.now();
      files = [
        {
          id: id,
          name: "Файл 1",
          updatedAt: Date.now(),
          state: captureState()
        }
      ];
      writeFiles(files);
      storageSet(OPEN_ID_KEY, id);
      state.currentFileId = id;
      state.openFileIds = [id];
      writeOpenIds(state.openFileIds);
      return;
    }
    var exists = false;
    if (openId) {
      files.forEach(function (file) {
        if (file.id === openId) exists = true;
      });
    }
    state.currentFileId = exists ? openId : files[0].id;
    storageSet(OPEN_ID_KEY, state.currentFileId);
    var known = {};
    files.forEach(function (file) {
      known[file.id] = true;
    });
    state.openFileIds = readOpenIds().filter(function (id) {
      return known[id];
    });
    if (state.currentFileId && state.openFileIds.indexOf(state.currentFileId) < 0) {
      state.openFileIds.unshift(state.currentFileId);
    }
    if (!state.openFileIds.length && state.currentFileId) state.openFileIds = [state.currentFileId];
    writeOpenIds(state.openFileIds);
    saveOpenToLibrary();
  }

export function writeFile() {
    try {
      localStorage.setItem(FILE_KEY, JSON.stringify(captureState()));
      saveOpenToLibrary();
    } catch (error) {
      /* private mode can refuse storage */
    }
  }

export function loadSavedFile() {
    var raw = null;
    try { raw = localStorage.getItem(FILE_KEY); } catch (error) { return; }
    if (!raw) return;
    var saved = null;
    try { saved = JSON.parse(raw); } catch (error) { return; }
    if (!saved || !saved.pages || !saved.pages.length) return;
    state.pages = saved.pages;
    state.currentPageId = saved.currentPageId || state.pages[0].id;
    state.nextSerial = saved.nextSerial || state.nextSerial;
    state.nameCount = saved.nameCount || state.nameCount;
    state.frameCount = saved.frameCount || state.frameCount;
    state.pageCount = saved.pageCount || state.pageCount;
    state.fragments = saved.fragments || [];
    state.selectedId = saved.selectedId || null;
    state.selectedIds = saved.selectedIds && saved.selectedIds.length ? saved.selectedIds.slice() : [];
    if (!findNode(state.selectedId)) {
      var first = state.pages[0] && state.pages[0].frames && state.pages[0].frames[0];
      state.selectedId = first ? first.id : null;
      state.selectedIds = state.selectedId ? [state.selectedId] : [];
    }
    dropSections(state.pages);
    settleFormTitles(state.pages);
    settleCanvasChrome(state.pages);
    scheduleSave();
  }
