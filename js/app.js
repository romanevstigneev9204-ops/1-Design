import { bindDom } from "./dom.js";
import { state } from "./state.js";
import "./catalog.js";
import "./util.js";
import "./model/tree.js";
import "./model/parent.js";
import { createPage } from "./model/document.js";
import { loadSavedFile } from "./model/persist.js";
import { bindHome } from "./render/home.js";
import "./render/html.js";
import "./render/controls.js";
import "./render/canvas.js";
import "./render/properties.js";
import "./render/inspector-1c.js";
import { renderPalette } from "./render/palette.js";
import { render } from "./render/chrome.js";
import { bindLayers } from "./render/layers.js";
import { bindSelectGestures } from "./interact/select.js";
import { bindCamera } from "./interact/camera.js";
import { bindResize } from "./interact/resize.js";
import { bindPages } from "./render/pages.js";
import { bindPlace } from "./interact/place.js";
import { bindMove } from "./interact/move.js";
import "./interact/clipboard.js";
import "./interact/group-align.js";
import { bindContextMenu } from "./interact/context-menu.js";
import { bindTools } from "./interact/tools.js";
import { bindKeyboard } from "./interact/keyboard.js";
import { bindHistory } from "./model/history.js";
import { bindRulers } from "./chrome/rulers-guides.js";
import { bindGrid } from "./chrome/grid.js";
import { bindLater } from "./later/index.js";
import { bindTheme } from "./chrome/theme.js";
import { bindSidebar } from "./chrome/sidebar.js";

function hidePreloader() {
  var el = document.getElementById("app-preloader");
  document.documentElement.classList.add("is-app-ready");
  if (!el) return;
  el.setAttribute("aria-busy", "false");
  el.hidden = true;
}

function boot() {
  bindDom();
  bindLayers();
  bindSelectGestures();
  bindCamera();
  bindResize();
  bindPages();
  bindPlace();
  bindMove();
  bindContextMenu();
  bindTools();
  bindKeyboard();
  bindHistory();
  bindRulers();
  bindGrid();
  bindLater();
  bindTheme();
  bindSidebar();
  loadSavedFile();
  if (!state.pages.length) {
    var page = createPage();
    state.pages = [page];
    state.currentPageId = page.id;
    state.selectedId = page.frames[0].id;
    state.selectedIds = [state.selectedId];
  }
  bindHome();
  renderPalette();
  render();
}

boot();
requestAnimationFrame(function () {
  requestAnimationFrame(hidePreloader);
});
