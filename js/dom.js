export var dom = {};

export function bindDom() {
  dom.viewport = document.getElementById("canvas-viewport");
  dom.scaler = document.getElementById("canvas-scaler");
  dom.stage = document.getElementById("canvas-stage");
  dom.layerTree = document.getElementById("layer-tree");
  dom.layerSearch = document.getElementById("layer-search");
  dom.pageList = document.getElementById("page-list");
  dom.pageTabs = document.getElementById("page-tabs");
  dom.propertiesMount = document.getElementById("properties-mount");
  dom.statusCanvas = document.getElementById("status-canvas");
  dom.statusCount = document.getElementById("status-count");
  dom.paletteMount = document.getElementById("palette-mount");
  dom.docName = document.getElementById("doc-name");
  dom.zoomLabel = document.getElementById("zoom-label");
  dom.dockMenu = document.getElementById("dock-menu");
  dom.dockRoot = document.querySelector(".component-dock");
  dom.marqueeEl = document.getElementById("select-marquee");
  dom.editorMenu = document.getElementById("editor-menu");
}
