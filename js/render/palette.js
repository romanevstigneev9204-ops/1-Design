import { CATALOG, ICONS } from "../catalog.js";
import { dom } from "../dom.js";
import { armTool, selectCanvasTool } from "../interact/tools.js";
import { addFrame } from "../model/document.js";
import { state } from "../state.js";
import { escapeHtml } from "../util.js";

export var DOCK_GROUP_ORDER = ["Поля", "Группы", "Кнопки", "Таблица", "Декорации", "Дополнения"];

export var DOCK_GROUPS = DOCK_GROUP_ORDER.filter(function (name) {
    return CATALOG.some(function (item) {
      return item.group === name;
    });
  });

export function dockIcon(item) {
    return ICONS[item.icon] || ICONS.form;
  }

export function itemsInGroup(name) {
    return CATALOG.filter(function (item) {
      return item.group === name;
    });
  }

export function closeDockMenu() {
    state.openDockGroup = null;
    dom.dockMenu.hidden = true;
    dom.dockMenu.innerHTML = "";
    dom.dockMenu.style.left = "";
    dom.dockMenu.style.top = "";
    dom.dockMenu.style.bottom = "";
    dom.dockMenu.style.maxHeight = "";
    renderPalette();
  }

export function groupCurrentItem(name) {
    var items = itemsInGroup(name);
    if (!items.length) return null;
    var lastId = state.dockLastType && state.dockLastType[name];
    var current = items[0];
    for (var i = 0; i < items.length; i += 1) {
      if (items[i].id === lastId) current = items[i];
    }
    return current;
  }

export function openDockMenu(name) {
    var items = itemsInGroup(name);
    if (!items.length) {
      closeDockMenu();
      return;
    }
    state.openDockGroup = name;
    state.activeDockGroup = name;
    renderPalette();
    dom.dockMenu.innerHTML =
      '<p class="dock-menu-caption">' +
      escapeHtml(name) +
      "</p>" +
      items
        .map(function (item) {
          return (
            '<button type="button" class="dock-menu-item" role="menuitem" data-type="' +
            item.id +
            '" data-tip="' +
            escapeHtml(item.label) +
            '" aria-label="' +
            escapeHtml(item.label) +
            '">' +
            dockIcon(item) +
            '<span class="dock-menu-label">' +
            escapeHtml(item.label) +
            "</span></button>"
          );
        })
        .join("");
    var tool = dom.paletteMount.querySelector('.dock-tool[data-group="' + name + '"]');
    var dock = dom.dockRoot || tool.closest(".component-dock");
    var view = document.getElementById("canvas-viewport") || document.getElementById("canvas");
    var viewRect = view.getBoundingClientRect();
    var toolRect = tool.getBoundingClientRect();
    var dockRect = dock.getBoundingClientRect();
    var gap = 6;
    var maxH = Math.max(120, Math.floor(dockRect.top - viewRect.top - gap));
    dom.dockMenu.style.top = "auto";
    dom.dockMenu.style.bottom = "calc(100% + " + gap + "px)";
    dom.dockMenu.style.maxHeight = maxH + "px";
    dom.dockMenu.hidden = false;
    var width = dom.dockMenu.offsetWidth || 240;
    var left = toolRect.left - dockRect.left;
    if (left + width > dockRect.width - 4) left = Math.max(4, dockRect.width - width - 4);
    if (left < 4) left = 4;
    dom.dockMenu.style.left = Math.round(left) + "px";
    dom.dockMenu.querySelectorAll("[data-type]").forEach(function (button) {
      button.addEventListener("click", function () {
        armTool(button.getAttribute("data-type"));
      });
    });
    watchDockTips(dom.dockMenu);
  }

export function canvasToolButton(name, title, icon) {
    var idle = !state.armedType && !state.activeDockGroup;
    var selected = idle && state.canvasTool === name;
    return (
      '<button type="button" class="dock-icon' +
      (selected ? " is-selected" : "") +
      '" data-canvas-tool="' +
      name +
      '" data-tip="' +
      title +
      '" aria-label="' +
      title +
      '" aria-pressed="' +
      (selected ? "true" : "false") +
      '">' +
      icon +
      "</button>"
    );
  }

