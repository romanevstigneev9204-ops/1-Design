import { normalizeOverlay } from "../chrome/grid.js";
import { state } from "../state.js";
import { CANVAS_CAPTION, stockFormTitle } from "../util.js";
import { captureState } from "./history.js";
import { findNode } from "./tree.js";

export var FILE_KEY = "fesco-prototype-file";

export var VERSION_KEY = "fesco-prototype-versions";

export var COPY_KEY = "fesco-prototype-copy";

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
      { id: "ov-columns", direction: "columns", count: 4, color: "#1f4b99", transparency: 52, align: "left" },
      { id: "ov-rows", direction: "rows", count: 4, color: "#c44747", transparency: 58, align: "top" }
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
    if (state.saveTimer) clearTimeout(state.saveTimer);
    state.saveTimer = setTimeout(writeFile, 200);
  }

export function writeFile() {
    try {
      localStorage.setItem(FILE_KEY, JSON.stringify(captureState()));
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