export function renderPalette() {
    var handIcon =
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M8 11.2V5.4a1.25 1.25 0 0 1 2.5 0v5.4"></path><path d="M10.5 10.6V4.2a1.25 1.25 0 0 1 2.5 0V11"></path><path d="M13 11.2V5.8a1.25 1.25 0 0 1 2.5 0v5.6"></path><path d="M15.5 11.6V8a1.25 1.25 0 0 1 2.5 0v6.1c0 3.1-2.1 5.6-5.3 5.6h-1.3C8.1 19.7 6.2 17.4 6.2 14.3V8.4a1.25 1.25 0 0 1 2.5 0"></path></svg>';
    var cursorIcon =
      '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path class="icon-fill" d="M5.4 3.1 5.1 18.2 9.7 14 12.9 20.7 15.7 19.3 12.4 12.8 18.2 12.4Z"></path></svg>';
    var tools =
      '<button type="button" class="dock-text" id="add-frame" data-tip="Новая форма" aria-label="Новая форма">Новая форма</button>' +
      '<span class="dock-sep" aria-hidden="true"></span>' +
      canvasToolButton("hand", "Рука", handIcon) +
      canvasToolButton("cursor", "Курсор", cursorIcon) +
      '<span class="dock-sep" aria-hidden="true"></span>';
    dom.paletteMount.innerHTML = tools + DOCK_GROUPS.map(function (name) {
      var main = groupCurrentItem(name);
      if (!main) return "";
      var open = state.openDockGroup === name;
      var selected = state.armedType === main.id;
      return (
        '<div class="dock-tool" data-group="' +
        escapeHtml(name) +
        '">' +
        '<button type="button" class="dock-icon' +
        (selected ? " is-selected" : "") +
        '" data-type="' +
        main.id +
        '" data-tip="' +
        escapeHtml(main.label) +
        '" aria-label="' +
        escapeHtml(main.label) +
        '" aria-pressed="' +
        (selected ? "true" : "false") +
        '">' +
        dockIcon(main) +
        '<span class="dock-label">' +
        escapeHtml(main.label) +
        "</span></button>" +
        '<button type="button" class="dock-chevron" data-chevron="' +
        escapeHtml(name) +
        '" data-tip="Виды: ' +
        escapeHtml(name) +
        '" aria-label="Виды: ' +
        escapeHtml(name) +
        '" aria-haspopup="menu" aria-expanded="' +
        (open ? "true" : "false") +
        '" aria-controls="dock-menu">' +
        '<svg viewBox="0 0 10 10" aria-hidden="true"><path d="M1.2 6.6 5 2.4 8.8 6.6" fill="none" stroke="currentColor" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"></path></svg>' +
        "</button></div>"
      );
    }).join("");
    dom.paletteMount.querySelectorAll(".dock-icon[data-canvas-tool]").forEach(function (button) {
      button.addEventListener("click", function () {
        selectCanvasTool(button.getAttribute("data-canvas-tool"));
      });
    });
    dom.paletteMount.querySelectorAll(".dock-icon[data-type]").forEach(function (button) {
      button.addEventListener("click", function () {
        armTool(button.getAttribute("data-type"));
      });
    });
    dom.paletteMount.querySelectorAll(".dock-chevron").forEach(function (button) {
      button.addEventListener("click", function () {
        var name = button.getAttribute("data-chevron");
        if (state.openDockGroup === name) closeDockMenu();
        else openDockMenu(name);
      });
    });
    var addForm = document.getElementById("add-frame");
    if (addForm) addForm.addEventListener("click", addFrame);
    watchDockTips(dom.paletteMount);
  }

export function showDockTip(text, el) {
    var tip = document.getElementById("dock-tip");
    if (!tip || !text) return;
    var rect = el.getBoundingClientRect();
    tip.textContent = text;
    tip.hidden = false;
    var inRight = !!(el.closest && el.closest(".sidebar-right"));
    if (inRight) {
      tip.style.transform = "translate(-100%, -50%)";
      tip.style.left = Math.max(8, rect.left - 8) + "px";
      tip.style.top = rect.top + rect.height / 2 + "px";
      var side = tip.getBoundingClientRect();
      if (side.top < 6) tip.style.top = side.height / 2 + 6 + "px";
      if (side.bottom > window.innerHeight - 6) tip.style.top = window.innerHeight - side.height / 2 - 6 + "px";
      return;
    }
    tip.style.transform = "translate(-50%, -100%)";
    var left = rect.left + rect.width / 2;
    var top = rect.top - 8;
    tip.style.left = left + "px";
    tip.style.top = top + "px";
    var box = tip.getBoundingClientRect();
    if (box.right > window.innerWidth - 6) {
      tip.style.left = window.innerWidth - box.width / 2 - 6 + "px";
    }
    if (box.left < 6) {
      tip.style.left = box.width / 2 + 6 + "px";
    }
    if (box.top < 6) {
      tip.style.top = rect.bottom + 8 + "px";
      tip.style.transform = "translate(-50%, 0)";
    }
  }

export function hideDockTip() {
    var tip = document.getElementById("dock-tip");
    if (tip) tip.hidden = true;
  }

export function watchDockTips(root) {
    if (!root) return;
    root.querySelectorAll("[data-tip]").forEach(function (el) {
      el.addEventListener("mouseenter", function () {
        showDockTip(el.getAttribute("data-tip"), el);
      });
      el.addEventListener("mouseleave", hideDockTip);
      el.addEventListener("focus", function () {
        showDockTip(el.getAttribute("data-tip"), el);
      });
      el.addEventListener("blur", hideDockTip);
    });
  }
