(function () {
  "use strict";

  function svg(inner) {
    return '<svg class="icon" viewBox="0 0 16 16" aria-hidden="true">' + inner + "</svg>";
  }

  var ICONS = {
    field: svg('<rect x="1.75" y="3.75" width="12.5" height="8.5" rx="1.5"></rect><path d="M5.2 6.1v3.8"></path>'),
    label: svg('<path d="M2.25 4.25h11.5"></path><path d="M2.25 8h7.5"></path><path d="M2.25 11.75h10"></path>'),
    check: svg('<rect x="2.25" y="2.25" width="11.5" height="11.5" rx="2"></rect><path d="M4.6 8.15 7 10.45 11.55 5.55"></path>'),
    radio: svg('<circle cx="8" cy="8" r="5.25"></circle><circle class="icon-fill" cx="8" cy="8" r="2.15"></circle>'),
    progress: svg('<rect x="1.75" y="5.5" width="12.5" height="5" rx="2.5"></rect><path d="M1.75 8h7"></path>'),
    track: svg('<path d="M2 8h12"></path><circle cx="9" cy="8" r="2.2"></circle>'),
    picture: svg('<rect x="1.75" y="2.5" width="12.5" height="11" rx="1.5"></rect><circle class="icon-fill" cx="5.4" cy="6.15" r="1.05"></circle><path d="M2.4 11.6 5.9 8.5l2.15 1.7 1.9-1.45 3.55 2.85"></path>'),
    calendar: svg('<rect x="2" y="2.5" width="12" height="11" rx="1.25"></rect><path d="M2 6h12M6 6v7.5M10 6v7.5"></path>'),
    stub: svg('<rect x="2.25" y="2.75" width="11.5" height="10.5" rx="1.5" stroke-dasharray="2.2 1.5"></rect><path d="M4.5 8h7"></path>'),
    group: svg('<rect x="1.75" y="2.25" width="12.5" height="11.5" rx="1.5"></rect><path d="M1.75 6h12.5"></path>'),
    commands: svg('<rect x="1.25" y="4.75" width="13.5" height="6.5" rx="1.25"></rect><rect class="icon-fill" x="3.05" y="6.45" width="2.1" height="3.1" rx="0.35"></rect><rect class="icon-fill" x="6.95" y="6.45" width="2.1" height="3.1" rx="0.35"></rect><rect class="icon-fill" x="10.85" y="6.45" width="2.1" height="3.1" rx="0.35"></rect>'),
    pages: svg('<path d="M2 5.5h5.5V3.5H13.5V12.5H2.5V5.5"></path><path d="M2.5 5.5H8"></path>'),
    page: svg('<path d="M3 4.5h6V3h4v10H3z"></path>'),
    buttons: svg('<rect x="1.5" y="5.5" width="5.5" height="5" rx="1"></rect><rect x="9" y="5.5" width="5.5" height="5" rx="1"></rect>'),
    columns: svg('<rect x="1.75" y="2.5" width="12.5" height="11" rx="1"></rect><path d="M1.75 6.25h12.5M6.5 6.25V13.5M10.5 6.25V13.5"></path>'),
    popup: svg('<rect x="1.75" y="4" width="12.5" height="8" rx="1.25"></rect><path d="M10 6.5 12.2 8 10 9.5"></path>'),
    context: svg('<path d="M3 3.5h10v7.5H8.5L6 13.2V11H3z"></path>'),
    button: svg('<rect x="1.5" y="4.75" width="13" height="6.5" rx="3.25"></rect>'),
    link: svg('<path d="M3 11.5 8.2 4.2"></path><path d="M4 12.2h8"></path>'),
    table: svg('<rect x="1.75" y="2.25" width="12.5" height="11.5" rx="1.25"></rect><path d="M1.75 6h12.5M1.75 9.75h12.5M6.4 2.25v11.5"></path>'),
    search: svg('<circle cx="7" cy="7" r="3.2"></circle><path d="M9.4 9.4 13 13"></path>'),
    status: svg('<path d="M2.5 5h11"></path><path d="M2.5 8h8"></path><path d="M2.5 11h6"></path>'),
    form: svg('<rect x="2" y="1.75" width="12" height="12.5" rx="1.5"></rect><path d="M2 5.25h12"></path>')
  };

  var CATALOG = [
    { group: "Поля", id: "input", label: "Поле ввода", view: "ПолеВвода", canvas: "field", icon: "field" },
    { group: "Поля", id: "labelField", label: "Поле надписи", view: "ПолеНадписи", canvas: "labelField", icon: "label" },
    { group: "Поля", id: "checkbox", label: "Поле флажка", view: "ПолеФлажка", canvas: "checkbox", icon: "check" },
    { group: "Поля", id: "radio", label: "Поле переключателя", view: "ПолеПереключателя", canvas: "radio", icon: "radio" },
    { group: "Поля", id: "progress", label: "Поле индикатора", view: "ПолеИндикатора", canvas: "progress", icon: "progress" },
    { group: "Поля", id: "track", label: "Поле полосы регулирования", view: "ПолеПолосыРегулирования", canvas: "track", icon: "track" },
    { group: "Поля", id: "pictureField", label: "Поле картинки", view: "ПолеКартинки", canvas: "pictureField", icon: "picture" },
    { group: "Поля", id: "calendar", label: "Поле календаря", view: "ПолеКалендаря", canvas: "calendar", icon: "calendar" },
    { group: "Поля", id: "period", label: "Поле периода", view: "ПолеПериода", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "textDoc", label: "Поле текстового документа", view: "ПолеТекстовогоДокумента", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "spreadsheet", label: "Поле табличного документа", view: "ПолеТабличногоДокумента", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "formatted", label: "Поле форматированного документа", view: "ПолеФорматированногоДокумента", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "html", label: "Поле HTML-документа", view: "ПолеHTMLДокумента", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "pdf", label: "Поле PDF-документа", view: "ПолеPDFДокумента", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "chart", label: "Поле диаграммы", view: "ПолеДиаграммы", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "gantt", label: "Поле диаграммы Ганта", view: "ПолеДиаграммыГанта", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "dendrogram", label: "Поле дендрограммы", view: "ПолеДендрограммы", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "geo", label: "Поле географической схемы", view: "ПолеГеографическойСхемы", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "schema", label: "Поле графической схемы", view: "ПолеГрафическойСхемы", canvas: "stub", icon: "stub" },
    { group: "Поля", id: "planner", label: "Поле планировщика", view: "ПолеПланировщика", canvas: "stub", icon: "stub" },
    { group: "Группы", id: "group", label: "Обычная группа", view: "ОбычнаяГруппа", canvas: "group", icon: "group" },
    { group: "Группы", id: "commands", label: "Командная панель", view: "КоманднаяПанель", canvas: "commands", icon: "commands" },
    { group: "Группы", id: "pages", label: "Страницы", view: "Страницы", canvas: "pages", icon: "pages" },
    { group: "Группы", id: "page", label: "Страница", view: "Страница", canvas: "page", icon: "page" },
    { group: "Группы", id: "buttonGroup", label: "Группа кнопок", view: "ГруппаКнопок", canvas: "buttonGroup", icon: "buttons" },
    { group: "Группы", id: "columnGroup", label: "Группа колонок", view: "ГруппаКолонок", canvas: "columnGroup", icon: "columns" },
    { group: "Группы", id: "popup", label: "Подменю", view: "Подменю", canvas: "popup", icon: "popup" },
    { group: "Группы", id: "context", label: "Контекстное меню", view: "КонтекстноеМеню", canvas: "context", icon: "context" },
    { group: "Кнопки", id: "button", label: "Обычная кнопка", view: "ОбычнаяКнопка", canvas: "button", icon: "button" },
    { group: "Кнопки", id: "commandButton", label: "Кнопка командной панели", view: "КнопкаКоманднойПанели", canvas: "commandButton", icon: "button" },
    { group: "Кнопки", id: "hyperlink", label: "Гиперссылка", view: "Гиперссылка", canvas: "hyperlink", icon: "link" },
    { group: "Кнопки", id: "commandHyperlink", label: "Гиперссылка командной панели", view: "ГиперссылкаКоманднойПанели", canvas: "commandHyperlink", icon: "link" },
    { group: "Таблица", id: "table", label: "Таблица", view: "ТаблицаФормы", canvas: "table", icon: "table" },
    { group: "Декорации", id: "decorationLabel", label: "Декорация-надпись", view: "Надпись", canvas: "label", icon: "label" },
    { group: "Декорации", id: "decorationPicture", label: "Декорация-картинка", view: "Картинка", canvas: "decorationPicture", icon: "picture" },
    { group: "Дополнения", id: "search", label: "Строка поиска", view: "ОтображениеСтрокиПоиска", canvas: "search", icon: "search" },
    { group: "Дополнения", id: "searchControl", label: "Управление поиском", view: "УправлениеПоиском", canvas: "searchControl", icon: "search" },
    { group: "Дополнения", id: "viewStatus", label: "Состояние просмотра", view: "ОтображениеСостоянияПросмотра", canvas: "viewStatus", icon: "status" }
  ];

  var TYPES = {};
  CATALOG.forEach(function (item) {
    TYPES[item.id] = item;
  });

  var CONTAINERS = {
    group: true,
    commands: true,
    pages: true,
    page: true,
    buttonGroup: true,
    columnGroup: true,
    popup: true,
    context: true,
    table: true
  };

  var FLOW_TYPES = {
    group: true,
    commands: true,
    pages: true,
    page: true,
    buttonGroup: true,
    columnGroup: true,
    popup: true,
    table: true
  };

  var CHAR_PX = 8;
  var NUDGE_LARGE = 10;

  var frameCount = 0;
  var pageCount = 0;
  var zoom = 1;
  var CANVAS_MIN = -5000;
  var CANVAS_MAX = 5000;
  var CANVAS_SIZE = CANVAS_MAX - CANVAS_MIN;

  function canvasOffset(value) {
    return value - CANVAS_MIN;
  }

  function clampCanvas(value) {
    if (value < CANVAS_MIN) return CANVAS_MIN;
    if (value > CANVAS_MAX) return CANVAS_MAX;
    return value;
  }

  function nextFrameOrigin(page) {
    var gap = 28;
    var x = 0;
    for (var i = 0; i < page.frames.length; i += 1) {
      var frame = page.frames[i];
      x = Math.max(x, frame.x + frame.width + gap);
    }
    return { x: x, y: 0 };
  }

  var CANVAS_CAPTION = "1С:Проектирование интерфейсов";

  function stockFormTitle(title) {
    return title === "Новая форма" || /^Новая форма \d+$/.test(String(title || ""));
  }

  function settleFormTitles(list) {
    (list || []).forEach(function (page) {
      (page.frames || []).forEach(function (frame) {
        if (frame && frame.type === "frame" && stockFormTitle(frame.title)) frame.title = CANVAS_CAPTION;
      });
    });
  }

  function createFrame(page) {
    frameCount += 1;
    var origin = nextFrameOrigin(page);
    return {
      id: "frame-" + frameCount,
      type: "frame",
      name: "Форма" + frameCount,
      title: CANVAS_CAPTION,
      view: "Управляемая форма",
      x: origin.x,
      y: origin.y,
      width: 360,
      height: 420,
      children: [],
      guides: [],
      guideStyle: { color: "#1f4b99", thickness: 1 },
      gridOverlays: defaultGridOverlays(),
      layout: { kind: "columns", count: 3, gap: 16 },
      client: "desktop"
    };
  }

  function createPage() {
    pageCount += 1;
    var page = {
      id: "board-" + pageCount,
      title: "Страница " + pageCount,
      frames: [],
      sections: [],
      comments: []
    };
    page.frames.push(createFrame(page));
    return page;
  }

  var pages = [createPage()];
  var currentPageId = pages[0].id;
  var selectedId = pages[0].frames[0].id;
  var selectedIds = [selectedId];
  var historyPast = [];
  var historyFuture = [];
  var historyMute = false;
  var statusNote = "";
  var fragments = [];
  var showRulers = false;
  var showLayout = false;
  var previewOn = false;
  var previewReturnId = null;
  var laterTool = null;
  var linkFromId = null;
  var inspectorOn = false;
  var styleClip = null;
  var activeCommentId = null;
  var guideDrag = null;
  var selectedGuide = null;
  var guidesCollapsed = false;
  var gridCollapsed = false;
  var gridBodyKey = "";
  var peerCursors = {};
  var peerStamp = 0;
  var saveTimer = null;
  var clipboard = [];
  var dupLink = null;
  var spaceHold = null;
  var layerQuery = "";
  var layerFold = {};
  var menuPoint = null;
  var propHist = false;
  var nextSerial = 1;
  var nameCount = {};

  var viewport = document.getElementById("canvas-viewport");
  var scaler = document.getElementById("canvas-scaler");
  var stage = document.getElementById("canvas-stage");
  var layerTree = document.getElementById("layer-tree");
  var layerSearch = document.getElementById("layer-search");
  if (layerSearch) {
    layerSearch.addEventListener("input", function () {
      layerQuery = layerSearch.value;
      renderLayers();
      markSelection();
    });
  }
  var pageList = document.getElementById("page-list");
  var propertiesMount = document.getElementById("properties-mount");
  var statusCanvas = document.getElementById("status-canvas");
  var statusCount = document.getElementById("status-count");
  var paletteMount = document.getElementById("palette-mount");
  var docName = document.getElementById("doc-name");
  var zoomLabel = document.getElementById("zoom-label");

  viewport.addEventListener("click", function (event) {
    if (Date.now() < ignoreClickUntil) return;
    if (event.target.closest(".canvas-float")) return;
    if (event.target.closest(".user-guide")) return;
    if (selectedGuide) selectedGuide = null;
    var pin = event.target.closest("[data-comment]");
    if (pin) {
      activeCommentId = pin.getAttribute("data-comment");
      renderProperties();
      return;
    }
    if (laterTool === "comment") {
      placeComment(event);
      return;
    }
    if (laterTool === "link") {
      placeLink(event);
      return;
    }
    if (previewOn) {
      var tab = event.target.closest(".tab[data-id]");
      if (tab) {
        select(tab.getAttribute("data-id"));
        return;
      }
      var linked = event.target.closest(".control");
      if (linked) followLink(findNode(linked.getAttribute("data-id")));
      return;
    }
    if (canvasTool === "hand" || canvasTool === "zoom") return;
    if (event.target.closest(".resize-handle")) return;
    var toggle = event.target.closest("[data-toggle-group]");
    if (toggle) {
      var group = findNode(toggle.getAttribute("data-toggle-group"));
      if (group) {
        remember();
        if (group.behavior === "popup") group.open = group.open !== true ? true : false;
        else group.open = group.open === false;
        render();
      }
      return;
    }
    var node = event.target.closest("[data-id]");
    if (node && viewport.contains(node)) {
      select(node.getAttribute("data-id"), event.shiftKey ? "toggle" : "replace");
      return;
    }
    var frame = frameContaining(selectedId) || currentPage().frames[0];
    if (frame) select(frame.id);
  });

  viewport.addEventListener("keydown", function (event) {
    if (event.key !== "Enter" && event.key !== " ") return;
    var node = event.target.closest("[data-id]");
    if (!node || !viewport.contains(node)) return;
    event.preventDefault();
    select(node.getAttribute("data-id"));
  });

  viewport.addEventListener(
    "wheel",
    function (event) {
      event.preventDefault();
      if (!event.ctrlKey) {
        panY -= event.deltaY;
        applyZoom();
        if (altHeld) renderMeasures();
        return;
      }
      if (!event.deltaY) return;
      var direction = event.deltaY > 0 ? -1 : 1;
      setZoomAt(zoom + direction * 0.1, event.clientX, event.clientY);
    },
    { passive: false }
  );

  var skipLayerClick = false;
  var layerDrag = null;

  layerTree.addEventListener("click", function (event) {
    if (skipLayerClick) {
      skipLayerClick = false;
      return;
    }
    var fold = event.target.closest("[data-layer-fold]");
    if (fold) {
      var foldId = fold.getAttribute("data-layer-fold");
      layerFold[foldId] = !layerFold[foldId];
      renderLayers();
      markSelection();
      return;
    }
    var eye = event.target.closest("[data-layer-eye]");
    if (eye) {
      var eyeNode = findNode(eye.getAttribute("data-layer-eye"));
      if (!eyeNode) return;
      remember();
      eyeNode.visible = eyeNode.visible === false;
      render();
      return;
    }
    var lock = event.target.closest("[data-layer-lock]");
    if (lock) {
      var lockNode = findNode(lock.getAttribute("data-layer-lock"));
      if (!lockNode) return;
      remember();
      lockNode.locked = !lockNode.locked;
      render();
      return;
    }
    var row = event.target.closest(".layer-item");
    if (!row) return;
    select(row.getAttribute("data-id"), event.shiftKey ? "toggle" : "replace");
  });

  layerTree.addEventListener("dblclick", function (event) {
    if (event.target.closest("[data-layer-fold], [data-layer-eye], [data-layer-lock]")) return;
    var row = event.target.closest(".layer-item");
    if (!row) return;
    var node = findNode(row.getAttribute("data-id"));
    var title = row.querySelector(".layer-title") || row;
    if (node) startInlineEdit(node, "name", title);
  });

  layerTree.addEventListener("pointerdown", function (event) {
    if (event.button !== 0 || previewOn) return;
    if (event.target.closest("[data-layer-fold], [data-layer-eye], [data-layer-lock]")) return;
    var row = event.target.closest(".layer-item");
    if (!row || !layerTree.contains(row)) return;
    var id = row.getAttribute("data-id");
    if (!id) return;
    if (selectedIds.indexOf(id) < 0) {
      selectedIds = [id];
      selectedId = id;
    }
    layerDrag = {
      id: event.pointerId,
      startY: event.clientY,
      moved: false,
      nodeId: id
    };
  });

  window.addEventListener("pointermove", function (event) {
    if (!layerDrag || event.pointerId !== layerDrag.id) return;
    if (!layerDrag.moved && Math.abs(event.clientY - layerDrag.startY) <= 4) return;
    layerDrag.moved = true;
    skipLayerClick = true;
    var nodes = selectionList().filter(function (node) { return node.type !== "frame"; });
    if (!nodes.length) return;
    var over = document.elementFromPoint(event.clientX, event.clientY);
    var row = over && over.closest ? over.closest(".layer-item") : null;
    var hint = row ? findNode(row.getAttribute("data-id")) : null;
    var sample = nodes[0];
    var start = hint && (CONTAINERS[hint.type] || hint.type === "frame") ? hint : hint ? parentOfNode(hint.id) || hint : null;
    var frame = hint ? (hint.type === "frame" ? hint : frameContaining(hint.id)) : null;
    var parent = nearestLegalParent(sample.type, start, frame);
    var target;
    if (!parent) {
      target = { parent: start || frame, reason: adoptReason(sample.type, start || frame) || "Нет законного родителя", visibleIndex: 0 };
    } else {
      var visibleIndex = (parent.children || []).length;
      if (hint && parentOfNode(hint.id) && parentOfNode(hint.id).id === parent.id) {
        var kids = visibleKids(parent, nodes.map(function (node) { return node.id; }));
        for (var i = 0; i < kids.length; i += 1) {
          if (kids[i].id === hint.id) {
            var hintRow = layerTree.querySelector('.layer-item[data-id="' + hint.id + '"]');
            var rect = hintRow ? hintRow.getBoundingClientRect() : null;
            visibleIndex = rect && event.clientY > rect.top + rect.height / 2 ? i + 1 : i;
            break;
          }
        }
      }
      var blocked = null;
      nodes.forEach(function (node) {
        var why = canMoveInto(node, parent);
        if (why && !blocked) blocked = why;
      });
      target = { parent: parent, reason: blocked, visibleIndex: visibleIndex };
    }
    layerDrag.drop = target;
    clearDropHint();
    if (row) row.classList.add(target.reason ? "is-drop-bad" : "is-drop");
    if (target.parent) {
      var host = layerTree.querySelector('.layer-item[data-id="' + target.parent.id + '"]');
      if (host) host.classList.add(target.reason ? "is-drop-bad" : "is-drop");
    }
    if (statusCanvas) {
      statusCanvas.textContent = target.reason || ("Вставить в «" + parentKindLabel(target.parent) + "»");
    }
  });

  window.addEventListener("pointerup", function (event) {
    if (!layerDrag || event.pointerId !== layerDrag.id) return;
    var drag = layerDrag;
    layerDrag = null;
    clearDropHint();
    if (!drag.moved || !drag.drop) return;
    skipLayerClick = true;
    var nodes = selectionList().filter(function (node) { return node.type !== "frame"; });
    if (!nodes.length) return;
    if (drag.drop.reason || !drag.drop.parent) {
      statusNote = drag.drop.reason || "Нет законного родителя";
      render();
      return;
    }
    remember();
    adoptMany(nodes, drag.drop.parent, drag.drop.visibleIndex);
    render();
  });

  function currentPage() {
    for (var i = 0; i < pages.length; i += 1) {
      if (pages[i].id === currentPageId) return pages[i];
    }
    return pages[0];
  }

  function pageById(id) {
    for (var i = 0; i < pages.length; i += 1) {
      if (pages[i].id === id) return pages[i];
    }
    return null;
  }

  function findInTree(id, node) {
    if (!node) return null;
    if (node.id === id) return node;
    var children = node.children || [];
    for (var i = 0; i < children.length; i += 1) {
      var found = findInTree(id, children[i]);
      if (found) return found;
    }
    return null;
  }

  function findNode(id) {
    for (var p = 0; p < pages.length; p += 1) {
      if (pages[p].id === id) return pages[p];
      for (var f = 0; f < pages[p].frames.length; f += 1) {
        var found = findInTree(id, pages[p].frames[f]);
        if (found) return found;
      }
    }
    return null;
  }

  function frameContaining(id) {
    for (var p = 0; p < pages.length; p += 1) {
      for (var f = 0; f < pages[p].frames.length; f += 1) {
        var frame = pages[p].frames[f];
        if (containsId(frame, id)) return frame;
      }
    }
    return null;
  }

  function selectionOnPage(page) {
    for (var i = 0; i < page.frames.length; i += 1) {
      if (containsId(page.frames[i], selectedId)) return true;
    }
    return false;
  }

  function containsId(node, id) {
    if (node.id === id) return true;
    for (var i = 0; i < node.children.length; i += 1) {
      if (containsId(node.children[i], id)) return true;
    }
    return false;
  }

  function parentForNewItem() {
    var selected = findNode(selectedId);
    var frame = frameContaining(selectedId);
    if (!frame) return null;
    if (selected && selected.type === "frame") return selected;
    if (selected && CONTAINERS[selected.type]) return selected;
    return frame;
  }

  function typeLabel(type) {
    if (type === "frame") return "Форма";
    var spec = TYPES[type];
    return spec ? spec.label : String(type || "элемент");
  }

  function parentKindLabel(parent) {
    if (!parent) return "контейнер";
    if (parent.type === "frame") return "Форма";
    return typeLabel(parent.type);
  }

  function adoptReason(childType, parent) {
    if (!childType) return "Неизвестный вид элемента";
    if (!parent) return "Нет родителя для вставки";
    if (childType === "frame") return "Форма живёт на странице полотна, не внутри элемента";
    if (childType === "context") return "Контекстное меню задаётся свойством владельца и на холсте не ставится";
    var parentType = parent.type;
    if (childType === "page") {
      return parentType === "pages" ? null : "Страница встаёт только внутрь группы «Страницы»";
    }
    if (childType === "columnGroup") {
      return parentType === "table" || parentType === "columnGroup"
        ? null
        : "Группа колонок встаёт в таблицу или в другую группу колонок";
    }
    if (childType === "popup") {
      return parentType === "commands" || parentType === "buttonGroup" || parentType === "popup"
        ? null
        : "Подменю встаёт в командную панель, группу кнопок или другое подменю";
    }
    if (childType === "commandButton" || childType === "commandHyperlink") {
      return parentType === "commands" || parentType === "buttonGroup" || parentType === "popup"
        ? null
        : "Кнопка командной панели встаёт в командную панель, группу кнопок или подменю";
    }
    if (childType === "search" || childType === "searchControl") {
      return parentType === "table" ? null : "Строка поиска и управление поиском встают в таблицу";
    }
    if (childType === "viewStatus") {
      return parentType === "table" || parentType === "pdf"
        ? null
        : "Состояние просмотра встаёт в таблицу или в поле PDF";
    }
    if (parentType === "pages") return "В «Страницы» встаёт только страница формы";
    if (parentType === "table") return "В таблицу встаёт группа колонок, строка поиска или состояние просмотра";
    if (parentType === "columnGroup") return "Группа колонок принимает только другую группу колонок";
    if (parentType === "commands" || parentType === "buttonGroup" || parentType === "popup") {
      if (childType === "button" || childType === "hyperlink" || childType === "buttonGroup") return null;
      return "В «" + parentKindLabel(parent) + "» этот вид не встаёт";
    }
    if (parentType === "frame" || parentType === "group" || parentType === "page") return null;
    return "Нельзя вложить «" + typeLabel(childType) + "» в «" + parentKindLabel(parent) + "»";
  }

  function canMoveInto(node, parent) {
    if (!node || !parent) return "Нет родителя для вставки";
    if (node.id === parent.id) return "Нельзя вложить элемент в себя";
    if (containsId(node, parent.id)) return "Нельзя вложить родителя в своего ребёнка";
    return adoptReason(node.type, parent);
  }

  function isFlowParent(node) {
    return !!(node && FLOW_TYPES[node.type]);
  }

  function isFlowChild(node) {
    if (!node || node.type === "frame") return false;
    var parent = parentOfNode(node.id);
    return !!(parent && parent.type !== "frame" && FLOW_TYPES[parent.type]);
  }

  function groupingOf(node) {
    if (!node) return "vertical";
    if (node.grouping === "horizontal" || node.grouping === "cell" || node.grouping === "vertical") return node.grouping;
    if (node.type === "commands" || node.type === "buttonGroup") return "horizontal";
    return "vertical";
  }

  function defaultGrouping(type) {
    return type === "commands" || type === "buttonGroup" ? "horizontal" : "vertical";
  }

  function isLocked(node) {
    if (!node) return false;
    if (node.locked) return true;
    if (node.type === "frame") return false;
    var cur = parentOfNode(node.id);
    while (cur && !cur.frames) {
      if (cur.type === "frame") return false;
      if (cur.locked) return true;
      cur = parentOfNode(cur.id);
    }
    return false;
  }

  function identValid(name) {
    return /^[A-Za-zА-Яа-яЁё_][A-Za-zА-Яа-яЁё0-9_]*$/.test(String(name || ""));
  }

  function nameTaken(node, name) {
    var frame = node && node.type === "frame" ? node : frameContaining(node && node.id);
    if (!frame) return false;
    var found = false;
    function walk(item) {
      if (!item) return;
      if (item.id !== node.id && item.name === name) found = true;
      (item.children || []).forEach(walk);
    }
    walk(frame);
    return found;
  }

  function applyElementName(node, value) {
    var name = String(value || "").trim();
    if (!identValid(name)) return "Имя: буква или «_», далее буквы, цифры и «_»";
    if (nameTaken(node, name)) return "Имя «" + name + "» уже есть на форме";
    node.name = name;
    return null;
  }

  function childrenAlignClass(node) {
    var grouping = groupingOf(node);
    var cls = "";
    var h = node.hAlign || "left";
    var v = node.vAlign || "top";
    var main = grouping === "horizontal" ? h : v;
    var cross = grouping === "horizontal" ? v : h;
    if (node.mainAlign === "between") cls += " is-main-between";
    else if (main === "center" || main === "middle") cls += " is-main-center";
    else if (main === "right" || main === "bottom" || main === "end") cls += " is-main-end";
    if (cross === "center" || cross === "middle") cls += " is-cross-center";
    else if (cross === "right" || cross === "bottom" || cross === "end") cls += " is-cross-end";
    if (node.throughAlign === "use") cls += " is-through";
    return cls;
  }

  function groupClass(node) {
    var cls = "control-group";
    var display = node.display || "normal";
    if (display === "none") cls += " is-display-none";
    else if (display === "weak") cls += " is-display-weak";
    else if (display === "strong") cls += " is-display-strong";
    if (node.throughAlign === "use") cls += " is-through";
    if (node.behavior === "collapsible" && node.open === false) cls += " is-collapsed-group";
    if (node.behavior === "popup" && node.open !== true) cls += " is-collapsed-group";
    return cls;
  }

  function groupHeadHtml(node) {
    var showTitle = node.showTitle !== false && node.display !== "none";
    var toggle = "";
    if (node.behavior === "collapsible" || node.behavior === "popup") {
      var closed = node.behavior === "popup" ? node.open !== true : node.open === false;
      toggle =
        '<button type="button" class="group-toggle" data-toggle-group="' +
        node.id +
        '" aria-expanded="' +
        (closed ? "false" : "true") +
        '" aria-label="' +
        (closed ? "Развернуть группу" : "Свернуть группу") +
        '">' +
        (closed ? "▸" : "▾") +
        "</button>";
    }
    if (!showTitle && !toggle) return "";
    return '<div class="group-head">' + toggle + (showTitle ? titleHtml(node) : "") + "</div>";
  }

  function groupCollapsed(node) {
    if (!node) return false;
    if (node.behavior === "collapsible") return node.open === false;
    if (node.behavior === "popup") return node.open !== true;
    return false;
  }

  function usesCharWidth(node) {
    return !!(node && node.type === "input");
  }

  function charWidthOf(node) {
    if (typeof node.widthChars === "number") return Math.max(1, Math.round(node.widthChars));
    return Math.max(1, Math.round(nodeSize(node).w / CHAR_PX));
  }

  function applyCharWidth(node, chars) {
    var value = Math.max(1, Math.round(chars));
    node.widthChars = value;
    node.width = value * CHAR_PX;
  }

  function hostElement(node) {
    if (!node) return null;
    if (node.type === "frame") return stage.querySelector('.form-sheet[data-id="' + node.id + '"]');
    return stage.querySelector('.control[data-id="' + node.id + '"]');
  }

  function dropBody(node) {
    if (!node) return null;
    if (node.type === "frame") {
      var sheet = hostElement(node);
      return sheet ? sheet.querySelector(".form-sheet-body") : null;
    }
    return hostElement(node);
  }

  function nearestLegalParent(childType, hint, frameFallback) {
    var node = hint;
    while (node) {
      if (!adoptReason(childType, node)) return node;
      if (node.type === "frame") break;
      node = parentOfNode(node.id);
    }
    if (frameFallback && !adoptReason(childType, frameFallback)) return frameFallback;
    return null;
  }

  function nodeFromPoint(clientX, clientY, ignoreIds) {
    var ignore = ignoreIds || [];
    var stacked = document.elementsFromPoint ? document.elementsFromPoint(clientX, clientY) : [document.elementFromPoint(clientX, clientY)];
    for (var i = 0; i < stacked.length; i += 1) {
      var start = stacked[i];
      if (!start || !start.closest) continue;
      var hit = start.closest("[data-id]");
      if (!hit || !stage.contains(hit)) continue;
      var node = findNode(hit.getAttribute("data-id"));
      if (!node) continue;
      var skip = false;
      for (var k = 0; k < ignore.length; k += 1) {
        var moving = findNode(ignore[k]);
        if (moving && (moving.id === node.id || containsId(moving, node.id))) skip = true;
      }
      if (skip) continue;
      return node;
    }
    return null;
  }

  function localPointInParent(parent, clientX, clientY) {
    var el = dropBody(parent);
    if (!el) return { x: 0, y: 0 };
    var rect = el.getBoundingClientRect();
    return {
      x: Math.max(0, Math.round((clientX - rect.left) / zoom)),
      y: Math.max(0, Math.round((clientY - rect.top) / zoom))
    };
  }

  function rowDirection(parent) {
    if (parent && parent.type === "pages") return parent.pagesDisplay !== "left" && parent.pagesDisplay !== "right";
    return groupingOf(parent) === "horizontal";
  }

  function visibleKids(parent, ignoreIds) {
    var ignore = ignoreIds || [];
    return (parent.children || []).filter(function (child) {
      return ignore.indexOf(child.id) < 0;
    });
  }

  function insertIndexAtPoint(parent, clientX, clientY, ignoreIds) {
    var kids = visibleKids(parent, ignoreIds);
    if (!kids.length) return 0;
    var horizontal = rowDirection(parent);
    for (var i = 0; i < kids.length; i += 1) {
      var el = hostElement(kids[i]);
      if (!el) continue;
      var rect = el.getBoundingClientRect();
      var mid = horizontal ? rect.left + rect.width / 2 : rect.top + rect.height / 2;
      if ((horizontal ? clientX : clientY) < mid) return i;
    }
    return kids.length;
  }

  function absoluteInsertIndex(parent, visibleIndex, ignoreIds) {
    var ignore = ignoreIds || [];
    var seen = 0;
    var list = parent.children || [];
    for (var i = 0; i < list.length; i += 1) {
      if (ignore.indexOf(list[i].id) >= 0) continue;
      if (seen === visibleIndex) return i;
      seen += 1;
    }
    return list.length;
  }

  function clearDropHint() {
    stage.querySelectorAll(".is-drop, .is-drop-bad").forEach(function (el) {
      el.classList.remove("is-drop");
      el.classList.remove("is-drop-bad");
    });
    layerTree.querySelectorAll(".is-drop, .is-drop-bad").forEach(function (el) {
      el.classList.remove("is-drop");
      el.classList.remove("is-drop-bad");
    });
    var line = document.getElementById("insert-line");
    if (line) {
      line.hidden = true;
      line.style.cssText = "";
    }
  }

  function paintInsertLine(parent, visibleIndex, ignoreIds) {
    var line = document.getElementById("insert-line");
    var host = dropBody(parent) || hostElement(parent);
    if (!line || !host) return;
    var kids = visibleKids(parent, ignoreIds);
    var canvasRect = document.getElementById("canvas").getBoundingClientRect();
    var hostRect = host.getBoundingClientRect();
    var horizontal = rowDirection(parent);
    var before = visibleIndex > 0 ? hostElement(kids[visibleIndex - 1]) : null;
    var after = visibleIndex < kids.length ? hostElement(kids[visibleIndex]) : null;
    line.hidden = false;
    if (horizontal) {
      var x = hostRect.left + 8;
      if (before && after) x = (before.getBoundingClientRect().right + after.getBoundingClientRect().left) / 2;
      else if (before) x = before.getBoundingClientRect().right + 2;
      else if (after) x = after.getBoundingClientRect().left - 2;
      line.style.left = x - canvasRect.left + "px";
      line.style.top = hostRect.top - canvasRect.top + "px";
      line.style.width = "2px";
      line.style.height = Math.max(12, hostRect.height) + "px";
    } else {
      var y = hostRect.top + 8;
      if (before && after) y = (before.getBoundingClientRect().bottom + after.getBoundingClientRect().top) / 2;
      else if (before) y = before.getBoundingClientRect().bottom + 2;
      else if (after) y = after.getBoundingClientRect().top - 2;
      line.style.left = hostRect.left - canvasRect.left + "px";
      line.style.top = y - canvasRect.top + "px";
      line.style.width = Math.max(12, hostRect.width) + "px";
      line.style.height = "2px";
    }
  }

  function dropTargetAt(clientX, clientY, childType, ignoreIds) {
    var hint = nodeFromPoint(clientX, clientY, ignoreIds);
    var frame = hint
      ? hint.type === "frame"
        ? hint
        : frameContaining(hint.id)
      : frameUnderWorld(worldPoint(clientX, clientY));
    var start = hint && (CONTAINERS[hint.type] || hint.type === "frame" || hint.type === "table" || hint.type === "pdf")
      ? hint
      : hint
        ? parentOfNode(hint.id) || hint
        : frame;
    var parent = nearestLegalParent(childType, start, frame);
    var reason = parent ? null : adoptReason(childType, start || frame);
    if (!parent) {
      return { parent: start || frame || null, reason: reason || "Нет законного родителя", index: 0, visibleIndex: 0 };
    }
    var visibleIndex = isFlowParent(parent) ? insertIndexAtPoint(parent, clientX, clientY, ignoreIds) : (parent.children || []).length;
    return {
      parent: parent,
      reason: null,
      visibleIndex: visibleIndex,
      index: isFlowParent(parent) ? absoluteInsertIndex(parent, visibleIndex, ignoreIds) : (parent.children || []).length
    };
  }

  function paintDropHint(target, ignoreIds) {
    clearDropHint();
    if (!target || !target.parent) return;
    var el = hostElement(target.parent);
    if (el) el.classList.add(target.reason ? "is-drop-bad" : "is-drop");
    if (!target.reason && isFlowParent(target.parent)) paintInsertLine(target.parent, target.visibleIndex, ignoreIds);
    if (statusCanvas) {
      statusCanvas.textContent = target.reason
        ? target.reason
        : "Вставить в «" + parentKindLabel(target.parent) + "»";
    }
  }

  function siblingList(node) {
    if (!node) return [];
    if (node.type === "frame") {
      var located = pageOfFrame(node.id);
      return located ? located.page.frames : [];
    }
    var parent = parentOfNode(node.id);
    return parent && parent.children ? parent.children : [];
  }

  function reorderInList(list, ids, goal) {
    if (!list || !ids.length) return false;
    var moving = [];
    var rest = [];
    var firstMoving = -1;
    list.forEach(function (item, index) {
      if (ids.indexOf(item.id) >= 0) {
        if (firstMoving < 0) firstMoving = index;
        moving.push(item);
      } else rest.push(item);
    });
    if (!moving.length || firstMoving < 0) return false;
    var restBefore = 0;
    for (var i = 0; i < firstMoving; i += 1) {
      if (ids.indexOf(list[i].id) < 0) restBefore += 1;
    }
    var insertAt = goal === "start" ? 0 : goal === "end" ? rest.length : restBefore + goal;
    if (insertAt < 0 || insertAt > rest.length) return false;
    var next = rest.slice(0, insertAt).concat(moving, rest.slice(insertAt));
    var same = next.length === list.length;
    if (same) {
      for (var n = 0; n < next.length; n += 1) if (next[n].id !== list[n].id) same = false;
    }
    if (same) return false;
    list.length = 0;
    for (var p = 0; p < next.length; p += 1) list.push(next[p]);
    return true;
  }

  function moveSelectionOrder(goal) {
    var nodes = selectionList();
    if (!nodes.length) return;
    var groups = [];
    nodes.forEach(function (node) {
      var located = node.type === "frame" ? pageOfFrame(node.id) : null;
      var parent = node.type === "frame" ? null : parentOfNode(node.id);
      var key = located ? "page:" + located.page.id : parent ? parent.id : "";
      var group = null;
      for (var i = 0; i < groups.length; i += 1) if (groups[i].key === key) group = groups[i];
      if (!group) {
        group = {
          key: key,
          list: located ? located.page.frames : parent && parent.children,
          ids: []
        };
        groups.push(group);
      }
      group.ids.push(node.id);
    });
    var would = groups.some(function (group) {
      if (!group.list) return false;
      var copy = group.list.slice();
      return reorderInList(copy, group.ids, goal);
    });
    if (!would) return;
    remember();
    groups.forEach(function (group) {
      if (group.list) reorderInList(group.list, group.ids, goal);
    });
    statusNote = goal === "start" || goal === -1 ? "Порядок: раньше" : "Порядок: позже";
    render();
  }

  function nudgeSelection(event) {
    var nodes = selectionList();
    if (!nodes.length) return;
    var step = event.shiftKey ? NUDGE_LARGE : 1;
    var dx = 0;
    var dy = 0;
    if (event.key === "ArrowLeft") dx = -step;
    if (event.key === "ArrowRight") dx = step;
    if (event.key === "ArrowUp") dy = -step;
    if (event.key === "ArrowDown") dy = step;
    if (!dx && !dy) return;
    var parent = nodes[0].type === "frame" ? null : parentOfNode(nodes[0].id);
    var sameFlow = parent && isFlowParent(parent) && parent.type !== "frame" && nodes.every(function (node) {
      var owner = parentOfNode(node.id);
      return owner && owner.id === parent.id;
    });
    if (sameFlow && !event.altKey) {
      var horizontal = rowDirection(parent);
      var dir = horizontal ? dx : dy;
      if (!dir) return;
      moveSelectionOrder(dir > 0 ? 1 : -1);
      return;
    }
    var movable = nodes.filter(function (node) {
      if (isLocked(node)) return false;
      return node.type === "frame" || !isFlowChild(node);
    });
    if (!movable.length) return;
    if (event.altKey) {
      remember();
      duplicateSelection({ silent: true });
      movable = selectionList().filter(function (node) {
        return node.type === "frame" || !isFlowChild(node);
      });
    } else remember();
    movable.forEach(function (node) {
      if (node.type === "frame") {
        node.x = clampCanvas((node.x || 0) + dx);
        node.y = clampCanvas((node.y || 0) + dy);
      } else {
        node.x = Math.max(0, (node.x || 0) + dx);
        node.y = Math.max(0, (node.y || 0) + dy);
      }
    });
    render();
  }

  function showPage(pageId) {
    var page = null;
    for (var i = 0; i < pages.length; i += 1) {
      if (pages[i].id === pageId) page = pages[i];
    }
    if (!page) return;
    currentPageId = page.id;
    var allowed = [];
    page.frames.forEach(function (frame) {
      function walk(item) {
        allowed.push(item.id);
        (item.children || []).forEach(walk);
      }
      walk(frame);
    });
    var kept = selectedIds.filter(function (id) {
      return allowed.indexOf(id) !== -1;
    });
    if (!kept.length) focusSelection(page.frames.length ? page.frames[0].id : null);
    else {
      selectedIds = kept;
      if (kept.indexOf(selectedId) < 0) selectedId = kept[kept.length - 1];
    }
    frameCamera();
    render();
  }

  function deletePage(pageId) {
    if (pages.length <= 1) return;
    remember();
    var index = -1;
    for (var i = 0; i < pages.length; i += 1) {
      if (pages[i].id === pageId) index = i;
    }
    if (index < 0) return;
    var removed = pages[index];
    pages.splice(index, 1);
    if (currentPageId === removed.id) {
      var next = pages[Math.min(index, pages.length - 1)];
      currentPageId = next.id;
      focusSelection(next.frames.length ? next.frames[0].id : null);
      frameCamera();
    }
    render();
  }

  function startRename(pageId) {
    var page = pageById(pageId);
    if (!page) return;
    if (currentPageId !== pageId) showPage(pageId);
    if (pageList.querySelector(".page-title-input")) return;
    var button = pageList.querySelector('.page-item[data-page="' + pageId + '"]');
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

  function addPage() {
    remember();
    var page = createPage();
    pages.push(page);
    currentPageId = page.id;
    focusSelection(page.frames[0].id);
    frameCamera();
    render();
  }

  function addFrame() {
    remember();
    var page = currentPage();
    var frame = createFrame(page);
    page.frames.push(frame);
    focusSelection(frame.id);
    render();
    var sheet = stage.querySelector('.form-sheet[data-id="' + frame.id + '"]');
    if (sheet && sheet.scrollIntoView) sheet.scrollIntoView({ inline: "nearest", block: "nearest" });
  }

  function parentOfNode(id) {
    function walk(node) {
      var children = node.children || [];
      for (var i = 0; i < children.length; i += 1) {
        if (children[i].id === id) return node;
        var found = walk(children[i]);
        if (found) return found;
      }
      return null;
    }
    for (var p = 0; p < pages.length; p += 1) {
      for (var f = 0; f < pages[p].frames.length; f += 1) {
        var found = walk(pages[p].frames[f]);
        if (found) return found;
      }
    }
    return null;
  }

  function isTyping(event) {
    function field(el) {
      if (!el || !el.tagName) return false;
      return el.tagName === "INPUT" || el.tagName === "TEXTAREA" || el.isContentEditable;
    }
    return field(event.target) || field(document.activeElement);
  }

  function focusSelection(id) {
    selectedId = id || null;
    selectedIds = selectedId ? [selectedId] : [];
  }

  function selectionList() {
    return selectedIds
      .map(function (id) {
        return findNode(id);
      })
      .filter(function (node) {
        return node && !node.frames;
      });
  }

  function captureState() {
    return JSON.parse(
      JSON.stringify({
        pages: pages,
        selectedIds: selectedIds,
        selectedId: selectedId,
        currentPageId: currentPageId,
        nextSerial: nextSerial,
        nameCount: nameCount,
        frameCount: frameCount,
        pageCount: pageCount,
        fragments: fragments
      })
    );
  }

  function restoreState(state) {
    historyMute = true;
    pages = state.pages;
    selectedIds = state.selectedIds.slice();
    selectedId = state.selectedId;
    currentPageId = state.currentPageId;
    nextSerial = state.nextSerial;
    nameCount = state.nameCount;
    frameCount = state.frameCount;
    pageCount = state.pageCount;
    fragments = state.fragments || [];
    dropSections(pages);
    settleFormTitles(pages);
    settleCanvasChrome(pages);
    historyMute = false;
    render();
    updateHistoryButtons();
    scheduleSave();
  }

  function remember() {
    if (historyMute) return;
    historyPast.push(captureState());
    if (historyPast.length > 100) historyPast.shift();
    historyFuture = [];
    updateHistoryButtons();
    scheduleSave();
  }

  function undo() {
    if (!historyPast.length) return;
    historyFuture.push(captureState());
    restoreState(historyPast.pop());
    updateHistoryButtons();
  }

  function redo() {
    if (!historyFuture.length) return;
    historyPast.push(captureState());
    restoreState(historyFuture.pop());
    updateHistoryButtons();
  }

  function updateHistoryButtons() {
    var undoButton = document.getElementById("undo");
    var redoButton = document.getElementById("redo");
    if (undoButton) undoButton.disabled = !historyPast.length;
    if (redoButton) redoButton.disabled = !historyFuture.length;
  }

  function pageOfFrame(frameId) {
    for (var p = 0; p < pages.length; p += 1) {
      for (var f = 0; f < pages[p].frames.length; f += 1) {
        if (pages[p].frames[f].id === frameId) return { page: pages[p], index: f };
      }
    }
    return null;
  }

  function removeNode(id) {
    var node = findNode(id);
    if (!node || node.frames) return null;
    if (node.type === "frame") {
      var located = pageOfFrame(id);
      if (!located) return null;
      located.page.frames.splice(located.index, 1);
      return node;
    }
    var parent = parentOfNode(id);
    if (!parent || !parent.children) return null;
    var index = -1;
    for (var i = 0; i < parent.children.length; i += 1) {
      if (parent.children[i].id === id) index = i;
    }
    if (index < 0) return null;
    parent.children.splice(index, 1);
    return node;
  }

  function insertAfter(source, copy) {
    if (source.type === "frame") {
      var located = pageOfFrame(source.id);
      if (!located) return;
      located.page.frames.splice(located.index + 1, 0, copy);
      return;
    }
    var parent = parentOfNode(source.id);
    if (!parent) return;
    var index = -1;
    for (var i = 0; i < parent.children.length; i += 1) {
      if (parent.children[i].id === source.id) index = i;
    }
    if (index < 0) parent.children.push(copy);
    else parent.children.splice(index + 1, 0, copy);
  }

  function freshIdentity(node) {
    if (node.type === "frame") {
      frameCount += 1;
      node.id = "frame-" + frameCount;
      node.name = "Форма" + frameCount;
    } else if (TYPES[node.type]) {
      nameCount[node.type] = (nameCount[node.type] || 0) + 1;
      node.id = "el-" + nextSerial;
      nextSerial += 1;
      node.name = TYPES[node.type].view + nameCount[node.type];
    } else {
      node.id = "el-" + nextSerial;
      nextSerial += 1;
    }
    (node.children || []).forEach(freshIdentity);
  }

  function cloneNode(node) {
    var copy = JSON.parse(JSON.stringify(node));
    freshIdentity(copy);
    return copy;
  }

  function deleteSelectedObject() {
    var nodes = selectionList();
    if (!nodes.length) return;
    remember();
    var parentId = null;
    var primary = selectedId ? findNode(selectedId) : null;
    if (primary && primary.type !== "frame") {
      var parent = parentOfNode(primary.id);
      if (parent) parentId = parent.id;
    }
    nodes.sort(function (a, b) {
      return (b.type === "frame" ? 0 : 1) - (a.type === "frame" ? 0 : 1);
    });
    nodes.forEach(function (node) {
      removeNode(node.id);
    });
    if (parentId && findNode(parentId)) focusSelection(parentId);
    else {
      var page = currentPage();
      focusSelection(page.frames.length ? page.frames[0].id : null);
    }
    render();
  }

  function deleteSelectedFrame() {
    var frame = frameContaining(selectedId);
    if (!frame) return;
    remember();
    var page = currentPage();
    var index = -1;
    for (var i = 0; i < page.frames.length; i += 1) {
      if (page.frames[i].id === frame.id) index = i;
    }
    if (index < 0) return;
    page.frames.splice(index, 1);
    var next = page.frames[index] || page.frames[index - 1] || null;
    focusSelection(next ? next.id : null);
    render();
  }

  function setZoom(value) {
    var percent = Math.round(value * 100);
    if (percent < 10) percent = 10;
    if (percent > 400) percent = 400;
    zoom = percent / 100;
    applyZoom();
  }

  function setZoomAt(value, clientX, clientY) {
    var rect = stage.getBoundingClientRect();
    var localX = (clientX - rect.left) / zoom;
    var localY = (clientY - rect.top) / zoom;
    var previous = zoom;
    setZoom(value);
    if (zoom === previous) return;
    panX += localX * (previous - zoom);
    panY += localY * (previous - zoom);
    applyZoom();
    if (altHeld) renderMeasures();
  }

  var panX = -((-50) - CANVAS_MIN) * zoom;
  var panY = -((-50) - CANVAS_MIN) * zoom;

  function frameCamera() {
    panX = -((-50) - CANVAS_MIN) * zoom;
    panY = -((-50) - CANVAS_MIN) * zoom;
  }

  function clampPan() {
    var width = viewport.clientWidth;
    var height = viewport.clientHeight;
    var limitX = CANVAS_SIZE * zoom - width;
    var limitY = CANVAS_SIZE * zoom - height;
    if (limitX <= 0) panX = (width - CANVAS_SIZE * zoom) / 2;
    else {
      if (panX > 0) panX = 0;
      if (panX < -limitX) panX = -limitX;
    }
    if (limitY <= 0) panY = (height - CANVAS_SIZE * zoom) / 2;
    else {
      if (panY > 0) panY = 0;
      if (panY < -limitY) panY = -limitY;
    }
  }

  function applyZoom() {
    clampPan();
    stage.style.transform = "scale(" + zoom + ")";
    scaler.style.width = Math.ceil(stage.offsetWidth * zoom) + "px";
    scaler.style.height = Math.ceil(stage.offsetHeight * zoom) + "px";
    scaler.style.transform = "translate(" + panX + "px," + panY + "px)";
    if (zoomLabel) zoomLabel.textContent = Math.round(zoom * 100) + "%";
    drawRulers();
    syncGridScale();
  }

  var canvasTool = "cursor";
  var armedType = null;
  var altHeld = false;
  var measurePointer = null;
  var handDrag = null;
  var ignoreClickUntil = 0;

  function syncArmed() {
    var canvas = document.getElementById("canvas");
    if (!canvas) return;
    canvas.classList.toggle("is-armed", !!armedType);
    canvas.classList.toggle("is-hand", canvasTool === "hand" && !armedType);
    canvas.classList.toggle("is-cursor", canvasTool === "cursor" && !armedType);
    canvas.classList.toggle("is-zoom", canvasTool === "zoom" && !armedType);
    canvas.classList.toggle("is-zoom-out", canvasTool === "zoom" && !armedType && altHeld);
  }

  function releaseSpaceHand() {
    if (!spaceHold) return;
    canvasTool = spaceHold;
    spaceHold = null;
    if (handDrag) {
      handDrag = null;
      var canvas = document.getElementById("canvas");
      if (canvas) canvas.classList.remove("is-panning");
    }
    syncArmed();
    renderPalette();
    renderStatus();
  }

  function disarmTool() {
    spaceHold = null;
    laterTool = null;
    linkFromId = null;
    armedType = null;
    canvasTool = "cursor";
    activeDockGroup = null;
    clearDropHint();
    syncArmed();
    renderPalette();
    renderStatus();
  }

  function selectCanvasTool(name) {
    spaceHold = null;
    laterTool = null;
    linkFromId = null;
    canvasTool = name;
    armedType = null;
    activeDockGroup = null;
    clearDropHint();
    if (openDockGroup) closeDockMenu();
    else renderPalette();
    syncArmed();
    renderStatus();
  }

  function armTool(type) {
    if (!TYPES[type]) return;
    spaceHold = null;
    laterTool = null;
    linkFromId = null;
    armedType = type;
    canvasTool = null;
    activeDockGroup = TYPES[type].group;
    if (openDockGroup) closeDockMenu();
    else renderPalette();
    syncArmed();
    renderStatus();
  }

  function bodyPoint(event, body) {
    var rect = body.getBoundingClientRect();
    return {
      x: Math.round((event.clientX - rect.left) / zoom + body.scrollLeft),
      y: Math.round((event.clientY - rect.top) / zoom + body.scrollTop)
    };
  }

  function placeBox(drag, x, y) {
    var left = Math.min(drag.startX, x);
    var top = Math.min(drag.startY, y);
    var width = Math.abs(x - drag.startX);
    var height = Math.abs(y - drag.startY);
    if (left < 0) {
      width += left;
      left = 0;
    }
    if (top < 0) {
      height += top;
      top = 0;
    }
    return { x: left, y: top, width: Math.max(0, width), height: Math.max(0, height) };
  }

  function addElement(type, parent, x, y, width, height, index) {
    var spec = TYPES[type];
    if (!spec || !parent) return false;
    var reason = adoptReason(type, parent);
    if (reason) {
      statusNote = reason;
      renderStatus();
      return false;
    }
    remember();
    nameCount[type] = (nameCount[type] || 0) + 1;
    var number = nameCount[type];
    var element = {
      id: "el-" + nextSerial,
      type: type,
      canvas: spec.canvas,
      name: spec.view + number,
      title: number === 1 ? spec.label : spec.label + " " + number,
      view: spec.view,
      x: x,
      y: y,
      children: []
    };
    if (typeof width === "number") element.width = width;
    if (typeof height === "number") element.height = height;
    if (type === "input" && typeof width === "number") element.widthChars = Math.max(1, Math.round(width / CHAR_PX));
    if (FLOW_TYPES[type] || CONTAINERS[type]) {
      element.grouping = defaultGrouping(type);
      element.childGap = 8;
      element.stretchH = "auto";
      element.stretchV = "auto";
    }
    if (type === "group") {
      element.display = "normal";
      element.behavior = "usual";
      element.showTitle = true;
    }
    if (type === "checkbox") element.checkKind = "auto";
    if (type === "radio") element.radioKind = "auto";
    if (type === "input") element.multiline = false;
    if (type === "table") element.tableDisplay = "list";
    if (type === "pages") element.pagesDisplay = "top";
    nextSerial += 1;
    if (!parent.children) parent.children = [];
    if (typeof index === "number" && index >= 0 && index <= parent.children.length) parent.children.splice(index, 0, element);
    else parent.children.push(element);
    focusSelection(element.id);
    render();
    return true;
  }

  function unfoldAncestors(id) {
    var cur = id ? findNode(id) : null;
    while (cur && !cur.frames) {
      layerFold[cur.id] = false;
      if (cur.type === "frame") break;
      cur = parentOfNode(cur.id);
    }
  }

  function select(id, mode) {
    if (!id) {
      focusSelection(null);
      render();
      return;
    }
    if (!findNode(id)) return;
    unfoldAncestors(id);
    if (mode === "toggle") {
      var index = selectedIds.indexOf(id);
      if (index >= 0) selectedIds.splice(index, 1);
      else selectedIds.push(id);
      selectedId = selectedIds.length ? selectedIds[selectedIds.length - 1] : null;
    } else if (mode === "add") {
      if (selectedIds.indexOf(id) < 0) selectedIds.push(id);
      selectedId = id;
    } else {
      focusSelection(id);
    }
    render();
  }

  function markSelection() {
    stage.querySelectorAll(".form-sheet, .control").forEach(function (el) {
      el.classList.toggle("is-selected", selectedIds.indexOf(el.getAttribute("data-id")) !== -1);
    });
    layerTree.querySelectorAll(".layer-item").forEach(function (row) {
      if (selectedIds.indexOf(row.getAttribute("data-id")) !== -1) row.setAttribute("aria-current", "true");
      else row.removeAttribute("aria-current");
    });
    pageList.querySelectorAll(".page-item").forEach(function (button) {
      if (button.getAttribute("data-page") === currentPageId) button.setAttribute("aria-current", "true");
      else button.removeAttribute("aria-current");
    });
  }

  function countElements(nodes) {
    return nodes.reduce(function (sum, node) {
      return sum + 1 + countElements(node.children);
    }, 0);
  }

  function shownTitle(node) {
    if (!String(node.title).trim()) return "без заголовка";
    return node.title;
  }

  function escapeHtml(value) {
    return String(value)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;")
      .replace(/"/g, "&quot;");
  }

  function titleHtml(node) {
    var empty = !String(node.title).trim();
    return (
      '<span class="js-title' +
      (empty ? " is-placeholder" : "") +
      '" data-title-for="' +
      node.id +
      '">' +
      escapeHtml(shownTitle(node)) +
      "</span>"
    );
  }

  function childrenHtml(node, emptyText) {
    if (groupCollapsed(node)) return "";
    var inner = node.children.length ? renderControls(node.children) : "";
    if (!String(inner).trim()) inner = '<p class="control-empty">' + emptyText + "</p>";
    var grouping = groupingOf(node);
    var cls = "control-children" + childrenAlignClass(node);
    if (grouping === "horizontal") cls += " control-children-row";
    if (grouping === "cell") cls += " is-cell";
    var gap = typeof node.childGap === "number" ? node.childGap : 8;
    return '<div class="' + cls + '" data-grouping="' + grouping + '" style="gap:' + gap + 'px">' + inner + "</div>";
  }

  function shell(node, className, body) {
    var selected = node.id === selectedId ? " is-selected" : "";
    var sized = typeof node.width === "number" || typeof node.height === "number";
    var flags = "";
    if (node.suggested) flags += " is-suggested";
    if (node.condition) flags += " has-condition";
    if (node.visible === false) flags += " is-hidden";
    if (node.enabled === false) flags += " is-disabled";
    if (node.titlePosition === "top") flags += " is-title-top";
    if (node.titlePosition === "none") flags += " is-title-none";
    if (node.fragmentRole) flags += " is-fragment-" + node.fragmentRole;
    if (node.link) flags += " has-link";
    if (clientHides(node)) flags += " is-client-off";
    if (isFlowChild(node)) flags += " is-flow";
    if (isLocked(node) && node.type !== "frame") flags += " is-locked";
    if (node.stretchH === "yes") flags += " is-fill-h";
    if (node.stretchV === "yes") flags += " is-fill-v";
    if (node.pagesDisplay === "left") flags += " is-pages-left";
    if (node.pagesDisplay === "right") flags += " is-pages-right";
    if (node.pagesDisplay === "bottom") flags += " is-pages-bottom";
    if (node.pagesDisplay === "none") flags += " is-pages-none";
    var style = "";
    var flow = isFlowChild(node);
    if (!flow && typeof node.x === "number" && typeof node.y === "number") {
      style = "left:" + node.x + "px;top:" + node.y + "px";
    }
    if (node.stretchH !== "yes" && typeof node.width === "number") style += (style ? ";" : "") + "width:" + node.width + "px";
    if (node.stretchV !== "yes" && typeof node.height === "number") style += (style ? ";" : "") + "height:" + node.height + "px";
    if (node.font) style += (style ? ";" : "") + "font-family:" + escapeHtml(node.font);
    if (paintColor(node.color)) style += (style ? ";" : "") + "color:" + paintColor(node.color);
    if (style) style = ' style="' + style + '"';
    var handles = node.id === selectedId && selectedIds.length === 1 ? resizeHandlesHtml() : "";
    return (
      '<div class="control ' +
      className +
      selected +
      flags +
      (sized ? " is-sized" : "") +
      '"' +
      style +
      ' data-canvas="' +
      node.canvas +
      '" data-id="' +
      node.id +
      '" tabindex="0">' +
      body +
      handles +
      "</div>"
    );
  }

  function calendarHtml() {
    var names = ["Пн", "Вт", "Ср", "Чт", "Пт", "Сб", "Вс"];
    var head = names
      .map(function (name) {
        return "<span>" + name + "</span>";
      })
      .join("");
    var cells = "";
    for (var day = 1; day <= 35; day += 1) {
      cells += "<span>" + (day <= 30 ? String(day) : "") + "</span>";
    }
    return (
      '<div class="calendar" aria-hidden="true"><div class="calendar-head">' +
      head +
      '</div><div class="calendar-grid">' +
      cells +
      "</div></div>"
    );
  }

  function renderPages(node) {
    var pageNodes = node.children.filter(function (child) {
      return child.canvas === "page";
    });
    var others = node.children.filter(function (child) {
      return child.canvas !== "page";
    });
    var active = pageNodes[0] || null;
    pageNodes.forEach(function (page) {
      if (containsId(page, selectedId)) active = page;
    });
    var tabs;
    if (pageNodes.length) {
      tabs = pageNodes
        .map(function (page) {
          var on = active && page.id === active.id ? " is-on" : "";
          return '<button type="button" class="tab' + on + '" data-id="' + page.id + '">' + titleHtml(page) + "</button>";
        })
        .join("");
    } else {
      tabs = '<span class="tab is-on">' + titleHtml(node) + "</span>";
    }
    var body = "";
    if (active) {
      var pageInner = renderControls(active.children);
      body = String(pageInner).trim() ? pageInner : '<p class="control-empty">Страница пуста</p>';
    }
    var rest = renderControls(others);
    if (String(rest).trim()) body += rest;
    if (!String(body).trim()) body = '<p class="control-empty">Нет страниц</p>';
    var tabsHtml = node.pagesDisplay === "none" ? "" : '<div class="tabs">' + tabs + "</div>";
    return shell(node, "control-pages", tabsHtml + '<div class="page-body">' + body + "</div>");
  }

  function renderControl(node) {
    if (node.canvas === "context") return "";
    var kind = node.canvas;
    if (kind === "field") {
      return shell(
        node,
        "control-field",
        '<div class="field-row">' +
          titleHtml(node) +
          '<span class="fake-input' +
          (node.multiline ? " is-multi" : "") +
          '" aria-hidden="true"></span></div>'
      );
    }
    if (kind === "labelField") {
      return shell(
        node,
        "control-field",
        '<div class="field-row">' + titleHtml(node) + '<span class="value-text">Значение</span></div>'
      );
    }
    if (kind === "label") return shell(node, "control-text", titleHtml(node));
    if (kind === "checkbox") {
      var mark = "check-box";
      if (node.checkKind === "switch") mark = "check-switch";
      if (node.checkKind === "tumbler") mark = "check-tumbler";
      return shell(node, "control-check", '<span class="' + mark + '" aria-hidden="true"></span>' + titleHtml(node));
    }
    if (kind === "radio") {
      var radioBody =
        node.radioKind === "tumbler"
          ? '<div class="tumbler-bar"><span class="is-on">Вариант 1</span><span>Вариант 2</span></div>'
          : '<div class="radio-option"><span class="radio-dot is-on" aria-hidden="true"></span><span>Вариант 1</span></div>' +
            '<div class="radio-option"><span class="radio-dot" aria-hidden="true"></span><span>Вариант 2</span></div>';
      return shell(node, "control-radio", titleHtml(node) + radioBody);
    }
    if (kind === "progress") {
      return shell(node, "control-progress", titleHtml(node) + '<div class="progress" aria-hidden="true"><span class="progress-fill"></span></div>');
    }
    if (kind === "track") {
      return shell(node, "control-track", titleHtml(node) + '<div class="track" aria-hidden="true"><span class="track-knob"></span></div>');
    }
    if (kind === "pictureField") {
      return shell(node, "control-picture", '<div class="picture-frame">картинка</div>' + titleHtml(node));
    }
    if (kind === "calendar") return shell(node, "control-calendar", titleHtml(node) + calendarHtml());
    if (kind === "stub") {
      return shell(node, "control-stub", titleHtml(node) + '<span class="stub-view">' + escapeHtml(node.view) + "</span>");
    }
    if (kind === "button") return shell(node, "control-button", titleHtml(node));
    if (kind === "commandButton") return shell(node, "control-command-button", titleHtml(node));
    if (kind === "hyperlink" || kind === "commandHyperlink") return shell(node, "control-link", titleHtml(node));
    if (kind === "table") {
      var tableLabel = node.tableDisplay === "tree" ? "Дерево" : node.tableDisplay === "hierarchical" ? "Иерархический список" : "Список";
      var tableRows =
        node.tableDisplay === "tree"
          ? '<div class="table-head">' +
            tableLabel +
            '</div><div class="table-tree">· Строка</div><div class="table-tree is-nested">· Вложенная</div>'
          : '<div class="table-head">' + tableLabel + "</div><div></div><div></div>";
      return shell(node, "control-table", titleHtml(node) + '<div class="fake-table">' + tableRows + "</div>" + (node.children.length ? childrenHtml(node, "") : ""));
    }
    if (kind === "group") return shell(node, groupClass(node), groupHeadHtml(node) + childrenHtml(node, "В группе нет элементов"));
    if (kind === "commands") return shell(node, "control-commands", titleHtml(node) + childrenHtml(node, "Панель пуста"));
    if (kind === "pages") return renderPages(node);
    if (kind === "page") {
      return shell(node, "control-page", '<div class="tab is-on">' + titleHtml(node) + "</div>" + childrenHtml(node, "Страница пуста"));
    }
    if (kind === "buttonGroup") return shell(node, "control-button-group", titleHtml(node) + childrenHtml(node, "Нет кнопок"));
    if (kind === "columnGroup") return shell(node, "control-columns", titleHtml(node) + childrenHtml(node, "Нет колонок"));
    if (kind === "popup") {
      return shell(
        node,
        "control-popup",
        titleHtml(node) + '<svg class="chevron icon" viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4.5 10 8 6 11.5"></path></svg>'
      );
    }
    if (kind === "decorationPicture") {
      return shell(node, "control-picture", '<div class="picture-frame">декорация</div>' + titleHtml(node));
    }
    if (kind === "search") {
      return shell(
        node,
        "control-search",
        '<span class="fake-input search-input">' +
          svg('<circle cx="7" cy="7" r="3.2"></circle><path d="M9.4 9.4 13 13"></path>').replace('class="icon"', 'class="icon search-glyph"') +
          titleHtml(node) +
          "</span>"
      );
    }
    if (kind === "searchControl") {
      return shell(
        node,
        "control-search-button",
        svg('<circle cx="7" cy="7" r="3.2"></circle><path d="M9.4 9.4 13 13"></path>').replace('class="icon"', 'class="icon search-glyph"') +
          titleHtml(node)
      );
    }
    if (kind === "viewStatus") return shell(node, "control-status", titleHtml(node));
    return shell(node, "control-stub", titleHtml(node) + '<span class="stub-view">' + escapeHtml(node.view) + "</span>");
  }

  function renderControls(nodes) {
    return nodes.map(renderControl).join("");
  }

  function resizeHandlesHtml() {
    return ["n", "s", "e", "w", "nw", "ne", "sw", "se"]
      .map(function (edge) {
        return '<span class="resize-handle" data-edge="' + edge + '" title="Изменить размер"></span>';
      })
      .join("");
  }

  function renderFrame(frame) {
    var selected = frame.id === selectedId ? " is-selected" : "";
    var empty = !frame.children.length;
    var body = empty ? "" : renderControls(frame.children);
    var locked = frame.locked ? " is-locked" : "";
    return (
      '<article class="form-sheet' +
      selected +
      locked +
      (frame.visible === false ? " is-hidden" : "") +
      '" data-id="' +
      frame.id +
      '" tabindex="0" style="left:' +
      canvasOffset(frame.x) +
      "px;top:" +
      canvasOffset(frame.y) +
      "px;width:" +
      frame.width +
      "px;height:" +
      frame.height +
      'px">' +
      '<header class="form-caption">' +
      titleHtml(frame) +
      "</header>" +
      '<div class="form-sheet-body' +
      (empty ? " is-empty" : "") +
      (frame.clip ? " is-clip" : "") +
      '">' +
      body +
      "</div>" +
      guideHtml(frame) +
      layoutHtml(frame) +
      resizeHandlesHtml() +
      "</article>"
    );
  }

  function fitStage() {
    stage.style.width = CANVAS_SIZE + "px";
    stage.style.height = CANVAS_SIZE + "px";
  }

  function renderCanvas() {
    var page = pageExtras(currentPage());
    if (!page.frames.length) {
      stage.innerHTML = '<p class="canvas-empty">На странице нет форм</p>' + renderPins(page);
    } else {
      stage.innerHTML = page.frames.map(renderFrame).join("") + renderPins(page);
      page.frames.forEach(paintTitles);
    }
    fitStage();
    applyZoom();
  }

  var resizeDrag = null;

  function applyFrameBox(frame, sheet) {
    sheet.style.left = canvasOffset(frame.x) + "px";
    sheet.style.top = canvasOffset(frame.y) + "px";
    sheet.style.width = frame.width + "px";
    sheet.style.height = frame.height + "px";
  }

  function applyNodeBox(node, el) {
    if (!node || !el) return;
    if (node.type === "frame") applyFrameBox(node, el);
    else {
      el.classList.add("is-sized");
      if (!isFlowChild(node)) {
        if (typeof node.x === "number") el.style.left = node.x + "px";
        if (typeof node.y === "number") el.style.top = node.y + "px";
      } else {
        el.style.left = "";
        el.style.top = "";
      }
      if (node.stretchH === "yes") el.style.width = "";
      else if (typeof node.width === "number") el.style.width = node.width + "px";
      if (node.stretchV === "yes") el.style.height = "";
      else if (typeof node.height === "number") el.style.height = node.height + "px";
    }
  }

  function minNodeSize(node) {
    if (node && node.type === "frame") return { w: 200, h: 120 };
    if (node && usesCharWidth(node)) return { w: CHAR_PX, h: 16 };
    return { w: 16, h: 16 };
  }

  function resizeToPointer(event) {
    if (!resizeDrag) return;
    if (!resizeDrag.remembered) {
      remember();
      resizeDrag.remembered = true;
    }
    var node = resizeDrag.node;
    var edge = resizeDrag.edge;
    var dx = (event.clientX - resizeDrag.startX) / zoom;
    var dy = (event.clientY - resizeDrag.startY) / zoom;
    var fromCenter = event.altKey;
    var keepRatio = event.shiftKey && resizeDrag.ratio;
    var x = resizeDrag.x;
    var y = resizeDrag.y;
    var width = resizeDrag.width;
    var height = resizeDrag.height;
    var has = function (part) {
      return edge.indexOf(part) !== -1;
    };
    if (fromCenter) {
      if (has("e") || has("w")) {
        width = resizeDrag.width + (has("e") ? dx : -dx) * 2;
        x = resizeDrag.x - (has("e") ? dx : -dx);
      }
      if (has("s") || has("n")) {
        height = resizeDrag.height + (has("s") ? dy : -dy) * 2;
        y = resizeDrag.y - (has("s") ? dy : -dy);
      }
    } else {
      if (has("e")) width = resizeDrag.width + dx;
      if (has("w")) {
        x = resizeDrag.x + dx;
        width = resizeDrag.width - dx;
      }
      if (has("s")) height = resizeDrag.height + dy;
      if (has("n")) {
        y = resizeDrag.y + dy;
        height = resizeDrag.height - dy;
      }
    }
    if (keepRatio) {
      var ratio = resizeDrag.ratio;
      if (has("e") || has("w")) height = width / ratio;
      else width = height * ratio;
      if (fromCenter) {
        x = resizeDrag.x + (resizeDrag.width - width) / 2;
        y = resizeDrag.y + (resizeDrag.height - height) / 2;
      } else {
        if (has("w") && !has("e")) x = resizeDrag.x + resizeDrag.width - width;
        if (has("n") && !has("s")) y = resizeDrag.y + resizeDrag.height - height;
      }
    }
    var min = minNodeSize(node);
    if (width < min.w) {
      if ((has("w") && !has("e")) || fromCenter) x = x + width - min.w;
      width = min.w;
    }
    if (height < min.h) {
      if ((has("n") && !has("s")) || fromCenter) y = y + height - min.h;
      height = min.h;
    }
    if (node.type === "frame") {
      if (x < CANVAS_MIN) x = CANVAS_MIN;
      if (y < CANVAS_MIN) y = CANVAS_MIN;
      if (x > CANVAS_MAX) x = CANVAS_MAX;
      if (y > CANVAS_MAX) y = CANVAS_MAX;
    } else if (!isFlowChild(node)) {
      if (x < 0) x = 0;
      if (y < 0) y = 0;
    }
    if (node.type === "frame" || !isFlowChild(node)) {
      node.x = Math.round(x);
      node.y = Math.round(y);
    }
    node.width = Math.round(width);
    node.height = Math.round(height);
    if (usesCharWidth(node)) node.widthChars = Math.max(1, Math.round(node.width / CHAR_PX));
    applyNodeBox(node, resizeDrag.el);
    if (node.type === "frame") {
      fitStage();
      applyZoom();
    }
    syncCoordFields(node);
  }

  stage.addEventListener("pointerdown", function (event) {
    if (canvasTool === "hand" || previewOn || laterTool) return;
    var handle = event.target.closest(".resize-handle");
    if (!handle || !stage.contains(handle)) return;
    event.preventDefault();
    event.stopPropagation();
    var host = handle.closest(".control") || handle.closest(".form-sheet");
    if (!host) return;
    var node = findNode(host.getAttribute("data-id"));
    if (!node || isLocked(node)) return;
    var size = nodeSize(node);
    focusSelection(node.id);
    markSelection();
    renderProperties();
    syncDocName();
    updateFrameActions();
    resizeDrag = {
      pointerId: event.pointerId,
      node: node,
      el: host,
      edge: handle.getAttribute("data-edge"),
      startX: event.clientX,
      startY: event.clientY,
      x: typeof node.x === "number" ? node.x : 0,
      y: typeof node.y === "number" ? node.y : 0,
      width: size.w,
      height: size.h,
      ratio: size.h ? size.w / size.h : 1
    };
    try {
      handle.setPointerCapture(event.pointerId);
    } catch (error) {
      /* synthetic pointers in tests have nothing to capture */
    }
  });

  window.addEventListener("pointermove", resizeToPointer);
  window.addEventListener("pointerup", function (event) {
    if (!resizeDrag || event.pointerId !== resizeDrag.pointerId) return;
    resizeToPointer(event);
    resizeDrag = null;
  });
  window.addEventListener("pointercancel", function (event) {
    if (!resizeDrag || event.pointerId !== resizeDrag.pointerId) return;
    resizeDrag = null;
  });

  function layerMatches(node, query) {
    if (!query) return true;
    var hay = ((node.name || "") + " " + (node.title || "") + " " + (node.view || "") + " " + (TYPES[node.type] ? TYPES[node.type].label : "")).toLowerCase();
    return hay.indexOf(query) >= 0;
  }

  function layerVisibleInSearch(node, query) {
    if (!query) return true;
    if (layerMatches(node, query)) return true;
    return (node.children || []).some(function (child) {
      return layerVisibleInSearch(child, query);
    });
  }

  function layerMiniSvg(kind, on) {
    if (kind === "eye") {
      if (!on) {
        return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8s2.4-4 6-4 6 4 6 4-2.4 4-6 4-6-4-6-4Z" fill="none" stroke="currentColor" stroke-width="1.3"></path><circle cx="8" cy="8" r="1.6" fill="none" stroke="currentColor" stroke-width="1.3"></circle><path d="M3 13 13 3" stroke="currentColor" stroke-width="1.3"></path></svg>';
      }
      return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8s2.4-4 6-4 6 4 6 4-2.4 4-6 4-6-4-6-4Z" fill="none" stroke="currentColor" stroke-width="1.3"></path><circle cx="8" cy="8" r="1.6" fill="none" stroke="currentColor" stroke-width="1.3"></circle></svg>';
    }
    if (kind === "lock") {
      if (on) {
        return '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"></rect><path d="M5.4 7V5.2a2.6 2.6 0 0 1 5.2 0" fill="none" stroke="currentColor" stroke-width="1.3"></path></svg>';
      }
      return '<svg viewBox="0 0 16 16" aria-hidden="true"><rect x="3.5" y="7" width="9" height="6.5" rx="1.2" fill="none" stroke="currentColor" stroke-width="1.3"></rect><path d="M5.4 7V5.2a2.6 2.6 0 0 1 5.2 0V7" fill="none" stroke="currentColor" stroke-width="1.3"></path></svg>';
    }
    return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M6 4.5 10 8 6 11.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
  }

  function layerButton(node) {
    var isFrame = node.type === "frame";
    var kind = node.suggested ? "предложение" : isFrame ? "Форма" : node.view;
    var empty = !String(node.title).trim();
    var current = selectedIds.indexOf(node.id) >= 0 ? ' aria-current="true"' : "";
    var icon = isFrame ? ICONS.form : ICONS[(TYPES[node.type] || {}).icon] || ICONS.form;
    var hidden = node.visible === false;
    var locked = !!node.locked;
    var hasKids = !!(node.children && node.children.length);
    var folded = !!layerFold[node.id];
    var twistCls = "layer-mini layer-twist" + (hasKids ? "" : " is-empty") + (folded ? " is-closed" : "");
    return (
      '<div class="layer-line">' +
      '<button type="button" class="' +
      twistCls +
      '" data-layer-fold="' +
      node.id +
      '" aria-label="' +
      (folded ? "Развернуть слой" : "Свернуть слой") +
      '"' +
      (hasKids ? "" : " tabindex=\"-1\"") +
      ">" +
      layerMiniSvg("twist", !folded) +
      "</button>" +
      '<button type="button" class="layer-item' +
      (hidden ? " is-dim" : "") +
      '" data-id="' +
      node.id +
      '"' +
      current +
      ">" +
      icon +
      '<span class="layer-title' +
      (empty ? " is-placeholder" : "") +
      '">' +
      escapeHtml(node.name || shownTitle(node)) +
      "</span>" +
      '<span class="layer-kind">' +
      escapeHtml(kind) +
      "</span></button>" +
      '<button type="button" class="layer-mini' +
      (hidden ? " is-off" : "") +
      '" data-layer-eye="' +
      node.id +
      '" aria-label="' +
      (hidden ? "Показать" : "Скрыть") +
      '" title="' +
      (hidden ? "Показать" : "Скрыть") +
      '">' +
      layerMiniSvg("eye", !hidden) +
      "</button>" +
      '<button type="button" class="layer-mini' +
      (locked ? " is-off" : "") +
      '" data-layer-lock="' +
      node.id +
      '" aria-label="' +
      (locked ? "Разблокировать" : "Заблокировать") +
      '" title="' +
      (locked ? "Разблокировать" : "Заблокировать") +
      '">' +
      layerMiniSvg("lock", locked) +
      "</button></div>"
    );
  }

  function layerBranch(node, query) {
    if (!layerVisibleInSearch(node, query)) return "";
    var nested = "";
    var kids = node.children || [];
    var folded = !!layerFold[node.id] && !query;
    if (kids.length && !folded) {
      var items = kids
        .map(function (child) {
          var branch = layerBranch(child, query);
          return branch ? "<li>" + branch + "</li>" : "";
        })
        .join("");
      if (items) nested = '<ul class="layer-children">' + items + "</ul>";
    } else if (node.type === "frame" && !kids.length) {
      nested = '<p class="layers-empty">На форме нет элементов</p>';
    }
    return layerButton(node) + nested;
  }

  function renderLayers() {
    var page = pageExtras(currentPage());
    var frames = page.frames;
    var query = String(layerQuery || "").trim().toLowerCase();
    if (!frames.length) {
      layerTree.innerHTML = '<p class="layers-empty">На странице нет форм</p>';
      return;
    }
    var tree =
      '<ul class="layer-root">' +
      frames
        .map(function (frame) {
          var branch = layerBranch(frame, query);
          return branch ? "<li>" + branch + "</li>" : "";
        })
        .join("") +
      "</ul>";
    layerTree.innerHTML = tree;
    if (query && !layerTree.querySelector(".layer-item")) {
      layerTree.innerHTML = '<p class="layers-empty">Ничего не найдено</p>';
    }
  }

  function renameIcon() {
    return (
      '<svg viewBox="0 0 16 16" width="14" height="14" aria-hidden="true">' +
      '<path d="M2.2 11.6 3.4 13.8 6.2 12.8 12.6 6.4 10.4 4.2 4 10.6Z" fill="none" stroke="currentColor" stroke-width="1.2" stroke-linejoin="round"></path>' +
      '<path d="M9.6 4.8 11.8 7" fill="none" stroke="currentColor" stroke-width="1.2"></path>' +
      "</svg>"
    );
  }

  function renderPageList() {
    var canDelete = pages.length > 1;
    pageList.innerHTML = pages
      .map(function (page) {
        var current = page.id === currentPageId ? ' aria-current="true"' : "";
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
          '<button type="button" class="icon-button" data-delete="' +
          page.id +
          '" aria-label="Удалить страницу" title="' +
          (canDelete ? "Удалить страницу" : "Нельзя удалить последнюю страницу") +
          '"' +
          (canDelete ? "" : " disabled") +
          ">×</button></li>"
        );
      })
      .join("");
  }

  function sameField(nodes, read) {
    if (!nodes.length) return { mixed: true, value: "" };
    var first = read(nodes[0]);
    for (var i = 1; i < nodes.length; i += 1) {
      if (read(nodes[i]) !== first) return { mixed: true, value: "" };
    }
    return { mixed: false, value: first };
  }

  function renderProperties() {
    var nodes = selectionList();
    var node = nodes.length ? nodes[nodes.length - 1] : null;
    if (!node || !node.type) {
      propertiesMount.innerHTML =
        '<h3 class="properties-kind">Страница</h3>' +
        '<p class="properties-note">' +
        escapeHtml(currentPage().title) +
        "</p>" +
        '<p class="properties-note">На странице нет формы. Кнопка «Новая форма» добавляет экран формы.</p>';
      return;
    }
    var many = nodes.length > 1;
    var isFrame = node.type === "frame";
    var spec = isFrame ? null : TYPES[node.type];
    var kind = many ? "Выбрано: " + nodes.length : spec ? spec.label : "Форма";
    var viewField = sameField(nodes, function (item) {
      return item.type === "frame" ? "Управляемая форма" : item.view;
    });
    var nameField = sameField(nodes, function (item) {
      return item.name;
    });
    var titleField = sameField(nodes, function (item) {
      return item.title;
    });
    var view = viewField.mixed ? "Смешано" : viewField.value;
    var framesOnly = nodes.every(function (item) { return item.type === "frame"; });
    var titleRow = framesOnly
      ? ""
      : '<div class="property-row"><dt><label for="prop-title">Заголовок</label></dt><dd>' +
        '<input id="prop-title" class="title-input" type="text" autocomplete="off" spellcheck="false" value="' +
        escapeHtml(titleField.mixed ? "" : titleField.value) +
        '" placeholder="' +
        (titleField.mixed ? "Смешано" : "") +
        '">' +
        "</dd></div>";
    propertiesMount.innerHTML =
      '<h3 class="properties-kind">' +
      escapeHtml(kind) +
      "</h3>" +
      '<p class="properties-note">' +
      escapeHtml(view) +
      "</p>" +
      '<dl class="property-list">' +
      '<div class="property-row"><dt><label for="prop-name">Имя</label></dt><dd>' +
      '<input id="prop-name" class="title-input" type="text" autocomplete="off" spellcheck="false" value="' +
      escapeHtml(nameField.mixed ? "" : nameField.value || "") +
      '" placeholder="' +
      (nameField.mixed ? "Смешано" : "") +
      '">' +
      "</dd></div>" +
      titleRow +
      coordFields(nodes) +
      '<div class="property-row"><dt>Вид</dt><dd>' +
      escapeHtml(view) +
      "</dd></div>" +
      platformPropertyRows(nodes) +
      laterPropertyRows(nodes) +
      "</dl>" +
      laterPropertyExtra(nodes);

    var titleInput = document.getElementById("prop-title");
    if (titleInput && !titleInput.readOnly) {
      var titleNoted = false;
      titleInput.addEventListener("input", function (event) {
        if (!titleNoted) {
          remember();
          titleNoted = true;
        }
        nodes.forEach(function (item) {
          if (item.type === "frame") return;
          item.title = event.target.value;
          if (item.fragmentRole === "instance") item.overrideTitle = true;
          if (item.fragmentRole === "master") syncFragmentField(item, "title");
          paintTitles(item);
        });
        syncDocName();
      });
    }
    var nameInput = document.getElementById("prop-name");
    if (nameInput) {
      nameInput.addEventListener("change", function () {
        if (nameField.mixed && !nameInput.value) return;
        var err = null;
        remember();
        nodes.forEach(function (item) {
          var why = applyElementName(item, nameInput.value);
          if (why && !err) err = why;
        });
        if (err) {
          statusNote = err;
          nameInput.value = nameField.mixed ? "" : nodes[0].name || "";
          renderStatus();
          return;
        }
        renderLayers();
        markSelection();
      });
    }
    bindCoords(nodes);
    bindSize(nodes);
    bindMetricScrub(nodes);
    bindPlatformProperties(nodes);
    bindLaterProperties(nodes);
    var deleteButton = document.getElementById("delete-frame-prop");
    if (deleteButton) deleteButton.addEventListener("click", deleteSelectedFrame);
  }

  function nodeSize(node) {
    var width = typeof node.width === "number" ? node.width : null;
    var height = typeof node.height === "number" ? node.height : null;
    if (usesCharWidth(node) && typeof node.widthChars === "number" && width === null) {
      width = node.widthChars * CHAR_PX;
    }
    if (node.type !== "frame" && (width === null || height === null)) {
      var el = stage.querySelector('.control[data-id="' + node.id + '"]');
      if (el) {
        if (width === null) width = el.offsetWidth;
        if (height === null) height = el.offsetHeight;
      }
    }
    if (width === null) width = node.type === "frame" ? 360 : 260;
    if (height === null) height = node.type === "frame" ? 420 : 32;
    return { w: Math.round(width), h: Math.round(height) };
  }

  function keepLaidOutSize(node) {
    if (!node || node.type === "frame") return;
    var size = nodeSize(node);
    if (typeof node.width !== "number") node.width = size.w;
    if (typeof node.height !== "number") node.height = size.h;
    if (usesCharWidth(node) && typeof node.widthChars !== "number") {
      node.widthChars = Math.max(1, Math.round(size.w / CHAR_PX));
    }
  }

  function metricInput(id, label, field) {
    return (
      '<label class="metric-field"><span>' +
      label +
      '</span><input id="' +
      id +
      '" class="title-input coord-input" type="number" step="1" value="' +
      (field.mixed ? "" : field.value) +
      '" placeholder="' +
      (field.mixed ? "Смешано" : "") +
      '"></label>'
    );
  }

  function coordFields(nodes) {
    var charMode = nodes.length && nodes.every(usesCharWidth);
    var flow = nodes.length && nodes.every(isFlowChild);
    var xField = sameField(nodes, function (item) {
      return Math.round(typeof item.x === "number" ? item.x : 0);
    });
    var yField = sameField(nodes, function (item) {
      return Math.round(typeof item.y === "number" ? item.y : 0);
    });
    var wField = sameField(nodes, function (item) {
      return charMode ? charWidthOf(item) : nodeSize(item).w;
    });
    var hField = sameField(nodes, function (item) {
      return nodeSize(item).h;
    });
    var coords = flow
      ? ""
      : '<div class="metric-block"><p class="coord-caption">Координаты</p><div class="metric-line">' +
        metricInput("prop-x", "X", xField) +
        metricInput("prop-y", "Y", yField) +
        "</div></div>";
    return (
      coords +
      '<div class="metric-block"><p class="coord-caption">Размеры</p><div class="metric-line">' +
      metricInput("prop-w", charMode ? "Символы" : "Ширина", wField) +
      metricInput("prop-h", "Высота", hField) +
      "</div></div>"
    );
  }

  function readCoord(input) {
    if (!input || input.value.trim() === "" || input.value === "-") return null;
    var value = Number(input.value);
    if (!isFinite(value)) return null;
    return Math.round(value);
  }

  function bindCoords(nodes) {
    var xInput = document.getElementById("prop-x");
    var yInput = document.getElementById("prop-y");
    if (!xInput || !yInput) return;
    var noted = false;
    function write(axis, input) {
      var value = readCoord(input);
      if (value === null) return;
      if (!noted) {
        remember();
        noted = true;
      }
      nodes.forEach(function (node) {
        node[axis] = node.type === "frame" ? clampCanvas(value) : value;
        if (node.type === "frame") {
          var sheet = stage.querySelector('.form-sheet[data-id="' + node.id + '"]');
          if (sheet) applyFrameBox(node, sheet);
        } else {
          var control = stage.querySelector('.control[data-id="' + node.id + '"]');
          if (control) control.style[axis === "x" ? "left" : "top"] = value + "px";
        }
      });
      if (nodes.some(function (node) { return node.type === "frame"; })) {
        fitStage();
        applyZoom();
      }
      if (altHeld) renderMeasures();
    }
    xInput.addEventListener("input", function () {
      write("x", xInput);
    });
    yInput.addEventListener("input", function () {
      write("y", yInput);
    });
  }

  function bindSize(nodes) {
    var wInput = document.getElementById("prop-w");
    var hInput = document.getElementById("prop-h");
    var charMode = nodes.length && nodes.every(usesCharWidth);
    var noted = false;
    function write(axis, input) {
      var value = readCoord(input);
      if (value === null) return;
      if (value < 1) value = 1;
      if (!noted) {
        remember();
        noted = true;
      }
      nodes.forEach(function (node) {
        var size = nodeSize(node);
        if (axis === "w") {
          if (charMode && usesCharWidth(node)) applyCharWidth(node, value);
          else node.width = value;
        } else node.height = value;
        if (node.type !== "frame") {
          if (typeof node.width !== "number") node.width = size.w;
          if (typeof node.height !== "number") node.height = size.h;
        }
        applyNodeBox(node, hostElement(node));
      });
      if (nodes.some(function (node) { return node.type === "frame"; })) {
        fitStage();
        applyZoom();
      }
    }
    if (wInput) wInput.addEventListener("input", function () {
      write("w", wInput);
    });
    if (hInput) hInput.addEventListener("input", function () {
      write("h", hInput);
    });
  }

  function bindMetricScrub(nodes) {
    function scrub(id, apply) {
      var input = document.getElementById(id);
      if (!input) return;
      var label = input.previousElementSibling;
      if (!label) return;
      label.addEventListener("pointerdown", function (event) {
        if (event.button !== 0) return;
        event.preventDefault();
        var startX = event.clientX;
        var startVal = Number(input.value);
        if (!isFinite(startVal)) startVal = 0;
        var noted = false;
        function move(ev) {
          var next = Math.round(startVal + (ev.clientX - startX) / 2);
          input.value = String(next);
          if (!noted) {
            remember();
            noted = true;
          }
          apply(next);
        }
        function up() {
          window.removeEventListener("pointermove", move);
          window.removeEventListener("pointerup", up);
        }
        window.addEventListener("pointermove", move);
        window.addEventListener("pointerup", up);
      });
    }
    var charMode = nodes.length && nodes.every(usesCharWidth);
    scrub("prop-x", function (value) {
      nodes.forEach(function (node) {
        node.x = node.type === "frame" ? clampCanvas(value) : Math.max(0, value);
        applyNodeBox(node, hostElement(node));
      });
      if (nodes.some(function (node) { return node.type === "frame"; })) {
        fitStage();
        applyZoom();
      }
    });
    scrub("prop-y", function (value) {
      nodes.forEach(function (node) {
        node.y = node.type === "frame" ? clampCanvas(value) : Math.max(0, value);
        applyNodeBox(node, hostElement(node));
      });
      if (nodes.some(function (node) { return node.type === "frame"; })) {
        fitStage();
        applyZoom();
      }
    });
    scrub("prop-w", function (value) {
      if (value < 1) value = 1;
      nodes.forEach(function (node) {
        if (charMode && usesCharWidth(node)) applyCharWidth(node, value);
        else node.width = value;
        applyNodeBox(node, hostElement(node));
      });
    });
    scrub("prop-h", function (value) {
      if (value < 1) value = 1;
      nodes.forEach(function (node) {
        node.height = value;
        applyNodeBox(node, hostElement(node));
      });
    });
  }

  function measureBox(el) {
    var host = document.getElementById("canvas").getBoundingClientRect();
    var rect = el.getBoundingClientRect();
    return {
      left: rect.left - host.left,
      top: rect.top - host.top,
      right: rect.right - host.left,
      bottom: rect.bottom - host.top
    };
  }

  function layoutDistance(pixels) {
    return Math.round(pixels / zoom);
  }

  function measureTick(x, y, axis) {
    return '<span class="measure-tick is-' + axis + '" style="left:' + x + "px;top:" + y + 'px"></span>';
  }

  function measureLabel(x, y, text) {
    return '<span class="measure-label" style="left:' + x + "px;top:" + y + 'px">' + text + "</span>";
  }

  function horizontalGuide(x1, x2, y, distance) {
    var left = Math.min(x1, x2);
    var width = Math.abs(x2 - x1);
    if (width < 1) return "";
    return (
      '<span class="measure-line is-h" style="left:' + left + "px;top:" + y + "px;width:" + width + 'px"></span>' +
      measureTick(x1, y, "v") +
      measureTick(x2, y, "v") +
      measureLabel(left + width / 2, y, String(Math.abs(distance)))
    );
  }

  function verticalGuide(x, y1, y2, distance) {
    var top = Math.min(y1, y2);
    var height = Math.abs(y2 - y1);
    if (height < 1) return "";
    return (
      '<span class="measure-line is-v" style="left:' + x + "px;top:" + top + "px;height:" + height + 'px"></span>' +
      measureTick(x, y1, "h") +
      measureTick(x, y2, "h") +
      measureLabel(x, top + height / 2, String(Math.abs(distance)))
    );
  }

  function sharedMiddle(a1, a2, b1, b2) {
    var start = Math.max(a1, b1);
    var end = Math.min(a2, b2);
    if (end > start) return (start + end) / 2;
    return (a1 + a2 + b1 + b2) / 4;
  }

  function guidesToFrame(element) {
    var sheet = element.closest(".form-sheet");
    if (!sheet || element.classList.contains("form-sheet")) return "";
    var box = measureBox(element);
    var frame = measureBox(sheet);
    var midX = (box.left + box.right) / 2;
    var midY = (box.top + box.bottom) / 2;
    return (
      horizontalGuide(frame.left, box.left, midY, layoutDistance(box.left - frame.left)) +
      horizontalGuide(box.right, frame.right, midY, layoutDistance(frame.right - box.right)) +
      verticalGuide(midX, frame.top, box.top, layoutDistance(box.top - frame.top)) +
      verticalGuide(midX, box.bottom, frame.bottom, layoutDistance(frame.bottom - box.bottom))
    );
  }

  function guidesBetween(element, other) {
    var a = measureBox(element);
    var b = measureBox(other);
    var html = "";
    var midY = sharedMiddle(a.top, a.bottom, b.top, b.bottom);
    var midX = sharedMiddle(a.left, a.right, b.left, b.right);
    if (a.right <= b.left) html += horizontalGuide(a.right, b.left, midY, layoutDistance(b.left - a.right));
    else if (b.right <= a.left) html += horizontalGuide(b.right, a.left, midY, layoutDistance(a.left - b.right));
    if (a.bottom <= b.top) html += verticalGuide(midX, a.bottom, b.top, layoutDistance(b.top - a.bottom));
    else if (b.bottom <= a.top) html += verticalGuide(midX, b.bottom, a.top, layoutDistance(a.top - b.bottom));
    return html;
  }

  function objectUnderPointer(selectedEl) {
    if (!measurePointer) return null;
    var hit = document.elementFromPoint(measurePointer.x, measurePointer.y);
    if (!hit || !viewport.contains(hit)) return null;
    var control = hit.closest(".control");
    if (control && stage.contains(control) && control !== selectedEl) return control;
    var sheet = hit.closest(".form-sheet");
    if (!sheet || !stage.contains(sheet) || sheet === selectedEl) return null;
    var parentSheet = selectedEl.closest(".form-sheet");
    if (parentSheet && sheet === parentSheet) return null;
    return sheet;
  }

  function clearMeasures() {
    var layer = document.getElementById("measure-layer");
    if (!layer) return;
    layer.hidden = true;
    layer.innerHTML = "";
  }

  function renderMeasures() {
    var layer = document.getElementById("measure-layer");
    if (!layer || !altHeld || !selectedId) {
      clearMeasures();
      return;
    }
    var selectedEl = stage.querySelector('[data-id="' + selectedId + '"]');
    if (!selectedEl) {
      clearMeasures();
      return;
    }
    var other = objectUnderPointer(selectedEl);
    var html = other ? guidesBetween(selectedEl, other) : guidesToFrame(selectedEl);
    if (!html) {
      clearMeasures();
      return;
    }
    layer.innerHTML = html;
    layer.hidden = false;
  }

  function paintTitles(node) {
    var text = shownTitle(node);
    var empty = !String(node.title).trim();
    document.querySelectorAll('[data-title-for="' + node.id + '"]').forEach(function (el) {
      if (el === document.activeElement) return;
      el.textContent = text;
      el.classList.toggle("is-placeholder", empty);
    });
  }

  function syncDocName() {
    if (!docName) return;
    var frame = frameContaining(selectedId);
    if (!frame) {
      docName.removeAttribute("data-title-for");
      docName.textContent = currentPage().title;
      docName.classList.remove("is-placeholder");
      return;
    }
    docName.setAttribute("data-title-for", frame.id);
    docName.textContent = shownTitle(frame);
    docName.classList.toggle("is-placeholder", !String(frame.title).trim());
  }

  function renderStatus() {
    var count = currentPage().frames.reduce(function (sum, frame) {
      return sum + countElements(frame.children);
    }, 0);
    statusCount.textContent = "Элементы: " + count;
    if (statusNote) {
      statusCanvas.textContent = statusNote;
      statusNote = "";
      return;
    }
    if (previewOn) {
      statusCanvas.textContent = "Просмотр формы. Кнопка без связи действие не выполняет";
      return;
    }
    if (laterTool === "comment") {
      statusCanvas.textContent = "Клик ставит замечание на форму или элемент";
      return;
    }
    if (laterTool === "link") {
      statusCanvas.textContent = linkFromId ? "Укажите форму или страницу для перехода" : "Выберите кнопку, затем форму или страницу";
      return;
    }
    if (armedType && TYPES[armedType]) {
      statusCanvas.textContent = "Клик поставит «" + TYPES[armedType].label + "», протягивание задаст размер";
    }     else if (canvasTool === "hand") statusCanvas.textContent = "Рука двигает полотно";
    else if (canvasTool === "zoom") statusCanvas.textContent = "Масштаб: клик приближает, Alt отдаляет, рамка вписывает";
    else if (!currentPage().frames.length) statusCanvas.textContent = "На странице нет форм";
    else statusCanvas.textContent = count ? "На холсте есть элементы" : "Холст пуст";
  }

  function updateFrameActions() {
    var button = document.getElementById("delete-frame");
    if (button) button.disabled = !frameContaining(selectedId);
  }

  var DOCK_GROUPS = ["Поля", "Группы", "Кнопки", "Таблица", "Декорации", "Дополнения"];
  var openDockGroup = null;
  var activeDockGroup = null;
  var dockMenu = document.getElementById("dock-menu");
  var dockRoot = document.querySelector(".component-dock");

  function dockIcon(item) {
    return ICONS[item.icon] || ICONS.form;
  }

  function itemsInGroup(name) {
    return CATALOG.filter(function (item) {
      return item.group === name;
    });
  }

  function closeDockMenu() {
    openDockGroup = null;
    dockMenu.hidden = true;
    dockMenu.innerHTML = "";
    renderPalette();
  }

  function openDockMenu(name) {
    var items = itemsInGroup(name);
    openDockGroup = name;
    activeDockGroup = name;
    renderPalette();
    dockMenu.innerHTML =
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
    dockMenu.hidden = false;
    var tool = paletteMount.querySelector('.dock-tool[data-group="' + name + '"]');
    var canvasRect = document.getElementById("canvas").getBoundingClientRect();
    var toolRect = tool.getBoundingClientRect();
    var width = dockMenu.offsetWidth || 240;
    var height = dockMenu.offsetHeight || 40;
    var left = toolRect.left;
    if (left + width > canvasRect.right - 8) left = canvasRect.right - 8 - width;
    if (left < canvasRect.left + 8) left = canvasRect.left + 8;
    var top = toolRect.top - height - 6;
    if (top < canvasRect.top + 8) top = toolRect.bottom + 6;
    dockMenu.style.left = left + "px";
    dockMenu.style.top = top + "px";
    dockMenu.querySelectorAll("[data-type]").forEach(function (button) {
      button.addEventListener("click", function () {
        armTool(button.getAttribute("data-type"));
      });
    });
    watchDockTips(dockMenu);
  }

  function canvasToolButton(name, title, icon) {
    var idle = !armedType && !activeDockGroup;
    var selected = idle && canvasTool === name;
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

  function renderPalette() {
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
    paletteMount.innerHTML = tools + DOCK_GROUPS.map(function (name) {
      var main = itemsInGroup(name)[0];
      var open = openDockGroup === name;
      var selected = activeDockGroup === name;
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
        "</button>" +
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
    paletteMount.querySelectorAll(".dock-icon[data-canvas-tool]").forEach(function (button) {
      button.addEventListener("click", function () {
        selectCanvasTool(button.getAttribute("data-canvas-tool"));
      });
    });
    paletteMount.querySelectorAll(".dock-icon[data-type]").forEach(function (button) {
      button.addEventListener("click", function () {
        armTool(button.getAttribute("data-type"));
      });
    });
    paletteMount.querySelectorAll(".dock-chevron").forEach(function (button) {
      button.addEventListener("click", function () {
        var name = button.getAttribute("data-chevron");
        if (openDockGroup === name) closeDockMenu();
        else openDockMenu(name);
      });
    });
    var addForm = document.getElementById("add-frame");
    if (addForm) addForm.addEventListener("click", addFrame);
    watchDockTips(paletteMount);
  }

  function showDockTip(text, el) {
    var tip = document.getElementById("dock-tip");
    if (!tip || !text) return;
    var rect = el.getBoundingClientRect();
    tip.textContent = text;
    tip.hidden = false;
    tip.style.left = rect.left + rect.width / 2 + "px";
    tip.style.top = rect.top - 8 + "px";
  }

  function hideDockTip() {
    var tip = document.getElementById("dock-tip");
    if (tip) tip.hidden = true;
  }

  function watchDockTips(root) {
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

  function ancestorChain(id) {
    var node = id ? findNode(id) : null;
    if (!node) return [];
    var list = [];
    var cursor = node;
    while (cursor && !cursor.frames) {
      list.unshift(cursor);
      if (cursor.type === "frame") break;
      cursor = parentOfNode(cursor.id);
    }
    var frame = list.length && list[0].type === "frame" ? list[0] : frameContaining(node.id);
    var page = null;
    if (frame) {
      var located = pageOfFrame(frame.id);
      if (located) page = located.page;
    }
    if (!page) page = currentPage();
    return [page].concat(list);
  }

  function renderFormTitle() {
    var title = document.getElementById("form-title");
    if (!title) return;
    title.textContent = CANVAS_CAPTION;
  }

  function siblingsOf(node) {
    if (!node) return [];
    if (node.type === "frame") {
      var located = pageOfFrame(node.id);
      return located ? located.page.frames : [];
    }
    var parent = parentOfNode(node.id);
    return parent && parent.children ? parent.children : [];
  }

  function selectRelative(step) {
    var node = selectedId ? findNode(selectedId) : null;
    if (!node) return;
    if (step === "child") {
      var child = (node.children || [])[0];
      if (child) select(child.id);
      return;
    }
    if (step === "parent") {
      if (node.type === "frame") return;
      var parent = parentOfNode(node.id);
      if (parent) select(parent.id);
      return;
    }
    var list = siblingsOf(node);
    var index = -1;
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === node.id) index = i;
    }
    if (index < 0 || !list.length) return;
    var next = list[(index + step + list.length) % list.length];
    select(next.id);
  }

  function duplicateSelection(opts) {
    var nodes = selectionList();
    if (!nodes.length) return;
    if (!opts || !opts.silent) remember();
    var dx = 16;
    var dy = 16;
    if (nodes.length === 1 && dupLink && dupLink.nextId === nodes[0].id) {
      var prev = findNode(dupLink.prevId);
      if (prev && typeof prev.x === "number" && typeof nodes[0].x === "number") {
        dx = nodes[0].x - prev.x;
        dy = nodes[0].y - prev.y;
      }
    }
    var created = [];
    nodes.forEach(function (node) {
      var copy = cloneNode(node);
      copy.x = (node.x || 0) + dx;
      copy.y = (node.y || 0) + dy;
      insertAfter(node, copy);
      created.push(copy);
    });
    if (created.length === 1) dupLink = { prevId: nodes[0].id, nextId: created[0].id };
    else dupLink = null;
    selectedIds = created.map(function (item) {
      return item.id;
    });
    selectedId = selectedIds[selectedIds.length - 1];
    render();
  }

  function copySelection(cut) {
    var nodes = selectionList();
    if (!nodes.length) return;
    clipboard = nodes.map(function (node) {
      return JSON.parse(JSON.stringify(node));
    });
    if (!cut) return;
    remember();
    nodes.forEach(function (node) {
      removeNode(node.id);
    });
    var page = currentPage();
    focusSelection(page.frames.length ? page.frames[0].id : null);
    render();
  }

  function pasteSelection(mode) {
    if (!clipboard.length) return;
    var target = selectedId ? findNode(selectedId) : null;
    var hint = null;
    var frame = null;
    if (mode === "here" && menuPoint && findNode(menuPoint.frameId)) {
      frame = findNode(menuPoint.frameId);
      hint = frame;
    } else if (target && target.type === "frame") {
      hint = target;
      frame = target;
    } else if (target) {
      hint = CONTAINERS[target.type] ? target : parentOfNode(target.id) || target;
      frame = frameContaining(target.id);
    } else {
      frame = currentPage().frames[0] || null;
      hint = frame;
    }
    var firstType = clipboard[0] && clipboard[0].type;
    var parent = firstType === "frame" ? null : nearestLegalParent(firstType, hint, frame);
    if (firstType !== "frame" && !parent) {
      statusNote = adoptReason(firstType, hint || frame) || "Нет законного родителя";
      renderStatus();
      return;
    }
    remember();
    var minX = clipboard[0].x || 0;
    var minY = clipboard[0].y || 0;
    clipboard.forEach(function (raw) {
      minX = Math.min(minX, raw.x || 0);
      minY = Math.min(minY, raw.y || 0);
    });
    var baseX = target ? target.x || 0 : 0;
    var baseY = target ? target.y || 0 : 0;
    var created = [];
    clipboard.forEach(function (raw) {
      if (raw.type !== "frame") {
        var host = nearestLegalParent(raw.type, hint, frame);
        if (!host) return;
      }
      var copy = JSON.parse(JSON.stringify(raw));
      freshIdentity(copy);
      if (mode === "here" && menuPoint) {
        copy.x = menuPoint.x + ((raw.x || 0) - minX);
        copy.y = menuPoint.y + ((raw.y || 0) - minY);
      } else if (mode === "over") {
        copy.x = baseX + ((raw.x || 0) - minX);
        copy.y = baseY + ((raw.y || 0) - minY);
      } else {
        copy.x = (raw.x || 0) + 16;
        copy.y = (raw.y || 0) + 16;
      }
      if (copy.type === "frame") {
        var located = frame ? pageOfFrame(frame.id) : null;
        if (located) located.page.frames.splice(located.index + 1, 0, copy);
        else currentPage().frames.push(copy);
      } else {
        var host = nearestLegalParent(copy.type, hint, frame);
        if (!host) return;
        if (!host.children) host.children = [];
        host.children.push(copy);
      }
      created.push(copy);
    });
    if (!created.length) {
      statusNote = "Нет законного родителя";
      renderStatus();
      return;
    }
    selectedIds = created.map(function (item) {
      return item.id;
    });
    selectedId = selectedIds[selectedIds.length - 1] || null;
    dupLink = null;
    render();
  }

  function replaceFromClipboard() {
    var target = selectedId ? findNode(selectedId) : null;
    if (!target || !clipboard.length || target.frames) return;
    remember();
    var copy = JSON.parse(JSON.stringify(clipboard[0]));
    freshIdentity(copy);
    copy.x = target.x;
    copy.y = target.y;
    insertAfter(target, copy);
    removeNode(target.id);
    focusSelection(copy.id);
    render();
  }

  function selectAll() {
    var node = selectedId ? findNode(selectedId) : null;
    if (!node) {
      selectedIds = currentPage().frames.map(function (frame) {
        return frame.id;
      });
      selectedId = selectedIds.length ? selectedIds[selectedIds.length - 1] : null;
      render();
      return;
    }
    if (node.type === "frame") {
      selectedIds = node.children.length ? node.children.map(function (child) { return child.id; }) : [node.id];
    } else {
      var parent = parentOfNode(node.id);
      var kids = parent && parent.children ? parent.children : [];
      selectedIds = kids.length ? kids.map(function (child) { return child.id; }) : [node.id];
    }
    selectedId = selectedIds[selectedIds.length - 1];
    render();
  }

  function render() {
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
    var row = layerTree.querySelector('.layer-item[data-id="' + selectedId + '"]');
    if (row && row.scrollIntoView) row.scrollIntoView({ block: "nearest" });
    if (altHeld) renderMeasures();
  }

  pageList.addEventListener("click", function (event) {
    var rename = event.target.closest("[data-rename]");
    if (rename) {
      startRename(rename.getAttribute("data-rename"));
      return;
    }
    var remove = event.target.closest("[data-delete]");
    if (remove) {
      deletePage(remove.getAttribute("data-delete"));
      return;
    }
    var button = event.target.closest("[data-page]");
    if (!button) return;
    showPage(button.getAttribute("data-page"));
  });

  pageList.addEventListener("dblclick", function (event) {
    var button = event.target.closest("[data-page]");
    if (!button) return;
    startRename(button.getAttribute("data-page"));
  });

  document.getElementById("add-page").addEventListener("click", addPage);

  var placeDrag = null;

  function cancelPlaceDrag() {
    if (!placeDrag) return;
    if (placeDrag.marquee.parentNode) placeDrag.marquee.parentNode.removeChild(placeDrag.marquee);
    placeDrag = null;
    clearDropHint();
  }

  viewport.addEventListener("pointerdown", function (event) {
    if (!armedType || canvasTool === "hand" || laterTool || previewOn || event.button !== 0) return;
    if (event.target.closest(".resize-handle") || event.target.closest(".canvas-float") || event.target.closest(".ruler") || event.target.closest(".component-dock")) return;
    var sheet = event.target.closest(".form-sheet");
    if (!sheet || !viewport.contains(sheet)) return;
    var frame = findNode(sheet.getAttribute("data-id"));
    if (!frame) return;
    var body = sheet.querySelector(".form-sheet-body") || sheet;
    var start = bodyPoint(event, body);
    var marquee = document.createElement("div");
    marquee.className = "place-marquee";
    marquee.hidden = true;
    body.appendChild(marquee);
    placeDrag = {
      id: event.pointerId,
      body: body,
      frame: frame,
      type: armedType,
      startX: start.x,
      startY: start.y,
      clientX: event.clientX,
      clientY: event.clientY,
      marquee: marquee,
      moved: false
    };
    paintDropHint(dropTargetAt(event.clientX, event.clientY, armedType, []), []);
    try {
      body.setPointerCapture(event.pointerId);
    } catch (error) {
      /* synthetic pointers in tests have nothing to capture */
    }
    event.preventDefault();
  });

  window.addEventListener("pointermove", function (event) {
    if (armedType && !placeDrag && canvasTool !== "hand" && !laterTool && !previewOn) {
      if (viewport.contains(event.target) && !event.target.closest(".component-dock") && !event.target.closest(".canvas-float")) {
        paintDropHint(dropTargetAt(event.clientX, event.clientY, armedType, []), []);
      } else clearDropHint();
    }
    if (!placeDrag || event.pointerId !== placeDrag.id) return;
    var point = bodyPoint(event, placeDrag.body);
    var box = placeBox(placeDrag, point.x, point.y);
    placeDrag.moved = box.width > 4 || box.height > 4;
    placeDrag.clientX = event.clientX;
    placeDrag.clientY = event.clientY;
    placeDrag.marquee.hidden = !placeDrag.moved;
    paintDropHint(dropTargetAt(event.clientX, event.clientY, placeDrag.type, []), []);
    if (!placeDrag.moved) return;
    placeDrag.marquee.style.left = box.x + "px";
    placeDrag.marquee.style.top = box.y + "px";
    placeDrag.marquee.style.width = box.width + "px";
    placeDrag.marquee.style.height = box.height + "px";
  });

  function finishPlaceDrag(event) {
    if (!placeDrag || event.pointerId !== placeDrag.id) return;
    var drag = placeDrag;
    var point = bodyPoint(event, drag.body);
    var box = placeBox(drag, point.x, point.y);
    var target = dropTargetAt(event.clientX, event.clientY, drag.type, []);
    cancelPlaceDrag();
    clearDropHint();
    ignoreClickUntil = Date.now() + 400;
    if (!drag.type) return;
    if (!target.parent || target.reason) {
      statusNote = (target && target.reason) || "Нет законного родителя";
      renderStatus();
      return;
    }
    var local = localPointInParent(target.parent, event.clientX, event.clientY);
    var placed = false;
    if (drag.moved) {
      var width = Math.max(16, box.width);
      var height = Math.max(16, box.height);
      var origin = target.parent.type === "frame" ? { x: box.x, y: box.y } : local;
      placed = addElement(drag.type, target.parent, origin.x, origin.y, width, height, target.index);
    } else {
      var click = target.parent.type === "frame" ? { x: Math.max(0, drag.startX), y: Math.max(0, drag.startY) } : local;
      placed = addElement(drag.type, target.parent, click.x, click.y, undefined, undefined, target.index);
    }
    if (placed) selectCanvasTool("cursor");
  }

  window.addEventListener("pointerup", finishPlaceDrag);
  window.addEventListener("pointercancel", function (event) {
    if (!placeDrag || event.pointerId !== placeDrag.id) return;
    cancelPlaceDrag();
  });

  var moveDrag = null;
  var SNAP_PX = 6;

  function rectOf(x, y, w, h, id) {
    return { id: id, x: x, y: y, w: w, h: h, r: x + w, b: y + h, cx: x + w / 2, cy: y + h / 2 };
  }

  function rangesOverlap(a1, a2, b1, b2) {
    return Math.min(a2, b2) - Math.max(a1, b1) > 0.5;
  }

  function unionPlaced(placed) {
    var x = Infinity;
    var y = Infinity;
    var r = -Infinity;
    var b = -Infinity;
    placed.forEach(function (part) {
      if (part.x < x) x = part.x;
      if (part.y < y) y = part.y;
      if (part.x + part.w > r) r = part.x + part.w;
      if (part.y + part.h > b) b = part.y + part.h;
    });
    return rectOf(x, y, Math.max(0, r - x), Math.max(0, b - y), "moving");
  }

  function inFlowParent(node) {
    return isFlowChild(node);
  }

  function parentLocalBox(parent, sampleEl) {
    var width = parent.width;
    var height = parent.height;
    if (parent.type === "frame" && sampleEl) {
      var body = sampleEl.closest(".form-sheet-body");
      if (body) {
        width = body.clientWidth;
        height = body.clientHeight;
      }
    } else {
      var host = stage.querySelector('.control[data-id="' + parent.id + '"]');
      if (host) {
        width = host.clientWidth;
        height = host.clientHeight;
      }
    }
    if (typeof width !== "number" || typeof height !== "number") {
      var size = nodeSize(parent);
      if (typeof width !== "number") width = size.w;
      if (typeof height !== "number") height = size.h;
    }
    var box = rectOf(0, 0, width, height, parent.id);
    box.parentBox = true;
    return box;
  }

  function siblingBoxes(nodes, placed) {
    var skip = {};
    placed.forEach(function (part) {
      skip[part.item.node.id] = true;
    });
    var boxes = [];
    (nodes || []).forEach(function (node) {
      if (!node || skip[node.id] || node.visible === false) return;
      var size = nodeSize(node);
      var box = rectOf(node.x || 0, node.y || 0, size.w, size.h, node.id);
      box.frame = node.type === "frame";
      boxes.push(box);
    });
    return boxes;
  }

  function dragContext(placed) {
    var nodes = placed.map(function (part) {
      return part.item.node;
    });
    if (!nodes.length || nodes.some(inFlowParent)) return null;
    if (nodes.every(function (node) { return node.type === "frame"; })) {
      var located = pageOfFrame(nodes[0].id);
      return {
        moving: unionPlaced(placed),
        siblings: siblingBoxes(located ? located.page.frames : [], placed),
        parent: null
      };
    }
    if (nodes.some(function (node) { return node.type === "frame"; })) return null;
    var parent = parentOfNode(nodes[0].id);
    if (!parent) return null;
    var same = nodes.every(function (node) {
      var owner = parentOfNode(node.id);
      return owner && owner.id === parent.id;
    });
    if (!same) return null;
    return {
      moving: unionPlaced(placed),
      siblings: siblingBoxes(parent.children || [], placed),
      parent: parentLocalBox(parent, placed[0].item.el)
    };
  }

  function bestEdgeDelta(moving, boxes, axis) {
    var edges = axis === "x" ? [moving.x, moving.r, moving.cx] : [moving.y, moving.b, moving.cy];
    var best = null;
    boxes.forEach(function (box) {
      var points = axis === "x" ? [box.x, box.r, box.cx] : [box.y, box.b, box.cy];
      edges.forEach(function (edge) {
        points.forEach(function (point) {
          var delta = point - edge;
          var abs = Math.abs(delta);
          if (abs <= SNAP_PX && (!best || abs < best.abs - 0.001)) best = { delta: delta, abs: abs, kind: "edge" };
        });
      });
    });
    return best;
  }

  function consecutiveGaps(boxes, axis) {
    var sorted = boxes.slice().sort(function (a, b) {
      return axis === "x" ? a.x - b.x || a.y - b.y : a.y - b.y || a.x - b.x;
    });
    var gaps = [];
    for (var i = 0; i < sorted.length - 1; i += 1) {
      var a = sorted[i];
      var b = sorted[i + 1];
      var cross = axis === "x" ? rangesOverlap(a.y, a.b, b.y, b.b) : rangesOverlap(a.x, a.r, b.x, b.r);
      if (!cross) continue;
      var gap = axis === "x" ? b.x - a.r : b.y - a.b;
      if (gap < 0) continue;
      gaps.push({ gap: Math.round(gap), a: a, b: b });
    }
    return gaps;
  }

  function gapBlocked(next, mate, siblings, axis, side) {
    var start;
    var end;
    if (axis === "x") {
      if (side === "after") {
        if (next.x < mate.r - 0.5) return true;
        start = mate.r;
        end = next.x;
      } else {
        if (mate.x < next.r - 0.5) return true;
        start = next.r;
        end = mate.x;
      }
    } else if (side === "after") {
      if (next.y < mate.b - 0.5) return true;
      start = mate.b;
      end = next.y;
    } else {
      if (mate.y < next.b - 0.5) return true;
      start = next.b;
      end = mate.y;
    }
    return siblings.some(function (other) {
      if (other.id === mate.id) return false;
      if (axis === "x") {
        if (!rangesOverlap(other.y, other.b, next.y, next.b)) return false;
        return other.r > start + 0.5 && other.x < end - 0.5;
      }
      if (!rangesOverlap(other.x, other.r, next.x, next.r)) return false;
      return other.b > start + 0.5 && other.y < end - 0.5;
    });
  }

  function hitsSibling(box, siblings) {
    return siblings.some(function (other) {
      var overlapX = Math.min(box.r, other.r) - Math.max(box.x, other.x);
      var overlapY = Math.min(box.b, other.b) - Math.max(box.y, other.y);
      return overlapX > 1 && overlapY > 1;
    });
  }

  function bestGapDelta(moving, siblings, axis) {
    var mates = siblings.filter(function (box) {
      return axis === "x" ? rangesOverlap(moving.y, moving.b, box.y, box.b) : rangesOverlap(moving.x, moving.r, box.x, box.r);
    });
    var refs = consecutiveGaps(mates, axis);
    if (!refs.length) return null;
    var best = null;
    refs.forEach(function (ref) {
      mates.forEach(function (mate) {
        var options = axis === "x"
          ? [
              { delta: mate.r + ref.gap - moving.x, side: "after" },
              { delta: mate.x - ref.gap - moving.w - moving.x, side: "before" }
            ]
          : [
              { delta: mate.b + ref.gap - moving.y, side: "after" },
              { delta: mate.y - ref.gap - moving.h - moving.y, side: "before" }
            ];
        options.forEach(function (option) {
          var abs = Math.abs(option.delta);
          if (abs > SNAP_PX || (best && abs >= best.abs - 0.001)) return;
          var next = axis === "x"
            ? rectOf(moving.x + option.delta, moving.y, moving.w, moving.h, moving.id)
            : rectOf(moving.x, moving.y + option.delta, moving.w, moving.h, moving.id);
          if (hitsSibling(next, siblings) || gapBlocked(next, mate, siblings, axis, option.side)) return;
          best = { delta: option.delta, abs: abs, kind: "gap" };
        });
      });
    });
    return best;
  }

  function nearerSnap(primary, extra) {
    if (!primary) return extra;
    if (!extra) return primary;
    if (extra.abs < primary.abs - 0.01) return extra;
    return primary;
  }

  function snapDragShift(placed) {
    var context = dragContext(placed);
    if (!context) return { x: 0, y: 0, gapAxis: null };
    var boxes = context.siblings.slice();
    if (context.parent) boxes.push(context.parent);
    var edgeX = bestEdgeDelta(context.moving, boxes, "x");
    var edgeY = bestEdgeDelta(context.moving, boxes, "y");
    var gapX = bestGapDelta(context.moving, context.siblings, "x");
    var gapY = bestGapDelta(context.moving, context.siblings, "y");
    var gapOnX = gapX && (!gapY || gapX.abs <= gapY.abs);
    var pickX = nearerSnap(edgeX, gapOnX ? gapX : null);
    var pickY = nearerSnap(edgeY, !gapOnX && gapY ? gapY : null);
    return {
      x: pickX ? Math.round(pickX.delta) : 0,
      y: pickY ? Math.round(pickY.delta) : 0,
      gapAxis: pickX && pickX.kind === "gap" ? "x" : pickY && pickY.kind === "gap" ? "y" : null
    };
  }

  function addEdge(guides, axis, edge, at, target) {
    var key = "e:" + axis + ":" + edge + ":" + String(Math.round(at * 2));
    var found = null;
    for (var i = 0; i < guides.length; i += 1) {
      if (guides[i].key === key) found = guides[i];
    }
    if (!found) guides.push({ key: key, kind: "edge", axis: axis, edge: edge, targets: [target] });
    else found.targets.push(target);
  }

  function addEdgeGuides(guides, moving, boxes) {
    var xEdges = [
      { edge: "x", value: moving.x },
      { edge: "r", value: moving.r },
      { edge: "cx", value: moving.cx }
    ];
    var yEdges = [
      { edge: "y", value: moving.y },
      { edge: "b", value: moving.b },
      { edge: "cy", value: moving.cy }
    ];
    boxes.forEach(function (box) {
      var target = { id: box.id, parentBox: !!box.parentBox, frame: !!box.frame, moving: false };
      var xPoints = [box.x, box.r, box.cx];
      var yPoints = [box.y, box.b, box.cy];
      xEdges.forEach(function (edge) {
        xPoints.forEach(function (point) {
          if (Math.abs(edge.value - point) <= 0.51) addEdge(guides, "x", edge.edge, edge.value, target);
        });
      });
      yEdges.forEach(function (edge) {
        yPoints.forEach(function (point) {
          if (Math.abs(edge.value - point) <= 0.51) addEdge(guides, "y", edge.edge, edge.value, target);
        });
      });
    });
  }

  function pushGap(guides, a, b, axis, value, fromEdge, toEdge) {
    var key = "g:" + axis + ":" + fromEdge + ":" + toEdge + ":" + a.id + ":" + b.id;
    if (guides.some(function (guide) { return guide.key === key; })) return;
    guides.push({
      key: key,
      kind: "gap",
      axis: axis,
      value: value,
      from: { id: a.id, parentBox: !!a.parentBox, frame: !!a.frame, moving: a.id === "moving", edge: fromEdge },
      to: { id: b.id, parentBox: !!b.parentBox, frame: !!b.frame, moving: b.id === "moving", edge: toEdge }
    });
  }

  function rowMates(moving, siblings, axis) {
    return siblings.filter(function (box) {
      return axis === "x" ? rangesOverlap(moving.y, moving.b, box.y, box.b) : rangesOverlap(moving.x, moving.r, box.x, box.r);
    });
  }

  function hasSiblingGap(moving, siblings, axis) {
    var mates = rowMates(moving, siblings, axis);
    var refs = consecutiveGaps(mates, axis);
    if (!refs.length) return false;
    return consecutiveGaps(mates.concat([moving]), axis).some(function (gap) {
      if (gap.gap < 1 || (gap.a.id !== moving.id && gap.b.id !== moving.id)) return false;
      return refs.some(function (ref) { return Math.abs(ref.gap - gap.gap) <= 1; });
    });
  }

  function addSiblingGapGuides(guides, moving, siblings, axis) {
    var mates = rowMates(moving, siblings, axis);
    var refs = consecutiveGaps(mates, axis);
    if (!refs.length) return;
    consecutiveGaps(mates.concat([moving]), axis).forEach(function (gap) {
      if (gap.gap < 1 || (gap.a.id !== moving.id && gap.b.id !== moving.id)) return;
      var matched = refs.filter(function (ref) { return Math.abs(ref.gap - gap.gap) <= 1; });
      if (!matched.length) return;
      pushGap(guides, gap.a, gap.b, axis, matched[0].gap, "end", "start");
      matched.forEach(function (ref) {
        pushGap(guides, ref.a, ref.b, axis, matched[0].gap, "end", "start");
      });
    });
  }

  function addParentInsetGuides(guides, moving, parent) {
    var left = moving.x - parent.x;
    var right = parent.r - moving.r;
    if (left >= 1 && Math.abs(left - right) <= 1) {
      var across = Math.round((left + right) / 2);
      pushGap(guides, parent, moving, "x", across, "start", "start");
      pushGap(guides, moving, parent, "x", across, "end", "end");
    }
    var top = moving.y - parent.y;
    var bottom = parent.b - moving.b;
    if (top >= 1 && Math.abs(top - bottom) <= 1) {
      var down = Math.round((top + bottom) / 2);
      pushGap(guides, parent, moving, "y", down, "start", "start");
      pushGap(guides, moving, parent, "y", down, "end", "end");
    }
  }

  function alignGuideRecords(placed, pointerDx, pointerDy, gapAxis) {
    var context = dragContext(placed);
    if (!context) return [];
    var guides = [];
    var boxes = context.siblings.slice();
    if (context.parent) boxes.push(context.parent);
    addEdgeGuides(guides, context.moving, boxes);
    var axis = gapAxis;
    if (!axis) {
      var row = hasSiblingGap(context.moving, context.siblings, "x");
      var column = hasSiblingGap(context.moving, context.siblings, "y");
      if (row && !column) axis = "x";
      else if (column && !row) axis = "y";
      else if (row && column) axis = Math.abs(pointerDx) >= Math.abs(pointerDy) ? "x" : "y";
    }
    if (axis) addSiblingGapGuides(guides, context.moving, context.siblings, axis);
    if (context.parent) addParentInsetGuides(guides, context.moving, context.parent);
    return guides;
  }

  function clearAlignGuides() {
    var layer = document.getElementById("align-guides");
    if (!layer) return;
    layer.innerHTML = "";
    layer.hidden = true;
  }

  function alignScreenBox(ref, movingBox) {
    if (ref.moving) return movingBox;
    var el = null;
    if (ref.parentBox) {
      el = stage.querySelector('.form-sheet[data-id="' + ref.id + '"] .form-sheet-body');
      if (!el) el = stage.querySelector('.control[data-id="' + ref.id + '"]');
    } else if (ref.frame) {
      el = stage.querySelector('.form-sheet[data-id="' + ref.id + '"]');
    } else {
      el = stage.querySelector('.control[data-id="' + ref.id + '"]');
      if (!el) el = stage.querySelector('.form-sheet[data-id="' + ref.id + '"]');
    }
    return el ? measureBox(el) : null;
  }

  function selectionScreenBox(placed) {
    var box = null;
    placed.forEach(function (part) {
      if (!part.item.el) return;
      var next = measureBox(part.item.el);
      if (!box) {
        box = { left: next.left, top: next.top, right: next.right, bottom: next.bottom };
        return;
      }
      box.left = Math.min(box.left, next.left);
      box.top = Math.min(box.top, next.top);
      box.right = Math.max(box.right, next.right);
      box.bottom = Math.max(box.bottom, next.bottom);
    });
    return box;
  }

  function alignEdgeHtml(record, movingBox) {
    var span = { left: movingBox.left, top: movingBox.top, right: movingBox.right, bottom: movingBox.bottom };
    record.targets.forEach(function (target) {
      var other = alignScreenBox(target, movingBox);
      if (!other) return;
      span.left = Math.min(span.left, other.left);
      span.top = Math.min(span.top, other.top);
      span.right = Math.max(span.right, other.right);
      span.bottom = Math.max(span.bottom, other.bottom);
    });
    if (record.axis === "x") {
      var x = record.edge === "r" ? movingBox.right : record.edge === "cx" ? (movingBox.left + movingBox.right) / 2 : movingBox.left;
      return '<span class="align-line is-v" style="left:' + Math.round(x) + "px;top:" + Math.round(span.top) + "px;height:" + Math.max(1, Math.round(span.bottom - span.top)) + 'px"></span>';
    }
    var y = record.edge === "b" ? movingBox.bottom : record.edge === "cy" ? (movingBox.top + movingBox.bottom) / 2 : movingBox.top;
    return '<span class="align-line is-h" style="left:' + Math.round(span.left) + "px;top:" + Math.round(y) + "px;width:" + Math.max(1, Math.round(span.right - span.left)) + 'px"></span>';
  }

  function alignGapHtml(record, movingBox) {
    var from = alignScreenBox(record.from, movingBox);
    var to = alignScreenBox(record.to, movingBox);
    if (!from || !to) return "";
    var value = String(record.value);
    if (record.axis === "x") {
      var x1 = record.from.edge === "start" ? from.left : from.right;
      var x2 = record.to.edge === "start" ? to.left : to.right;
      var left = Math.min(x1, x2);
      var width = Math.abs(x2 - x1);
      if (width < 2) return "";
      var y = sharedMiddle(from.top, from.bottom, to.top, to.bottom);
      return (
        '<span class="align-line is-h" style="left:' + Math.round(left) + "px;top:" + Math.round(y) + "px;width:" + Math.round(width) + 'px"></span>' +
        '<span class="align-tick is-v" style="left:' + Math.round(x1) + "px;top:" + Math.round(y) + 'px"></span>' +
        '<span class="align-tick is-v" style="left:' + Math.round(x2) + "px;top:" + Math.round(y) + 'px"></span>' +
        '<span class="align-label" style="left:' + Math.round(left + width / 2) + "px;top:" + Math.round(y) + 'px">' + value + "</span>"
      );
    }
    var y1 = record.from.edge === "start" ? from.top : from.bottom;
    var y2 = record.to.edge === "start" ? to.top : to.bottom;
    var top = Math.min(y1, y2);
    var height = Math.abs(y2 - y1);
    if (height < 2) return "";
    var x = sharedMiddle(from.left, from.right, to.left, to.right);
    return (
      '<span class="align-line is-v" style="left:' + Math.round(x) + "px;top:" + Math.round(top) + "px;height:" + Math.round(height) + 'px"></span>' +
      '<span class="align-tick is-h" style="left:' + Math.round(x) + "px;top:" + Math.round(y1) + 'px"></span>' +
      '<span class="align-tick is-h" style="left:' + Math.round(x) + "px;top:" + Math.round(y2) + 'px"></span>' +
      '<span class="align-label" style="left:' + Math.round(x) + "px;top:" + Math.round(top + height / 2) + 'px">' + value + "</span>"
    );
  }

  function paintAlignGuides(records, placed) {
    var layer = document.getElementById("align-guides");
    if (!layer) return;
    var movingBox = selectionScreenBox(placed);
    var html = "";
    if (movingBox) {
      records.forEach(function (record) {
        html += record.kind === "gap" ? alignGapHtml(record, movingBox) : alignEdgeHtml(record, movingBox);
      });
    }
    layer.innerHTML = html;
    layer.hidden = !html;
  }

  function applyDragPosition(clientX, clientY, releaseSnap) {
    if (!moveDrag) return;
    var dx = (clientX - moveDrag.startX) / zoom;
    var dy = (clientY - moveDrag.startY) / zoom;
    moveDrag.clientX = clientX;
    moveDrag.clientY = clientY;
    moveDrag.moved = true;
    document.getElementById("canvas").classList.add("is-moving");
    var ignore = moveDrag.items.map(function (item) { return item.node.id; });
    var sampleType = moveDrag.items[0] && moveDrag.items[0].node.type;
    if (sampleType && sampleType !== "frame") {
      moveDrag.drop = dropTargetAt(clientX, clientY, sampleType, ignore);
      if (moveDrag.drop && moveDrag.drop.parent && !moveDrag.drop.reason) {
        var blockedReason = null;
        moveDrag.items.forEach(function (item) {
          var why = canMoveInto(item.node, moveDrag.drop.parent);
          if (why && !blockedReason) blockedReason = why;
        });
        if (blockedReason) moveDrag.drop.reason = blockedReason;
      }
      paintDropHint(moveDrag.drop, ignore);
    }
    var flowMove = moveDrag.items.every(function (item) { return isFlowChild(item.node); });
    if (flowMove) {
      clearAlignGuides();
      return;
    }
    var placed = moveDrag.items.map(function (item) {
      var size = nodeSize(item.node);
      return { item: item, x: Math.round(item.x + dx), y: Math.round(item.y + dy), w: size.w, h: size.h };
    });
    var gapAxis = null;
    if (!releaseSnap) {
      var shift = snapDragShift(placed);
      gapAxis = shift.gapAxis;
      placed.forEach(function (part) {
        part.x += shift.x;
        part.y += shift.y;
      });
    }
    placed.forEach(function (part) {
      var x = part.x;
      var y = part.y;
      if (part.item.node.type === "frame") {
        x = clampCanvas(x);
        y = clampCanvas(y);
      } else {
        if (x < 0) x = 0;
        if (y < 0) y = 0;
      }
      part.x = x;
      part.y = y;
      part.item.node.x = x;
      part.item.node.y = y;
      if (!part.item.el) return;
      if (part.item.node.type === "frame") applyFrameBox(part.item.node, part.item.el);
      else {
        part.item.el.style.left = x + "px";
        part.item.el.style.top = y + "px";
      }
    });
    if (moveDrag.items.some(function (item) { return item.node.type === "frame"; })) {
      fitStage();
      applyZoom();
    }
    if (selectedIds.length === 1 && moveDrag.items[0]) syncCoordFields(moveDrag.items[0].node);
    if (altHeld) renderMeasures();
    paintAlignGuides(releaseSnap ? [] : alignGuideRecords(placed, dx, dy, gapAxis), placed);
  }

  function syncCoordFields(node) {
    var xInput = document.getElementById("prop-x");
    var yInput = document.getElementById("prop-y");
    var wInput = document.getElementById("prop-w");
    var hInput = document.getElementById("prop-h");
    var size = nodeSize(node);
    var charMode = usesCharWidth(node);
    if (xInput && document.activeElement !== xInput) xInput.value = String(node.x);
    if (yInput && document.activeElement !== yInput) yInput.value = String(node.y);
    if (wInput && document.activeElement !== wInput) wInput.value = String(charMode ? charWidthOf(node) : size.w);
    if (hInput && document.activeElement !== hInput) hInput.value = String(size.h);
  }

  viewport.addEventListener("pointerdown", function (event) {
    if (canvasTool !== "cursor" || armedType || laterTool || previewOn || event.button !== 0) return;
    if (event.target.closest("[data-toggle-group]")) return;
    if (event.target.closest(".resize-handle") || event.target.closest(".comment-pin") || event.target.closest(".ruler") || event.target.closest(".user-guide") || event.target.closest(".canvas-float") || event.target.closest(".inline-edit")) return;
    var hit = event.target.closest(".control");
    if (!hit) {
      var caption = event.target.closest(".form-caption");
      if (caption) hit = caption.closest(".form-sheet");
    }
    if (!hit || !viewport.contains(hit)) return;
    var hitId = hit.getAttribute("data-id");
    if (selectedIds.indexOf(hitId) < 0) return;
    var items = selectionList()
      .map(function (node) {
        return {
          node: node,
          el: stage.querySelector('[data-id="' + node.id + '"]'),
          x: node.x || 0,
          y: node.y || 0
        };
      })
      .filter(function (item) {
        return item.el && !isLocked(item.node);
      });
    if (!items.length) return;
    moveDrag = {
      id: event.pointerId,
      items: items,
      startX: event.clientX,
      startY: event.clientY,
      clientX: event.clientX,
      clientY: event.clientY,
      moved: false,
      remembered: false,
      altCopy: event.altKey
    };
    try {
      hit.setPointerCapture(event.pointerId);
    } catch (error) {
      /* synthetic pointers in tests have nothing to capture */
    }
  });

  window.addEventListener("pointermove", function (event) {
    if (!moveDrag || event.pointerId !== moveDrag.id) return;
    var dx = (event.clientX - moveDrag.startX) / zoom;
    var dy = (event.clientY - moveDrag.startY) / zoom;
    if (!moveDrag.moved && Math.abs(dx) + Math.abs(dy) <= 3) return;
    if (moveDrag.altCopy && !moveDrag.copied) {
      remember();
      var copies = [];
      moveDrag.items.forEach(function (item) {
        var copy = cloneNode(item.node);
        copy.x = item.x;
        copy.y = item.y;
        insertAfter(item.node, copy);
        copies.push(copy);
      });
      selectedIds = copies.map(function (copy) {
        return copy.id;
      });
      selectedId = selectedIds[selectedIds.length - 1] || null;
      render();
      moveDrag.items = copies.map(function (copy) {
        return {
          node: copy,
          el: stage.querySelector('[data-id="' + copy.id + '"]'),
          x: copy.x || 0,
          y: copy.y || 0
        };
      });
      moveDrag.copied = true;
      moveDrag.remembered = true;
    }
    if (!moveDrag.remembered) {
      remember();
      moveDrag.remembered = true;
    }
    applyDragPosition(event.clientX, event.clientY, event.ctrlKey);
  });

  function adoptMany(nodes, parent, visibleIndex) {
    if (!parent || !nodes.length) return false;
    for (var i = 0; i < nodes.length; i += 1) {
      if (canMoveInto(nodes[i], parent)) return false;
    }
    nodes.forEach(function (node) {
      var current = parentOfNode(node.id);
      if (current && current.id === parent.id) return;
      removeNode(node.id);
    });
    if (!parent.children) parent.children = [];
    var ids = {};
    nodes.forEach(function (node) { ids[node.id] = true; });
    var rest = parent.children.filter(function (child) { return !ids[child.id]; });
    if (visibleIndex < 0) visibleIndex = 0;
    if (visibleIndex > rest.length) visibleIndex = rest.length;
    var next = rest.slice(0, visibleIndex).concat(nodes, rest.slice(visibleIndex));
    parent.children.length = 0;
    next.forEach(function (item) { parent.children.push(item); });
    return true;
  }

  function endMoveDrag(event) {
    if (!moveDrag || event.pointerId !== moveDrag.id) return;
    var drag = moveDrag;
    var moved = drag.moved;
    moveDrag = null;
    clearAlignGuides();
    clearDropHint();
    document.getElementById("canvas").classList.remove("is-moving");
    if (!moved) return;
    ignoreClickUntil = Date.now() + 400;
    var drop = drag.drop;
    var items = drag.items;
    var nodes = items.map(function (item) { return item.node; });
    var flowMove = nodes.every(isFlowChild);
    if (drop && drop.reason) {
      items.forEach(function (item) {
        item.node.x = item.x;
        item.node.y = item.y;
      });
      statusNote = drop.reason;
      render();
      return;
    }
    if (drop && drop.parent && nodes.every(function (node) { return node.type !== "frame"; })) {
      var sameParent = nodes.every(function (node) {
        var current = parentOfNode(node.id);
        return current && current.id === drop.parent.id;
      });
      if (!sameParent || (flowMove && isFlowParent(drop.parent))) {
        adoptMany(nodes, drop.parent, drop.visibleIndex);
        var local = localPointInParent(drop.parent, drag.clientX, drag.clientY);
        nodes.forEach(function (node, offset) {
          if (drop.parent.type === "frame") {
            node.x = local.x + offset * 8;
            node.y = local.y + offset * 8;
          }
        });
      }
    }
    render();
    if (altHeld) renderMeasures();
  }

  window.addEventListener("pointerup", endMoveDrag);
  window.addEventListener("pointercancel", endMoveDrag);
  window.addEventListener("keydown", function (event) {
    if (!moveDrag || !moveDrag.moved || event.key !== "Control" || event.repeat) return;
    applyDragPosition(moveDrag.clientX, moveDrag.clientY, true);
  });
  window.addEventListener("keyup", function (event) {
    if (!moveDrag || !moveDrag.moved || event.key !== "Control") return;
    applyDragPosition(moveDrag.clientX, moveDrag.clientY, false);
  });

  var selectDrag = null;
  var marqueeEl = document.getElementById("select-marquee");

  function canvasPoint(clientX, clientY) {
    var host = document.getElementById("canvas").getBoundingClientRect();
    return { x: clientX - host.left, y: clientY - host.top };
  }

  viewport.addEventListener("pointerdown", function (event) {
    if (canvasTool !== "cursor" || armedType || laterTool || previewOn || event.button !== 0) return;
    if (event.target.closest(".control") || event.target.closest(".resize-handle") || event.target.closest(".form-caption") || event.target.closest(".ruler") || event.target.closest(".comment-pin") || event.target.closest(".user-guide") || event.target.closest(".canvas-float")) return;
    var body = event.target.closest(".form-sheet-body");
    var onCanvas = event.target === viewport || event.target === stage || event.target === scaler || event.target.classList.contains("canvas-empty");
    if (!body && !onCanvas) return;
    selectDrag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      moved: false,
      additive: event.shiftKey,
      frameId: body ? body.closest(".form-sheet").getAttribute("data-id") : null
    };
  });

  window.addEventListener("pointermove", function (event) {
    if (!selectDrag || event.pointerId !== selectDrag.id || !marqueeEl) return;
    if (!selectDrag.moved && Math.abs(event.clientX - selectDrag.x) + Math.abs(event.clientY - selectDrag.y) <= 4) return;
    selectDrag.moved = true;
    var start = canvasPoint(selectDrag.x, selectDrag.y);
    var current = canvasPoint(event.clientX, event.clientY);
    marqueeEl.hidden = false;
    marqueeEl.style.left = Math.min(start.x, current.x) + "px";
    marqueeEl.style.top = Math.min(start.y, current.y) + "px";
    marqueeEl.style.width = Math.abs(start.x - current.x) + "px";
    marqueeEl.style.height = Math.abs(start.y - current.y) + "px";
  });

  function finishSelectDrag(event) {
    if (!selectDrag || event.pointerId !== selectDrag.id) return;
    var drag = selectDrag;
    selectDrag = null;
    if (marqueeEl) marqueeEl.hidden = true;
    if (!drag.moved) return;
    ignoreClickUntil = Date.now() + 400;
    var left = Math.min(drag.x, event.clientX);
    var right = Math.max(drag.x, event.clientX);
    var top = Math.min(drag.y, event.clientY);
    var bottom = Math.max(drag.y, event.clientY);
    var hits = [];
    var scope = drag.frameId ? stage.querySelector('.form-sheet[data-id="' + drag.frameId + '"]') : stage;
    if (scope) {
      scope.querySelectorAll(drag.frameId ? ".control" : ".form-sheet").forEach(function (el) {
        var rect = el.getBoundingClientRect();
        if (rect.left < right && rect.right > left && rect.top < bottom && rect.bottom > top) hits.push(el.getAttribute("data-id"));
      });
    }
    if (drag.additive) {
      hits.forEach(function (id) {
        if (id && selectedIds.indexOf(id) < 0) selectedIds.push(id);
      });
      selectedId = selectedIds.length ? selectedIds[selectedIds.length - 1] : null;
    } else if (hits.length) {
      selectedIds = hits;
      selectedId = hits[hits.length - 1];
    } else focusSelection(null);
    render();
  }

  window.addEventListener("pointerup", finishSelectDrag);
  window.addEventListener("pointercancel", function (event) {
    if (!selectDrag || event.pointerId !== selectDrag.id) return;
    selectDrag = null;
    if (marqueeEl) marqueeEl.hidden = true;
  });

  var zoomDrag = null;

  viewport.addEventListener("pointerdown", function (event) {
    if (canvasTool !== "zoom" || armedType || laterTool || previewOn || event.button !== 0) return;
    if (event.target.closest(".canvas-float") || event.target.closest(".component-dock") || event.target.closest(".ruler")) return;
    zoomDrag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      moved: false,
      out: event.altKey
    };
    event.preventDefault();
  });

  window.addEventListener("pointermove", function (event) {
    if (!zoomDrag || event.pointerId !== zoomDrag.id || !marqueeEl) return;
    if (!zoomDrag.moved && Math.abs(event.clientX - zoomDrag.x) + Math.abs(event.clientY - zoomDrag.y) <= 4) return;
    zoomDrag.moved = true;
    var start = canvasPoint(zoomDrag.x, zoomDrag.y);
    var current = canvasPoint(event.clientX, event.clientY);
    marqueeEl.hidden = false;
    marqueeEl.style.left = Math.min(start.x, current.x) + "px";
    marqueeEl.style.top = Math.min(start.y, current.y) + "px";
    marqueeEl.style.width = Math.abs(start.x - current.x) + "px";
    marqueeEl.style.height = Math.abs(start.y - current.y) + "px";
  });

  function finishZoomDrag(event) {
    if (!zoomDrag || event.pointerId !== zoomDrag.id) return;
    var drag = zoomDrag;
    zoomDrag = null;
    if (marqueeEl) marqueeEl.hidden = true;
    ignoreClickUntil = Date.now() + 400;
    if (drag.moved) {
      var left = Math.min(drag.x, event.clientX);
      var right = Math.max(drag.x, event.clientX);
      var top = Math.min(drag.y, event.clientY);
      var bottom = Math.max(drag.y, event.clientY);
      var stageRect = stage.getBoundingClientRect();
      var x = (left - stageRect.left) / zoom + CANVAS_MIN;
      var y = (top - stageRect.top) / zoom + CANVAS_MIN;
      var w = (right - left) / zoom;
      var h = (bottom - top) / zoom;
      if (w > 8 && h > 8) fitWorldBox(x, y, w, h, 24);
      return;
    }
    if (drag.out) setZoomAt(zoom / 1.6, drag.x, drag.y);
    else setZoomAt(zoom * 1.6, drag.x, drag.y);
  }

  window.addEventListener("pointerup", finishZoomDrag);
  window.addEventListener("pointercancel", function (event) {
    if (!zoomDrag || event.pointerId !== zoomDrag.id) return;
    zoomDrag = null;
    if (marqueeEl) marqueeEl.hidden = true;
  });

  viewport.addEventListener("dblclick", function (event) {
    if (previewOn || canvasTool === "hand" || canvasTool === "zoom") return;
    var handle = event.target.closest(".resize-handle");
    if (handle && viewport.contains(handle)) {
      var host = handle.closest(".control") || handle.closest(".form-sheet");
      var sized = host ? findNode(host.getAttribute("data-id")) : null;
      if (sized && (sized.type === "frame" || isFlowParent(sized))) {
        remember();
        hugNode(sized);
        render();
      }
      return;
    }
    if (event.target.closest(".form-caption")) return;
    var title = event.target.closest(".js-title");
    if (!title || !viewport.contains(title)) return;
    var id = title.getAttribute("data-title-for") || (title.closest("[data-id]") && title.closest("[data-id]").getAttribute("data-id"));
    var node = id ? findNode(id) : null;
    if (node && node.type !== "frame") startInlineEdit(node, "title", title);
  });

  var editorMenu = document.getElementById("editor-menu");

  function closeEditorMenu() {
    if (!editorMenu) return;
    editorMenu.hidden = true;
    editorMenu.innerHTML = "";
  }

  function openEditorMenu(x, y) {
    if (!editorMenu) return;
    var items = [
      ["Дублировать", "Ctrl+D", duplicateSelection],
      ["Копировать", "Ctrl+C", function () { copySelection(false); }],
      ["Вырезать", "Ctrl+X", function () { copySelection(true); }],
      ["Вставить", "Ctrl+V", function () { pasteSelection("new"); }],
      ["Вставить сюда", "", function () { pasteSelection("here"); }],
      ["Вставить поверх", "Ctrl+Shift+V", function () { pasteSelection("over"); }],
      ["Заменить из буфера", "Ctrl+Shift+R", replaceFromClipboard],
      ["Группировать", "Ctrl+G", groupSelection],
      ["Разгруппировать", "Ctrl+Shift+G", ungroupSelection],
      ["Скрыть", "Ctrl+Shift+H", function () {
        var nodes = selectionList();
        if (!nodes.length) return;
        remember();
        nodes.forEach(function (node) { node.visible = false; });
        render();
      }],
      ["Заблокировать", "", function () {
        var nodes = selectionList();
        if (!nodes.length) return;
        remember();
        nodes.forEach(function (node) { node.locked = true; });
        render();
      }],
      ["Обнять содержимое", "", function () {
        var nodes = selectionList();
        if (!nodes.length) return;
        remember();
        nodes.forEach(hugNode);
        render();
      }],
      ["Удалить", "Delete", deleteSelectedObject]
    ];
    editorMenu.innerHTML = items
      .map(function (item, index) {
        return '<button type="button" data-menu="' + index + '"><span>' + item[0] + "</span>" + (item[1] ? "<kbd>" + item[1] + "</kbd>" : "") + "</button>";
      })
      .join("");
    editorMenu.hidden = false;
    editorMenu.style.left = x + "px";
    editorMenu.style.top = y + "px";
    var rect = editorMenu.getBoundingClientRect();
    if (rect.right > window.innerWidth - 8) editorMenu.style.left = Math.max(8, window.innerWidth - rect.width - 8) + "px";
    if (rect.bottom > window.innerHeight - 8) editorMenu.style.top = Math.max(8, window.innerHeight - rect.height - 8) + "px";
    editorMenu.querySelectorAll("button").forEach(function (button) {
      button.addEventListener("click", function () {
        var action = items[Number(button.getAttribute("data-menu"))][2];
        closeEditorMenu();
        action();
      });
    });
  }

  viewport.addEventListener("contextmenu", function (event) {
    if (event.target.closest(".canvas-float")) return;
    event.preventDefault();
    var body = event.target.closest(".form-sheet-body");
    if (body) {
      var point = bodyPoint(event, body);
      menuPoint = { frameId: body.closest(".form-sheet").getAttribute("data-id"), x: point.x, y: point.y };
    } else menuPoint = null;
    var hit = event.target.closest(".control") || event.target.closest(".form-sheet");
    if (hit && selectedIds.indexOf(hit.getAttribute("data-id")) < 0) select(hit.getAttribute("data-id"));
    openEditorMenu(event.clientX, event.clientY);
  });

  viewport.addEventListener("pointerdown", function (event) {
    if (canvasTool !== "hand" || event.button !== 0) return;
    if (event.target.closest(".canvas-float")) return;
    handDrag = {
      id: event.pointerId,
      x: event.clientX,
      y: event.clientY,
      panX: panX,
      panY: panY,
      moved: false
    };
    document.getElementById("canvas").classList.add("is-panning");
    event.preventDefault();
  });

  window.addEventListener("pointermove", function (event) {
    if (!handDrag || event.pointerId !== handDrag.id) return;
    var dx = event.clientX - handDrag.x;
    var dy = event.clientY - handDrag.y;
    if (Math.abs(dx) + Math.abs(dy) > 3) handDrag.moved = true;
    panX = handDrag.panX + dx;
    panY = handDrag.panY + dy;
    applyZoom();
  });

  function endHandDrag(event) {
    if (!handDrag || event.pointerId !== handDrag.id) return;
    if (handDrag.moved) ignoreClickUntil = Date.now() + 400;
    handDrag = null;
    document.getElementById("canvas").classList.remove("is-panning");
  }

  window.addEventListener("pointerup", endHandDrag);
  window.addEventListener("pointercancel", endHandDrag);

  document.addEventListener("mousedown", function (event) {
    if (editorMenu && !editorMenu.hidden && !editorMenu.contains(event.target)) closeEditorMenu();
    if (!openDockGroup) return;
    if (dockMenu.contains(event.target) || event.target.closest(".dock-chevron") || event.target.closest(".dock-icon")) return;
    closeDockMenu();
  });

  window.addEventListener("pointermove", function (event) {
    measurePointer = { x: event.clientX, y: event.clientY };
    if (altHeld) renderMeasures();
  });

  document.addEventListener("keyup", function (event) {
    if (event.code === "Space") {
      if (spaceHold) releaseSpaceHand();
      return;
    }
    if (event.code !== "AltLeft") return;
    altHeld = false;
    syncArmed();
    clearMeasures();
  });

  window.addEventListener("blur", function () {
    altHeld = false;
    clearMeasures();
    releaseSpaceHand();
  });

  function commandKey(event) {
    return event.ctrlKey || event.metaKey;
  }

  document.addEventListener("keydown", function (event) {
    if (event.code === "Space") {
      if (isTyping(event)) return;
      event.preventDefault();
      if (event.repeat || spaceHold) return;
      if (canvasTool !== "cursor" || armedType || laterTool || previewOn) return;
      spaceHold = "cursor";
      canvasTool = "hand";
      syncArmed();
      renderPalette();
      renderStatus();
      return;
    }
    if (event.code === "AltLeft") {
      altHeld = true;
      if (!isTyping(event)) event.preventDefault();
      syncArmed();
      renderMeasures();
      return;
    }
    if (event.key === "Escape") {
      if (isTyping(event)) {
        event.target.blur();
        return;
      }
      if (placeDrag) {
        cancelPlaceDrag();
        return;
      }
      if (editorMenu && !editorMenu.hidden) {
        closeEditorMenu();
        return;
      }
      if (openDockGroup) {
        closeDockMenu();
        return;
      }
      if (previewOn) {
        exitPreview();
        return;
      }
      if (laterTool) {
        laterTool = null;
        linkFromId = null;
        syncLaterButtons();
        renderStatus();
        return;
      }
      if (armedType) {
        disarmTool();
        return;
      }
      if (canvasTool === "cursor" && selectedId) select(null);
      return;
    }
    if (isTyping(event)) return;
    if (commandKey(event) && event.code === "KeyZ" && !event.shiftKey && !event.altKey) {
      event.preventDefault();
      undo();
      return;
    }
    if (commandKey(event) && !event.altKey && ((event.code === "KeyZ" && event.shiftKey) || event.code === "KeyY")) {
      event.preventDefault();
      redo();
      return;
    }
    if (commandKey(event) && event.code === "KeyD" && !event.shiftKey) {
      event.preventDefault();
      duplicateSelection();
      return;
    }
    if (commandKey(event) && event.code === "KeyC" && !event.shiftKey) {
      event.preventDefault();
      copySelection(false);
      return;
    }
    if (commandKey(event) && event.code === "KeyX" && !event.shiftKey) {
      event.preventDefault();
      copySelection(true);
      return;
    }
    if (commandKey(event) && event.code === "KeyV" && event.shiftKey) {
      event.preventDefault();
      pasteSelection("over");
      return;
    }
    if (commandKey(event) && event.code === "KeyV") {
      event.preventDefault();
      pasteSelection("new");
      return;
    }
    if (commandKey(event) && event.code === "KeyR" && event.shiftKey) {
      event.preventDefault();
      replaceFromClipboard();
      return;
    }
    if (commandKey(event) && event.altKey && event.shiftKey && event.code === "KeyA") {
      event.preventDefault();
      suggestGroups();
      return;
    }
    if (commandKey(event) && event.code === "KeyG" && event.shiftKey) {
      event.preventDefault();
      ungroupSelection();
      return;
    }
    if (commandKey(event) && event.code === "KeyG") {
      event.preventDefault();
      groupSelection();
      return;
    }
    if (commandKey(event) && event.code === "KeyH" && event.shiftKey) {
      event.preventDefault();
      var hideNodes = selectionList();
      if (hideNodes.length) {
        remember();
        hideNodes.forEach(function (node) {
          node.visible = node.visible === false;
        });
        render();
      }
      return;
    }
    if (commandKey(event) && event.code === "KeyR" && !event.shiftKey) {
      event.preventDefault();
      var renameNode = selectedId ? findNode(selectedId) : null;
      var row = renameNode ? layerTree.querySelector('.layer-item[data-id="' + renameNode.id + '"] .layer-title') : null;
      if (renameNode && row) startInlineEdit(renameNode, "name", row);
      return;
    }
    if (!commandKey(event) && !event.altKey && event.shiftKey && event.code === "Digit1") {
      event.preventDefault();
      fitPageView();
      return;
    }
    if (!commandKey(event) && !event.altKey && event.shiftKey && event.code === "Digit2") {
      event.preventDefault();
      fitSelectionView();
      return;
    }
    if (commandKey(event) && event.code === "Digit0") {
      event.preventDefault();
      var midX = viewport.clientWidth / 2;
      var midY = viewport.clientHeight / 2;
      setZoomAt(1, viewport.getBoundingClientRect().left + midX, viewport.getBoundingClientRect().top + midY);
      return;
    }
    if (!commandKey(event) && !event.altKey && !event.shiftKey && event.code === "KeyV") {
      event.preventDefault();
      selectCanvasTool("cursor");
      return;
    }
    if (!commandKey(event) && !event.altKey && !event.shiftKey && event.code === "KeyH") {
      event.preventDefault();
      selectCanvasTool("hand");
      return;
    }
    if (!commandKey(event) && !event.altKey && !event.shiftKey && event.code === "KeyZ") {
      event.preventDefault();
      selectCanvasTool("zoom");
      return;
    }
    if (!commandKey(event) && !event.altKey && event.shiftKey && event.code === "KeyR") {
      event.preventDefault();
      toggleRulers();
      return;
    }
    if (!commandKey(event) && !event.altKey && event.shiftKey && event.code === "KeyG") {
      event.preventDefault();
      toggleLayout();
      return;
    }
    if (commandKey(event) && event.code === "KeyA" && !event.shiftKey) {
      event.preventDefault();
      selectAll();
      return;
    }
    if (event.key === "Tab") {
      event.preventDefault();
      selectRelative(event.shiftKey ? -1 : 1);
      return;
    }
    if (event.key === "Enter") {
      event.preventDefault();
      selectRelative(event.shiftKey ? "parent" : "child");
      return;
    }
    if (event.key === "ArrowLeft" || event.key === "ArrowRight" || event.key === "ArrowUp" || event.key === "ArrowDown") {
      event.preventDefault();
      nudgeSelection(event);
      return;
    }
    if (event.code === "BracketLeft" || event.code === "BracketRight") {
      event.preventDefault();
      var later = event.code === "BracketRight";
      if (commandKey(event)) moveSelectionOrder(later ? "end" : "start");
      else moveSelectionOrder(later ? 1 : -1);
      return;
    }
    if (event.key !== "Delete" && event.key !== "Backspace") return;
    if (selectedGuide) {
      event.preventDefault();
      deleteSelectedGuide();
      return;
    }
    event.preventDefault();
    deleteSelectedObject();
  });

  document.getElementById("undo").addEventListener("click", undo);
  document.getElementById("redo").addEventListener("click", redo);
  updateHistoryButtons();

  var FILE_KEY = "fesco-prototype-file";
  var VERSION_KEY = "fesco-prototype-versions";
  var COPY_KEY = "fesco-prototype-copy";
  var menuKind = null;
  var SKIP_SUGGEST = { page: true, pages: true, table: true, columnGroup: true, search: true, searchControl: true, viewStatus: true, context: true };
  var LINKABLE = { button: true, commandButton: true, hyperlink: true, commandHyperlink: true };

  function dropSections(list) {
    (list || []).forEach(function (page) {
      if (page) page.sections = [];
    });
  }

  function pageExtras(page) {
    page.sections = [];
    if (!page.comments) page.comments = [];
    return page;
  }

  function paintColor(value) {
    if (!value) return "";
    var named = { "синий": "#1f4b99", "красный": "#c44747", "зелёный": "#2e7d32", "зеленый": "#2e7d32", "серый": "#5c6573", "чёрный": "#1a1d23", "черный": "#1a1d23" };
    var key = String(value).toLowerCase();
    if (named[key]) return named[key];
    if (/^#([0-9a-f]{3}|[0-9a-f]{6})$/i.test(value)) return value;
    return "";
  }

  function clientHides(node) {
    if (!node || !node.clientOnly || node.clientOnly === "both") return false;
    var frame = frameContaining(node.id);
    var mode = frame && frame.client === "mobile" ? "mobile" : "desktop";
    return node.clientOnly !== mode;
  }

  function worldPoint(clientX, clientY) {
    var rect = stage.getBoundingClientRect();
    return {
      x: (clientX - rect.left) / zoom + CANVAS_MIN,
      y: (clientY - rect.top) / zoom + CANVAS_MIN
    };
  }

  function frameUnderWorld(world) {
    var frames = currentPage().frames;
    for (var i = frames.length - 1; i >= 0; i -= 1) {
      var frame = frames[i];
      if (world.x >= frame.x && world.x <= frame.x + frame.width && world.y >= frame.y && world.y <= frame.y + frame.height) return frame;
    }
    return null;
  }

  function defaultGridOverlays() {
    return [
      { id: "ov-columns", direction: "columns", count: 4, color: "#1f4b99", transparency: 52, align: "left" },
      { id: "ov-rows", direction: "rows", count: 4, color: "#c44747", transparency: 58, align: "top" }
    ];
  }

  function settleCanvasChrome(list) {
    (list || []).forEach(function (page) {
      (page.frames || []).forEach(ensureCanvasChrome);
    });
  }

  function currentSettingsFrame() {
    var frame = frameContaining(selectedId);
    if (frame) return frame;
    var page = currentPage();
    var frames = page && page.frames ? page.frames : [];
    return frames.length ? frames[0] : null;
  }

  function ensureCanvasChrome(frame) {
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

  function normalizeOverlay(overlay) {
    if (!overlay) return overlay;
    if (overlay.direction === "rows" || overlay.direction === "grid") overlay.direction = overlay.direction;
    else overlay.direction = "columns";
    var count = parseInt(overlay.count, 10);
    overlay.count = count >= 1 && count <= 12 ? count : 4;
    var cell = parseInt(overlay.size, 10);
    overlay.size = cell >= 1 && cell <= 400 ? cell : 32;
    if (!/^#[0-9a-fA-F]{6}$/.test(String(overlay.color || ""))) overlay.color = overlay.direction === "rows" ? "#c44747" : "#1f4b99";
    else overlay.color = String(overlay.color).toLowerCase();
    var transparency = parseInt(overlay.transparency, 10);
    overlay.transparency = transparency >= 0 && transparency <= 100 ? transparency : 55;
    if (overlay.direction === "columns") {
      if (overlay.align !== "left" && overlay.align !== "right" && overlay.align !== "center") overlay.align = "left";
    } else if (overlay.direction === "rows" && overlay.align !== "top" && overlay.align !== "bottom" && overlay.align !== "center") overlay.align = "top";
    return overlay;
  }

  function guideMetrics(frame) {
    if (frame) ensureCanvasChrome(frame);
    var style = frame && frame.guideStyle ? frame.guideStyle : { color: "#1f4b99", thickness: 1 };
    return { color: style.color, thickness: style.thickness };
  }

  function colorWithAlpha(hex, transparency) {
    var h = String(hex || "").replace("#", "");
    if (!/^[0-9a-fA-F]{6}$/.test(h)) h = "1f4b99";
    var n = parseInt(h, 16);
    var alpha = (100 - Math.max(0, Math.min(100, transparency))) / 100;
    return "rgba(" + ((n >> 16) & 255) + "," + ((n >> 8) & 255) + "," + (n & 255) + "," + alpha.toFixed(3) + ")";
  }

  function bandLayout(size, count, align) {
    var n = count;
    var gutter = n > 1 ? 8 : 0;
    var span = Math.round(size * 0.78);
    var band = Math.floor((span - gutter * (n - 1)) / n);
    if (band < 6) {
      gutter = n > 1 ? 4 : 0;
      band = Math.max(4, Math.floor((size - gutter * (n - 1)) / n));
    }
    var total = n * band + gutter * (n - 1);
    if (total > size) {
      band = Math.max(2, Math.floor((size - gutter * (n - 1)) / n));
      total = n * band + gutter * (n - 1);
    }
    var extra = Math.max(0, size - total);
    var start = 0;
    if (align === "right" || align === "bottom") start = extra;
    else if (align === "center") start = Math.round(extra / 2);
    var offsets = [];
    for (var i = 0; i < n; i += 1) offsets.push(start + i * (band + gutter));
    return { band: band, offsets: offsets };
  }

  function guideHtml(frame) {
    if (!showRulers) return "";
    var metrics = guideMetrics(frame);
    var shift = Math.floor(metrics.thickness / 2);
    return (frame.guides || []).map(function (guide) {
      var selected = selectedGuide && selectedGuide.id === guide.id;
      var pos = guide.axis === "x"
        ? "left:" + (guide.at - shift) + "px;width:" + metrics.thickness + "px"
        : "top:" + (guide.at - shift) + "px;height:" + metrics.thickness + "px";
      var color = selected ? "" : "background:" + metrics.color + ";";
      return '<span class="user-guide is-' + guide.axis + (selected ? " is-selected" : "") + '" data-guide="' + guide.id + '" data-frame="' + frame.id + '" style="' + pos + ";" + color + '"></span>';
    }).join("");
  }

  function findGuide(frame, id) {
    var list = frame && frame.guides ? frame.guides : [];
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function deleteSelectedGuide() {
    if (!selectedGuide) return;
    var frame = findNode(selectedGuide.frameId);
    var list = frame && frame.guides ? frame.guides : null;
    if (!list) {
      selectedGuide = null;
      return;
    }
    var index = -1;
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === selectedGuide.id) index = i;
    }
    if (index < 0) {
      selectedGuide = null;
      return;
    }
    remember();
    list.splice(index, 1);
    selectedGuide = null;
    render();
  }

  function gridVisual(size) {
    var cell = size >= 1 ? size : 1;
    var screen = cell * zoom;
    var stride = 1;
    if (screen < 8) stride = 2;
    if (screen * 2 < 8) stride = 4;
    if (screen * 4 < 8) stride = 8;
    var step = cell * stride;
    var thickness = 1 / zoom;
    if (thickness > step * 0.35) thickness = step * 0.35;
    return { step: step, thickness: thickness };
  }

  function gridLineStyle(overlay) {
    var visual = gridVisual(overlay.size);
    var ink = colorWithAlpha(overlay.color, overlay.transparency);
    var t = visual.thickness.toFixed(2);
    return "background-image:linear-gradient(to right," + ink + " " + t + "px,transparent " + t + "px),linear-gradient(to bottom," + ink + " " + t + "px,transparent " + t + "px);background-size:" + visual.step + "px " + visual.step + "px";
  }

  function syncGridScale() {
    if (!showLayout || !stage) return;
    var page = currentPage();
    (page.frames || []).forEach(function (frame) {
      var sheet = stage.querySelector('.form-sheet[data-id="' + frame.id + '"]');
      if (!sheet) return;
      var nodes = sheet.querySelectorAll(":scope > .layout-guides > .layout-grid");
      var grids = (frame.gridOverlays || []).filter(function (overlay) { return overlay.direction === "grid"; });
      if (nodes.length !== grids.length) return;
      for (var i = 0; i < grids.length; i += 1) nodes[i].style.cssText = gridLineStyle(grids[i]);
    });
  }

  function layoutHtml(frame) {
    if (!showLayout || !frame) return "";
    ensureCanvasChrome(frame);
    var width = Math.max(1, (frame.width || 0) - 2);
    var height = Math.max(1, (frame.height || 0) - 28);
    var marks = frame.gridOverlays.map(function (overlay) {
      if (overlay.direction === "grid") {
        return '<span class="layout-grid" style="' + gridLineStyle(overlay) + '"></span>';
      }
      var vertical = overlay.direction === "columns";
      var placed = bandLayout(vertical ? width : height, overlay.count, overlay.align);
      var color = colorWithAlpha(overlay.color, overlay.transparency);
      return placed.offsets.map(function (offset) {
        if (vertical) return '<span class="layout-band is-col" style="left:' + offset + "px;width:" + placed.band + "px;background:" + color + '"></span>';
        return '<span class="layout-band is-row" style="top:' + offset + "px;height:" + placed.band + "px;background:" + color + '"></span>';
      }).join("");
    }).join("");
    return '<div class="layout-guides" aria-hidden="true">' + marks + "</div>";
  }

  function repaintFrameChrome(frame) {
    if (!frame) return;
    var sheet = stage.querySelector('.form-sheet[data-id="' + frame.id + '"]');
    if (!sheet) return;
    sheet.querySelectorAll(":scope > .user-guide").forEach(function (el) { el.remove(); });
    var layout = sheet.querySelector(":scope > .layout-guides");
    if (layout) layout.remove();
    var html = guideHtml(frame) + layoutHtml(frame);
    if (!html) return;
    var body = sheet.querySelector(":scope > .form-sheet-body");
    if (body) body.insertAdjacentHTML("afterend", html);
    else sheet.insertAdjacentHTML("beforeend", html);
  }

  function drawRulers() {
    var rulerX = document.getElementById("ruler-x");
    var rulerY = document.getElementById("ruler-y");
    var corner = document.getElementById("ruler-corner");
    if (!rulerX || !rulerY) return;
    rulerX.hidden = !showRulers;
    rulerY.hidden = !showRulers;
    if (corner) corner.hidden = !showRulers;
    if (!showRulers) return;
    var view = viewport.getBoundingClientRect();
    var host = stage.getBoundingClientRect();
    var step = zoom >= 1.5 ? 50 : zoom < 0.6 ? 200 : 100;
    function tickX(value) {
      return (value - CANVAS_MIN) * zoom + host.left - view.left;
    }
    function tickY(value) {
      return (value - CANVAS_MIN) * zoom + host.top - view.top;
    }
    var startX = Math.floor(((20 + view.left - host.left) / zoom + CANVAS_MIN) / step) * step;
    var endX = (view.width + view.left - host.left) / zoom + CANVAS_MIN;
    var xHtml = "";
    for (var x = startX; x < endX + step; x += step) xHtml += '<span class="ruler-tick" style="left:' + tickX(x) + 'px">' + x + "</span>";
    rulerX.innerHTML = xHtml;
    var startY = Math.floor(((20 + view.top - host.top) / zoom + CANVAS_MIN) / step) * step;
    var endY = (view.height + view.top - host.top) / zoom + CANVAS_MIN;
    var yHtml = "";
    for (var y = startY; y < endY + step; y += step) yHtml += '<span class="ruler-tick" style="top:' + tickY(y) + 'px">' + y + "</span>";
    rulerY.innerHTML = yHtml;
  }

  function moveGuidePreview(event, axis) {
    var el = document.getElementById("guide-preview");
    if (!el) return;
    var view = viewport.getBoundingClientRect();
    var metrics = guideMetrics(currentSettingsFrame());
    el.hidden = false;
    el.className = "guide-preview is-" + axis;
    el.style.background = metrics.color;
    if (axis === "x") {
      el.style.left = event.clientX - view.left + "px";
      el.style.top = "20px";
      el.style.width = metrics.thickness + "px";
      el.style.height = Math.max(0, view.height - 20) + "px";
    } else {
      el.style.top = event.clientY - view.top + "px";
      el.style.left = "20px";
      el.style.height = metrics.thickness + "px";
      el.style.width = Math.max(0, view.width - 20) + "px";
    }
  }

  function pointerOnSourceRuler(event, axis) {
    var view = viewport.getBoundingClientRect();
    var x = event.clientX - view.left;
    var y = event.clientY - view.top;
    if (x < 0 || y < 0 || x > view.width || y > view.height) return false;
    if (axis === "y") return y <= 20;
    return x <= 20;
  }

  function bindRuler(id, axis) {
    var ruler = document.getElementById(id);
    if (!ruler) return;
    ruler.addEventListener("pointerdown", function (event) {
      if (!showRulers || event.button !== 0) return;
      event.preventDefault();
      event.stopPropagation();
      guideDrag = { pointerId: event.pointerId, axis: axis, mode: "create" };
      moveGuidePreview(event, axis);
    });
  }

  bindRuler("ruler-x", "y");
  bindRuler("ruler-y", "x");

  viewport.addEventListener("pointerdown", function (event) {
    var guideEl = event.target.closest(".user-guide");
    if (!guideEl || event.button !== 0) return;
    event.preventDefault();
    event.stopPropagation();
    var frame = findNode(guideEl.getAttribute("data-frame"));
    var guide = findGuide(frame, guideEl.getAttribute("data-guide"));
    if (!frame || !guide) return;
    selectedGuide = { id: guide.id, frameId: frame.id };
    guideDrag = {
      pointerId: event.pointerId,
      axis: guide.axis,
      mode: "move",
      frameId: frame.id,
      guideId: guide.id,
      moved: false
    };
    stage.querySelectorAll(".user-guide").forEach(function (el) {
      el.classList.toggle("is-selected", el.getAttribute("data-guide") === guide.id);
    });
  }, true);

  function placeGuideAt(guide, frame, event) {
    var world = worldPoint(event.clientX, event.clientY);
    guide.at = Math.round(guide.axis === "x" ? world.x - frame.x : world.y - frame.y);
    var el = stage.querySelector('[data-guide="' + guide.id + '"]');
    if (!el) return;
    if (guide.axis === "x") el.style.left = guide.at + "px";
    else el.style.top = guide.at + "px";
  }

  window.addEventListener("pointermove", function (event) {
    if (!guideDrag || event.pointerId !== guideDrag.pointerId) return;
    if (guideDrag.mode === "move") {
      var frame = findNode(guideDrag.frameId);
      var guide = findGuide(frame, guideDrag.guideId);
      if (!frame || !guide) return;
      if (!guideDrag.moved) {
        remember();
        guideDrag.moved = true;
      }
      placeGuideAt(guide, frame, event);
      return;
    }
    moveGuidePreview(event, guideDrag.axis);
  });

  window.addEventListener("pointerup", function (event) {
    if (!guideDrag || event.pointerId !== guideDrag.pointerId) return;
    if (guideDrag.mode === "move") {
      var frame = findNode(guideDrag.frameId);
      var guide = findGuide(frame, guideDrag.guideId);
      var dropOnRuler = guide && showRulers && pointerOnSourceRuler(event, guide.axis);
      if (dropOnRuler) {
        if (!guideDrag.moved) remember();
        var index = frame.guides.indexOf(guide);
        if (index >= 0) frame.guides.splice(index, 1);
        selectedGuide = null;
      }
      guideDrag = null;
      ignoreClickUntil = Date.now() + 300;
      render();
      return;
    }
    var axis = guideDrag.axis;
    guideDrag = null;
    var preview = document.getElementById("guide-preview");
    if (preview) preview.hidden = true;
    ignoreClickUntil = Date.now() + 300;
    var world = worldPoint(event.clientX, event.clientY);
    var target = frameUnderWorld(world);
    if (!target) {
      statusNote = "Направляющая ставится на форму";
      renderStatus();
      return;
    }
    remember();
    if (!target.guides) target.guides = [];
    target.guides.push({
      id: "guide-" + nextSerial,
      axis: axis,
      at: Math.round(axis === "x" ? world.x - target.x : world.y - target.y)
    });
    nextSerial += 1;
    render();
  });

  function toggleRulers() {
    showRulers = !showRulers;
    if (!showRulers) selectedGuide = null;
    renderCanvas();
    syncLaterButtons();
  }

  function toggleLayout() {
    showLayout = !showLayout;
    renderCanvas();
    syncLaterButtons();
  }

  function chevronSvg(up) {
    var d = up ? "M3.2 10.4 8 5.6l4.8 4.8" : "M3.2 5.6 8 10.4l4.8-4.8";
    return '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="' + d + '" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"></path></svg>';
  }

  function setFloatFold(button, collapsed) {
    if (!button) return;
    var label = collapsed ? "Развернуть" : "Свернуть";
    button.title = label;
    button.setAttribute("aria-label", label);
    button.setAttribute("aria-expanded", collapsed ? "false" : "true");
    button.innerHTML = chevronSvg(!collapsed);
  }

  function findOverlay(frame, id) {
    var list = frame && frame.gridOverlays ? frame.gridOverlays : [];
    for (var i = 0; i < list.length; i += 1) {
      if (list[i].id === id) return list[i];
    }
    return null;
  }

  function overlayOptions(direction, align) {
    var pairs = direction === "rows"
      ? [["top", "Сверху"], ["bottom", "Снизу"], ["center", "От центра"]]
      : [["left", "Слева"], ["right", "Справа"], ["center", "По центру"]];
    return pairs.map(function (pair) {
      return '<option value="' + pair[0] + '"' + (pair[0] === align ? " selected" : "") + ">" + pair[1] + "</option>";
    }).join("");
  }

  function gridBodySignature(frame) {
    if (!frame) return "none";
    ensureCanvasChrome(frame);
    return frame.id + ":" + frame.gridOverlays.map(function (overlay) {
      return overlay.id + ":" + overlay.direction;
    }).join("|");
  }

  function syncOverlayFields(frame) {
    if (!frame) return;
    frame.gridOverlays.forEach(function (overlay) {
      var card = null;
      var cards = document.querySelectorAll("#grid-settings .overlay-card");
      for (var i = 0; i < cards.length; i += 1) {
        if (cards[i].getAttribute("data-overlay") === overlay.id) card = cards[i];
      }
      if (!card) return;
      var count = card.querySelector('[data-overlay-field="count"]');
      var size = card.querySelector('[data-overlay-field="size"]');
      var color = card.querySelector('[data-overlay-field="color"]');
      var transparency = card.querySelector('[data-overlay-field="transparency"]');
      var align = card.querySelector('[data-overlay-field="align"]');
      var value = card.querySelector(".float-opacity-value");
      if (count && document.activeElement !== count) count.value = String(overlay.count);
      if (size && document.activeElement !== size) size.value = String(overlay.size);
      if (color && document.activeElement !== color) color.value = overlay.color;
      if (transparency && document.activeElement !== transparency) transparency.value = String(overlay.transparency);
      if (align && document.activeElement !== align) align.value = overlay.align;
      if (value && document.activeElement !== transparency) value.textContent = overlay.transparency + "%";
    });
  }

  function renderGridBody(frame) {
    var body = document.getElementById("grid-settings-body");
    if (!body) return;
    if (!frame) {
      body.innerHTML = '<p class="float-note">Нет текущей формы</p>';
      gridBodyKey = "none";
      return;
    }
    ensureCanvasChrome(frame);
    var key = gridBodySignature(frame);
    if (key === gridBodyKey && body.querySelector(".overlay-card, .overlay-add, .float-note")) {
      syncOverlayFields(frame);
      return;
    }
    var html = frame.gridOverlays.map(function (overlay, index) {
      var countLabel = overlay.direction === "rows" ? "Строк" : "Столбцов";
      var directionRow = '<div class="float-row"><label for="ov-dir-' + index + '">Направление</label>' +
        '<select id="ov-dir-' + index + '" class="title-input" data-overlay-field="direction">' +
        '<option value="columns"' + (overlay.direction === "columns" ? " selected" : "") + ">Столбцы</option>" +
        '<option value="rows"' + (overlay.direction === "rows" ? " selected" : "") + ">Строки</option>" +
        '<option value="grid"' + (overlay.direction === "grid" ? " selected" : "") + ">Сетка</option></select></div>";
      var opacityRow = '<div class="float-row"><label for="ov-opacity-' + index + '">Прозрачность</label>' +
        '<span class="float-opacity"><input id="ov-opacity-' + index + '" type="range" min="0" max="100" step="1" data-overlay-field="transparency" value="' + overlay.transparency + '">' +
        '<span class="float-opacity-value">' + overlay.transparency + "%</span></span></div>";
      var fields = overlay.direction === "grid"
        ? directionRow +
          '<div class="float-row"><label for="ov-size-' + index + '">Размер клетки</label>' +
          '<input id="ov-size-' + index + '" class="title-input" type="number" min="1" max="400" step="1" data-overlay-field="size" value="' + overlay.size + '"></div>' +
          '<div class="float-row"><label for="ov-color-' + index + '">Цвет</label>' +
          '<input id="ov-color-' + index + '" class="float-color" type="color" data-overlay-field="color" value="' + overlay.color + '"></div>' +
          opacityRow
        : directionRow +
          '<div class="float-row"><label for="ov-count-' + index + '">' + countLabel + "</label>" +
          '<input id="ov-count-' + index + '" class="title-input" type="number" min="1" max="12" step="1" data-overlay-field="count" value="' + overlay.count + '"></div>' +
          '<div class="float-row"><label for="ov-color-' + index + '">Цвет</label>' +
          '<input id="ov-color-' + index + '" class="float-color" type="color" data-overlay-field="color" value="' + overlay.color + '"></div>' +
          opacityRow +
          '<div class="float-row"><label for="ov-align-' + index + '">Выравнивание</label>' +
          '<select id="ov-align-' + index + '" class="title-input" data-overlay-field="align">' + overlayOptions(overlay.direction, overlay.align) + "</select></div>";
      return '<section class="overlay-card" data-overlay="' + escapeHtml(overlay.id) + '">' +
        '<div class="overlay-card-head"><span>Наложение ' + (index + 1) + "</span>" +
        '<button type="button" class="toolbar-button overlay-delete" data-overlay-delete="' + escapeHtml(overlay.id) + '">Удалить</button></div>' +
        fields +
        "</section>";
    }).join("");
    if (!frame.gridOverlays.length) html = '<p class="float-note">Наложений нет</p>';
    body.innerHTML = html + '<button type="button" class="toolbar-button overlay-add" id="overlay-add">Добавить наложение</button>';
    gridBodyKey = key;
  }

  function renderGuidePanel() {
    var guides = document.getElementById("guides-settings");
    var grid = document.getElementById("grid-settings");
    if (guides) {
      guides.hidden = !showRulers;
      guides.classList.toggle("is-collapsed", guidesCollapsed);
      setFloatFold(document.getElementById("guides-settings-toggle"), guidesCollapsed);
    }
    if (grid) {
      grid.hidden = !showLayout;
      grid.classList.toggle("is-collapsed", gridCollapsed);
      setFloatFold(document.getElementById("grid-settings-toggle"), gridCollapsed);
    }
    var frame = currentSettingsFrame();
    var color = document.getElementById("guide-color");
    var thickness = document.getElementById("guide-thickness");
    var clear = document.getElementById("guide-clear");
    if (frame) ensureCanvasChrome(frame);
    if (color) {
      color.disabled = !frame;
      if (frame && document.activeElement !== color) color.value = frame.guideStyle.color;
    }
    if (thickness) {
      thickness.disabled = !frame;
      if (frame && document.activeElement !== thickness) thickness.value = String(frame.guideStyle.thickness);
    }
    if (clear) clear.disabled = !frame;
    renderGridBody(frame);
  }

  function applyGuideStyle(frame) {
    if (!frame) return;
    ensureCanvasChrome(frame);
    repaintFrameChrome(frame);
  }

  function walkAll(visitor) {
    pages.forEach(function (page) {
      (page.frames || []).forEach(function (frame) {
        visitor(frame);
        function walk(nodes) {
          (nodes || []).forEach(function (node) {
            visitor(node);
            if (node.children) walk(node.children);
          });
        }
        walk(frame.children);
      });
    });
  }

  function suggestGroups() {
    var frame = frameContaining(selectedId) || currentPage().frames[0];
    if (!frame) return;
    var kids = frame.children.filter(function (child) {
      return !SKIP_SUGGEST[child.type] && !SKIP_SUGGEST[child.canvas] && !CONTAINERS[child.type];
    });
    if (kids.length < 2) {
      statusNote = "Мало свободных полей, чтобы собрать группу";
      renderStatus();
      return;
    }
    var sorted = kids.slice().sort(function (a, b) { return (a.y || 0) - (b.y || 0) || (a.x || 0) - (b.x || 0); });
    var rows = [];
    sorted.forEach(function (child) {
      var row = rows[rows.length - 1];
      if (!row || Math.abs((child.y || 0) - (row[0].y || 0)) > 36) rows.push([child]);
      else row.push(child);
    });
    var clusters = rows.filter(function (row) { return row.length >= 2; });
    if (!clusters.length) clusters = [sorted];
    remember();
    clusters.forEach(function (cluster) {
      var minX = Infinity;
      var minY = Infinity;
      var maxX = 0;
      var maxY = 0;
      cluster.forEach(function (child) {
        minX = Math.min(minX, child.x || 0);
        minY = Math.min(minY, child.y || 0);
        maxX = Math.max(maxX, (child.x || 0) + (child.width || 260));
        maxY = Math.max(maxY, (child.y || 0) + (child.height || 36));
      });
      nameCount.group = (nameCount.group || 0) + 1;
      var group = {
        id: "el-" + nextSerial,
        type: "group",
        canvas: "group",
        name: "ГруппаФормы" + nameCount.group,
        title: "Группа " + nameCount.group,
        view: "ОбычнаяГруппа",
        x: minX,
        y: minY,
        width: Math.max(80, maxX - minX),
        height: Math.max(40, maxY - minY),
        children: [],
        suggested: true,
        grouping: cluster.length >= 2 && Math.abs((cluster[cluster.length - 1].x || 0) - (cluster[0].x || 0)) > 48 ? "horizontal" : "vertical",
        display: "normal",
        behavior: "usual",
        showTitle: true,
        childGap: 8
      };
      nextSerial += 1;
      cluster.forEach(function (child) {
        var index = frame.children.indexOf(child);
        if (index >= 0) frame.children.splice(index, 1);
        child.x = (child.x || 0) - minX;
        child.y = (child.y || 0) - minY;
        group.children.push(child);
      });
      frame.children.push(group);
    });
    statusNote = "Собраны группы. Проверьте направление, отмена вернёт поля";
    render();
  }

  function selectionSiblings() {
    var nodes = selectionList().filter(function (node) {
      return node.type !== "frame";
    });
    if (!nodes.length) return null;
    var parent = parentOfNode(nodes[0].id);
    if (!parent) return null;
    for (var i = 1; i < nodes.length; i += 1) {
      var owner = parentOfNode(nodes[i].id);
      if (!owner || owner.id !== parent.id) return null;
    }
    return { parent: parent, nodes: nodes };
  }

  function guessGrouping(nodes) {
    if (nodes.length < 2) return "vertical";
    var minX = Infinity;
    var minY = Infinity;
    var maxX = -Infinity;
    var maxY = -Infinity;
    nodes.forEach(function (node) {
      var x = node.x || 0;
      var y = node.y || 0;
      minX = Math.min(minX, x);
      minY = Math.min(minY, y);
      maxX = Math.max(maxX, x);
      maxY = Math.max(maxY, y);
    });
    return maxX - minX > (maxY - minY) * 1.15 ? "horizontal" : "vertical";
  }

  function groupSelection() {
    var pack = selectionSiblings();
    if (!pack) {
      statusNote = "Группировать можно только соседние элементы одного родителя";
      renderStatus();
      return;
    }
    var reason = adoptReason("group", pack.parent);
    if (reason) {
      statusNote = reason;
      renderStatus();
      return;
    }
    remember();
    var nodes = pack.nodes;
    var parent = pack.parent;
    var firstIndex = parent.children.length;
    nodes.forEach(function (node) {
      var i = parent.children.indexOf(node);
      if (i >= 0 && i < firstIndex) firstIndex = i;
    });
    var minX = Infinity;
    var minY = Infinity;
    var maxR = 0;
    var maxB = 0;
    nodes.forEach(function (node) {
      keepLaidOutSize(node);
      var size = nodeSize(node);
      minX = Math.min(minX, node.x || 0);
      minY = Math.min(minY, node.y || 0);
      maxR = Math.max(maxR, (node.x || 0) + size.w);
      maxB = Math.max(maxB, (node.y || 0) + size.h);
    });
    nameCount.group = (nameCount.group || 0) + 1;
    var group = {
      id: "el-" + nextSerial,
      type: "group",
      canvas: "group",
      name: "ОбычнаяГруппа" + nameCount.group,
      title: "Группа " + nameCount.group,
      view: "ОбычнаяГруппа",
      grouping: guessGrouping(nodes),
      display: "normal",
      behavior: "usual",
      showTitle: true,
      childGap: 8,
      stretchH: "auto",
      stretchV: "auto",
      children: []
    };
    nextSerial += 1;
    if (parent.type === "frame") {
      group.x = minX === Infinity ? 0 : minX;
      group.y = minY === Infinity ? 0 : minY;
    }
    nodes.forEach(function (node) {
      var i = parent.children.indexOf(node);
      if (i >= 0) parent.children.splice(i, 1);
      if (parent.type === "frame") {
        node.x = (node.x || 0) - group.x;
        node.y = (node.y || 0) - group.y;
      }
      group.children.push(node);
    });
    var insertAt = Math.min(firstIndex, parent.children.length);
    parent.children.splice(insertAt, 0, group);
    focusSelection(group.id);
    statusNote = "Собрана обычная группа";
    render();
  }

  function ungroupSelection() {
    var nodes = selectionList().filter(function (node) {
      return node.type === "group";
    });
    if (!nodes.length) {
      statusNote = "Разгруппировать можно только обычную группу";
      renderStatus();
      return;
    }
    remember();
    var created = [];
    nodes.forEach(function (group) {
      var parent = parentOfNode(group.id);
      if (!parent || !parent.children) return;
      var index = parent.children.indexOf(group);
      if (index < 0) return;
      var kids = group.children.slice();
      parent.children.splice(index, 1);
      kids.forEach(function (child, offset) {
        if (parent.type === "frame") {
          child.x = (group.x || 0) + (child.x || 0);
          child.y = (group.y || 0) + (child.y || 0);
        }
        parent.children.splice(index + offset, 0, child);
        created.push(child);
      });
    });
    if (created.length) {
      selectedIds = created.map(function (item) {
        return item.id;
      });
      selectedId = selectedIds[selectedIds.length - 1];
    }
    statusNote = "Группа разобрана";
    render();
  }

  function alignSelection(kind) {
    var nodes = selectionList();
    if (nodes.length < 2) return;
    var parent = nodes[0].type === "frame" ? null : parentOfNode(nodes[0].id);
    var sameFlow =
      parent &&
      parent.type !== "frame" &&
      isFlowParent(parent) &&
      nodes.every(function (node) {
        var owner = parentOfNode(node.id);
        return owner && owner.id === parent.id;
      });
    remember();
    if (sameFlow) {
      if (kind === "left") parent.hAlign = "left";
      if (kind === "center") parent.hAlign = "center";
      if (kind === "right") parent.hAlign = "right";
      if (kind === "top") parent.vAlign = "top";
      if (kind === "middle") parent.vAlign = "center";
      if (kind === "bottom") parent.vAlign = "bottom";
      if (kind === "dist-h" || kind === "dist-v") parent.mainAlign = "between";
      statusNote = "Положение записано у группы";
      render();
      return;
    }
    var free = nodes.filter(function (node) {
      return !isLocked(node) && (node.type === "frame" || !isFlowChild(node));
    });
    if (free.length < 2) {
      statusNote = "Выравнивание: выберите два свободных объекта";
      render();
      return;
    }
    var boxes = free.map(function (node) {
      var size = nodeSize(node);
      return { node: node, x: node.x || 0, y: node.y || 0, w: size.w, h: size.h };
    });
    var minX = Math.min.apply(null, boxes.map(function (b) { return b.x; }));
    var minY = Math.min.apply(null, boxes.map(function (b) { return b.y; }));
    var maxR = Math.max.apply(null, boxes.map(function (b) { return b.x + b.w; }));
    var maxB = Math.max.apply(null, boxes.map(function (b) { return b.y + b.h; }));
    boxes.forEach(function (b) {
      if (kind === "left") b.node.x = minX;
      if (kind === "center") b.node.x = Math.round(minX + (maxR - minX) / 2 - b.w / 2);
      if (kind === "right") b.node.x = maxR - b.w;
      if (kind === "top") b.node.y = minY;
      if (kind === "middle") b.node.y = Math.round(minY + (maxB - minY) / 2 - b.h / 2);
      if (kind === "bottom") b.node.y = maxB - b.h;
    });
    if (kind === "dist-h" || kind === "dist-v") {
      var axis = kind === "dist-h" ? "x" : "y";
      var sizeKey = kind === "dist-h" ? "w" : "h";
      var ordered = boxes.slice().sort(function (a, b) {
        return a[axis] - b[axis];
      });
      if (ordered.length > 1) {
        var first = ordered[0];
        var last = ordered[ordered.length - 1];
        var span = last[axis] + last[sizeKey] - first[axis];
        var total = 0;
        ordered.forEach(function (b) {
          total += b[sizeKey];
        });
        var gap = (span - total) / (ordered.length - 1);
        var cursor = first[axis];
        ordered.forEach(function (b) {
          b.node[axis] = Math.round(cursor);
          cursor += b[sizeKey] + gap;
        });
      }
    }
    render();
  }

  function renderAlignBar() {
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

  function hugNode(node) {
    if (!node) return;
    if (node.type === "frame") {
      var kids = node.children || [];
      if (!kids.length) return;
      var pad = 12;
      var cap = 26;
      var maxR = 80;
      var maxB = 40;
      kids.forEach(function (child) {
        var size = nodeSize(child);
        maxR = Math.max(maxR, (child.x || 0) + size.w + pad);
        maxB = Math.max(maxB, (child.y || 0) + size.h + pad);
      });
      node.width = Math.max(200, Math.round(maxR));
      node.height = Math.max(120, Math.round(maxB + cap));
      return;
    }
    if (!isFlowParent(node) && node.type !== "group") return;
    var el = hostElement(node);
    if (!el) return;
    var box = el.querySelector(".control-children") || el;
    var extraW = Math.max(0, el.offsetWidth - box.clientWidth);
    var extraH = Math.max(0, el.offsetHeight - box.clientHeight);
    node.width = Math.max(40, Math.round(box.scrollWidth + extraW));
    node.height = Math.max(24, Math.round(box.scrollHeight + extraH));
  }

  function fitWorldBox(x, y, w, h, pad) {
    pad = pad || 48;
    var width = viewport.clientWidth;
    var height = viewport.clientHeight;
    if (width < 40 || height < 40) return;
    var next = Math.min((width - pad * 2) / Math.max(1, w), (height - pad * 2) / Math.max(1, h));
    setZoom(next);
    var cx = canvasOffset(x + w / 2) * zoom;
    var cy = canvasOffset(y + h / 2) * zoom;
    panX = width / 2 - cx;
    panY = height / 2 - cy;
    applyZoom();
  }

  function fitPageView() {
    var frames = currentPage().frames;
    if (!frames.length) return;
    var x = Infinity;
    var y = Infinity;
    var r = -Infinity;
    var b = -Infinity;
    frames.forEach(function (frame) {
      x = Math.min(x, frame.x);
      y = Math.min(y, frame.y);
      r = Math.max(r, frame.x + frame.width);
      b = Math.max(b, frame.y + frame.height);
    });
    fitWorldBox(x, y, r - x, b - y, 64);
  }

  function fitSelectionView() {
    var nodes = selectionList();
    if (!nodes.length) {
      fitPageView();
      return;
    }
    var x = Infinity;
    var y = Infinity;
    var r = -Infinity;
    var b = -Infinity;
    nodes.forEach(function (node) {
      if (node.type === "frame") {
        x = Math.min(x, node.x);
        y = Math.min(y, node.y);
        r = Math.max(r, node.x + node.width);
        b = Math.max(b, node.y + node.height);
        return;
      }
      var el = hostElement(node);
      if (!el) return;
      var rect = el.getBoundingClientRect();
      var stageRect = stage.getBoundingClientRect();
      var localX = (rect.left - stageRect.left) / zoom + CANVAS_MIN;
      var localY = (rect.top - stageRect.top) / zoom + CANVAS_MIN;
      var w = rect.width / zoom;
      var h = rect.height / zoom;
      x = Math.min(x, localX);
      y = Math.min(y, localY);
      r = Math.max(r, localX + w);
      b = Math.max(b, localY + h);
    });
    if (!isFinite(x)) return;
    fitWorldBox(x, y, r - x, b - y, 72);
  }

  function startInlineEdit(node, field, target) {
    if (!node || !target) return;
    if (field === "title" && node.type === "frame") return;
    if (target.querySelector && target.querySelector("input")) return;
    var input = document.createElement("input");
    input.className = "title-input inline-edit";
    input.value = field === "name" ? node.name || "" : node.title || "";
    input.setAttribute("aria-label", field === "name" ? "Имя элемента" : "Заголовок");
    var host = target;
    var previous = host.textContent;
    host.textContent = "";
    host.appendChild(input);
    input.focus();
    input.select();
    var done = false;
    function finish(save) {
      if (done) return;
      done = true;
      if (save) {
        if (field === "name") {
          remember();
          var err = applyElementName(node, input.value);
          if (err) statusNote = err;
        } else {
          remember();
          node.title = input.value;
        }
      }
      render();
    }
    input.addEventListener("keydown", function (event) {
      if (event.key === "Enter") {
        event.preventDefault();
        finish(true);
      }
      if (event.key === "Escape") {
        event.preventDefault();
        event.stopPropagation();
        finish(false);
      }
    });
    input.addEventListener("blur", function () {
      finish(true);
    });
    void previous;
  }

  function enterPreview() {
    if (previewOn) {
      exitPreview();
      return;
    }
    previewReturnId = selectedId;
    previewOn = true;
    laterTool = null;
    linkFromId = null;
    menuKind = null;
    renderFileMenu();
    render();
  }

  function exitPreview() {
    previewOn = false;
    var back = previewReturnId;
    previewReturnId = null;
    if (back && findNode(back)) focusSelection(back);
    render();
  }

  function setLaterTool(name) {
    if (previewOn) exitPreview();
    if (laterTool === name) {
      laterTool = null;
      linkFromId = null;
    } else {
      spaceHold = null;
      armedType = null;
      canvasTool = "cursor";
      activeDockGroup = null;
      laterTool = name;
      linkFromId = null;
    }
    syncArmed();
    renderPalette();
    syncLaterButtons();
    renderStatus();
  }

  function placeComment(event) {
    var world = worldPoint(event.clientX, event.clientY);
    var hit = event.target.closest("[data-id]");
    var node = hit ? findNode(hit.getAttribute("data-id")) : null;
    var frame = node ? frameContaining(node.id) : frameUnderWorld(world);
    if (!frame) {
      statusNote = "Замечание ставится на форму";
      renderStatus();
      return;
    }
    remember();
    var page = pageExtras(currentPage());
    var comment = {
      id: "cmt-" + nextSerial,
      x: Math.round(world.x),
      y: Math.round(world.y),
      frameId: frame.id,
      nodeId: node && node.type !== "frame" ? node.id : null,
      text: "Замечание",
      replies: [],
      resolved: false
    };
    nextSerial += 1;
    page.comments.push(comment);
    activeCommentId = comment.id;
    laterTool = null;
    render();
  }

  function placeLink(event) {
    var hit = event.target.closest("[data-id]");
    var node = hit ? findNode(hit.getAttribute("data-id")) : null;
    if (!linkFromId) {
      if (node && LINKABLE[node.type]) {
        linkFromId = node.id;
        renderStatus();
      } else {
        statusNote = "Связь начинается с кнопки или гиперссылки";
        renderStatus();
      }
      return;
    }
    if (!node || (node.type !== "frame" && node.type !== "page")) {
      statusNote = "Связь ведёт на форму или страницу этой формы";
      renderStatus();
      return;
    }
    var source = findNode(linkFromId);
    if (!source) {
      linkFromId = null;
      return;
    }
    remember();
    source.link = { targetId: node.id, targetKind: node.type };
    linkFromId = null;
    laterTool = null;
    focusSelection(source.id);
    statusNote = "Переход сохранён. В просмотре клик по кнопке откроет цель";
    render();
  }

  function followLink(node) {
    if (!node || !node.link) return false;
    var target = findNode(node.link.targetId);
    if (!target) return false;
    select(target.id);
    return true;
  }

  function renderPins(page) {
    return (page.comments || []).map(function (comment, index) {
      if (comment.resolved) return "";
      var on = comment.id === activeCommentId ? " is-on" : "";
      return '<button type="button" class="comment-pin' + on + '" data-comment="' + comment.id + '" style="left:' +
        canvasOffset(comment.x) + "px;top:" + canvasOffset(comment.y) + 'px">' + (index + 1) + "</button>";
    }).join("");
  }

  function scheduleSave() {
    if (historyMute) return;
    if (saveTimer) clearTimeout(saveTimer);
    saveTimer = setTimeout(writeFile, 200);
  }

  function writeFile() {
    try {
      localStorage.setItem(FILE_KEY, JSON.stringify(captureState()));
    } catch (error) {
      /* private mode can refuse storage */
    }
  }

  function readVersions() {
    try {
      var list = JSON.parse(localStorage.getItem(VERSION_KEY) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (error) {
      return [];
    }
  }

  function saveVersion() {
    var input = document.getElementById("version-title");
    var title = input && input.value.trim() ? input.value.trim() : "Снимок " + (readVersions().length + 1);
    var list = readVersions();
    list.unshift({ id: "ver-" + Date.now(), title: title, at: Date.now(), state: captureState() });
    try {
      localStorage.setItem(VERSION_KEY, JSON.stringify(list.slice(0, 20)));
    } catch (error) {
      statusNote = "Снимок не записался";
      renderStatus();
      return;
    }
    statusNote = "Снимок «" + title + "» сохранён";
    renderFileMenu();
    renderStatus();
  }

  function restoreVersion(id) {
    var item = null;
    readVersions().forEach(function (version) {
      if (version.id === id) item = version;
    });
    if (!item || !item.state) return;
    remember();
    restoreState(item.state);
    statusNote = "Возвращён снимок «" + item.title + "»";
    renderStatus();
  }

  function duplicateFile() {
    var copy = JSON.stringify(captureState(), null, 2);
    try {
      localStorage.setItem(COPY_KEY, copy);
    } catch (error) {
      /* the download still gives a separate file */
    }
    var link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([copy], { type: "application/json" }));
    link.download = "forma-kopiya.json";
    link.click();
    statusNote = "Отдельная копия файла скачана";
    renderStatus();
  }

  function loadSavedFile() {
    var raw = null;
    try { raw = localStorage.getItem(FILE_KEY); } catch (error) { return; }
    if (!raw) return;
    var state = null;
    try { state = JSON.parse(raw); } catch (error) { return; }
    if (!state || !state.pages || !state.pages.length) return;
    pages = state.pages;
    currentPageId = state.currentPageId || pages[0].id;
    nextSerial = state.nextSerial || nextSerial;
    nameCount = state.nameCount || nameCount;
    frameCount = state.frameCount || frameCount;
    pageCount = state.pageCount || pageCount;
    fragments = state.fragments || [];
    selectedId = state.selectedId || null;
    selectedIds = state.selectedIds && state.selectedIds.length ? state.selectedIds.slice() : [];
    if (!findNode(selectedId)) {
      var first = pages[0] && pages[0].frames && pages[0].frames[0];
      selectedId = first ? first.id : null;
      selectedIds = selectedId ? [selectedId] : [];
    }
    dropSections(pages);
    settleFormTitles(pages);
    settleCanvasChrome(pages);
    scheduleSave();
  }

  function parentLabel(node) {
    if (!node) return "";
    if (node.type === "frame") {
      var owner = pageOfFrame(node.id);
      return owner ? owner.page.title : "";
    }
    var parent = parentOfNode(node.id);
    return parent ? parent.name || parent.title || "" : "";
  }

  function exportDump() {
    var lines = ["Состав формы. Это читаемая выгрузка для конфигурации, не файл Form.xml.", ""];
    currentPage().frames.forEach(function (frame) {
      lines.push("Форма\t" + (frame.view || "Управляемая форма") + "\t" + frame.name + "\t" + (frame.title || ""));
      function walk(nodes, pad) {
        (nodes || []).forEach(function (node) {
          if (node.canvas === "context") return;
          lines.push(pad + (node.view || node.type) + "\t" + (node.name || "") + "\t" + (node.title || "") + "\t" + (node.dataPath || "") + "\t" + parentLabel(node));
          if (node.children && node.children.length) walk(node.children, pad + "  ");
        });
      }
      walk(frame.children, "  ");
    });
    var link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([lines.join("\n")], { type: "text/plain;charset=utf-8" }));
    link.download = "sostav-formy.txt";
    link.click();
    statusNote = "Выгрузка состава скачана, без Form.xml";
    renderStatus();
  }

  function syncFragmentField(master, field) {
    if (!master || master.fragmentRole !== "master" || !master.fragmentId) return;
    walkAll(function (node) {
      if (node === master || node.fragmentId !== master.fragmentId || node.fragmentRole !== "instance") return;
      if (field === "title" && !node.overrideTitle) {
        node.title = master.title;
        paintTitles(node);
      }
      if (field === "dataPath" && !node.overrideData) node.dataPath = master.dataPath;
      if (field === "visible" && !node.overrideVisible) node.visible = master.visible;
    });
  }

  function saveFragment() {
    var nodes = selectionList().filter(function (node) { return node.type !== "frame"; });
    if (!nodes.length) {
      statusNote = "Выделите элементы заготовки";
      renderStatus();
      return;
    }
    remember();
    var id = "frag-" + nextSerial;
    nextSerial += 1;
    nodes.forEach(function (node) {
      node.fragmentId = id;
      node.fragmentRole = "master";
      node.overrideTitle = false;
      node.overrideData = false;
      node.overrideVisible = false;
    });
    fragments.push({ id: id, title: nodes[0].title || "Заготовка", masterIds: nodes.map(function (node) { return node.id; }) });
    menuKind = "fragments";
    statusNote = "Заготовка сохранена. Экземпляры обновляются, пока их не отвязали";
    render();
    renderFileMenu();
  }

  function placeFragment(id) {
    var frag = null;
    fragments.forEach(function (item) { if (item.id === id) frag = item; });
    var frame = frameContaining(selectedId) || currentPage().frames[0];
    if (!frag || !frame) return;
    var masters = (frag.masterIds || []).map(findNode).filter(Boolean);
    if (!masters.length) {
      statusNote = "Заготовка пуста";
      renderStatus();
      return;
    }
    remember();
    masters.forEach(function (master, index) {
      var copy = JSON.parse(JSON.stringify(master));
      copy.id = "el-" + nextSerial;
      nextSerial += 1;
      copy.fragmentId = id;
      copy.fragmentRole = "instance";
      copy.overrideTitle = false;
      copy.overrideData = false;
      copy.overrideVisible = false;
      copy.x = (master.x || 0) + 28;
      copy.y = (master.y || 0) + 28 + index * 8;
      function renew(node) {
        (node.children || []).forEach(function (child) {
          child.id = "el-" + nextSerial;
          nextSerial += 1;
          child.fragmentRole = null;
          child.fragmentId = null;
          renew(child);
        });
      }
      renew(copy);
      frame.children.push(copy);
    });
    statusNote = "Экземпляр поставлен на форму";
    render();
  }

  function detachSelection() {
    var nodes = selectionList().filter(function (node) { return node.fragmentRole === "instance"; });
    if (!nodes.length) return;
    remember();
    nodes.forEach(function (node) {
      node.fragmentRole = null;
      node.fragmentId = null;
    });
    statusNote = "Экземпляр отвязан и больше не следует за заготовкой";
    render();
  }

  function setFrameClient(frame, mode) {
    if (!frame || frame.type !== "frame") return;
    if (frame.client === mode) return;
    if (mode === "mobile") {
      frame.desktopWidth = frame.width;
      frame.client = "mobile";
      frame.width = 280;
    } else {
      frame.client = "desktop";
      if (typeof frame.desktopWidth === "number") frame.width = frame.desktopWidth;
    }
  }

  function toggleClient() {
    var frame = frameContaining(selectedId) || currentPage().frames[0];
    if (!frame) return;
    remember();
    setFrameClient(frame, frame.client === "mobile" ? "desktop" : "mobile");
    render();
  }

  function selectSame() {
    var node = findNode(selectedId);
    if (!node || node.type === "frame") return;
    var frame = frameContaining(node.id);
    if (!frame) return;
    var ids = [];
    function walk(list) {
      list.forEach(function (child) {
        if (child.type === node.type) ids.push(child.id);
        if (child.children) walk(child.children);
      });
    }
    walk(frame.children);
    if (!ids.length) return;
    selectedIds = ids;
    selectedId = node.id;
    statusNote = "Выбраны элементы вида «" + (node.view || node.type) + "»";
    render();
  }

  function copyProperties() {
    var node = findNode(selectedId);
    if (!node || node.type === "frame") {
      statusNote = "Свойства копируются с элемента";
      renderStatus();
      return;
    }
    styleClip = {
      visible: node.visible !== false,
      enabled: node.enabled !== false,
      titlePosition: node.titlePosition || "left",
      width: typeof node.width === "number" ? node.width : null
    };
    statusNote = "Скопированы видимость, доступность, положение заголовка и ширина";
    renderStatus();
  }

  function pasteProperties() {
    if (!styleClip) {
      statusNote = "Сначала скопируйте свойства";
      renderStatus();
      return;
    }
    var nodes = selectionList().filter(function (node) { return node.type !== "frame"; });
    if (!nodes.length) return;
    remember();
    nodes.forEach(function (node) {
      node.visible = styleClip.visible;
      node.enabled = styleClip.enabled;
      node.titlePosition = styleClip.titlePosition;
      if (typeof styleClip.width === "number") node.width = styleClip.width;
    });
    statusNote = "Свойства вставлены. Вид, имя, заголовок и путь к данным не менялись";
    render();
  }

  function fieldRow(label, inner) {
    return '<div class="property-row"><dt>' + label + "</dt><dd>" + inner + "</dd></div>";
  }

  function selectBox(id, value, pairs, mixed) {
    var html = '<select id="' + id + '" class="title-input">';
    if (mixed) html += '<option value="" selected>Смешано</option>';
    pairs.forEach(function (pair) {
      html += '<option value="' + pair[0] + '"' + (!mixed && String(pair[0]) === String(value) ? " selected" : "") + ">" + escapeHtml(pair[1]) + "</option>";
    });
    return html + "</select>";
  }

  function platformPropertyRows(nodes) {
    var html = "";
    var groups = nodes.filter(function (item) {
      return item.type === "group" || item.type === "page" || item.type === "columnGroup";
    });
    if (groups.length && groups.length === nodes.length) {
      var grouping = sameField(nodes, function (item) { return groupingOf(item); });
      html += fieldRow(
        "Группировка",
        selectBox(
          "prop-grouping",
          grouping.value || "vertical",
          [["vertical", "Вертикальная"], ["horizontal", "Горизонтальная"], ["cell", "В ячейке"]],
          grouping.mixed
        )
      );
    }
    if (nodes.every(function (item) { return item.type === "group"; })) {
      var display = sameField(nodes, function (item) { return item.display || "normal"; });
      var behavior = sameField(nodes, function (item) { return item.behavior || "usual"; });
      var showTitle = sameField(nodes, function (item) { return item.showTitle === false ? "no" : "yes"; });
      var through = sameField(nodes, function (item) { return item.throughAlign || "auto"; });
      html += fieldRow(
        "Отображение",
        selectBox(
          "prop-display",
          display.value || "normal",
          [["none", "Нет"], ["weak", "Слабое выделение"], ["normal", "Обычное выделение"], ["strong", "Сильное выделение"]],
          display.mixed
        )
      );
      html += fieldRow(
        "Поведение",
        selectBox(
          "prop-behavior",
          behavior.value || "usual",
          [["usual", "Обычное"], ["collapsible", "Свертываемая"], ["popup", "Всплывающая"]],
          behavior.mixed
        )
      );
      html += fieldRow("Отображать заголовок", selectBox("prop-show-title", showTitle.value || "yes", [["yes", "Да"], ["no", "Нет"]], showTitle.mixed));
      html += fieldRow(
        "Сквозное выравнивание",
        selectBox("prop-through", through.value || "auto", [["auto", "Авто"], ["use", "Использовать"], ["dont", "Не использовать"]], through.mixed)
      );
    }
    var flowHosts = nodes.filter(function (item) {
      return FLOW_TYPES[item.type];
    });
    if (flowHosts.length && flowHosts.length === nodes.length) {
      var gap = sameField(nodes, function (item) { return typeof item.childGap === "number" ? item.childGap : 8; });
      var hAlign = sameField(nodes, function (item) { return item.hAlign || "left"; });
      var vAlign = sameField(nodes, function (item) { return item.vAlign || "top"; });
      html += fieldRow(
        '<label for="prop-gap">Интервал</label>',
        '<input id="prop-gap" class="title-input" type="number" min="0" max="64" step="1" value="' +
          (gap.mixed ? "" : gap.value) +
          '" placeholder="' +
          (gap.mixed ? "Смешано" : "") +
          '">'
      );
      html += fieldRow("Горизонтальное положение", selectBox("prop-halign", hAlign.value || "left", [["left", "Лево"], ["center", "Центр"], ["right", "Право"]], hAlign.mixed));
      html += fieldRow("Вертикальное положение", selectBox("prop-valign", vAlign.value || "top", [["top", "Верх"], ["center", "Центр"], ["bottom", "Низ"]], vAlign.mixed));
    }
    var stretchable = nodes.filter(function (item) { return item.type !== "frame"; });
    if (stretchable.length && stretchable.length === nodes.length) {
      var stretchH = sameField(nodes, function (item) { return item.stretchH || "auto"; });
      var stretchV = sameField(nodes, function (item) { return item.stretchV || "auto"; });
      html += fieldRow("Растягивать по горизонтали", selectBox("prop-stretch-h", stretchH.value || "auto", [["auto", "Авто"], ["yes", "Да"], ["no", "Нет"]], stretchH.mixed));
      html += fieldRow("Растягивать по вертикали", selectBox("prop-stretch-v", stretchV.value || "auto", [["auto", "Авто"], ["yes", "Да"], ["no", "Нет"]], stretchV.mixed));
    }
    if (nodes.every(function (item) { return item.type === "checkbox"; })) {
      var check = sameField(nodes, function (item) { return item.checkKind || "auto"; });
      html += fieldRow(
        "Вид флажка",
        selectBox("prop-check-kind", check.value || "auto", [["auto", "Авто"], ["check", "Флажок"], ["switch", "Выключатель"], ["tumbler", "Тумблер"]], check.mixed)
      );
    }
    if (nodes.every(function (item) { return item.type === "radio"; })) {
      var radio = sameField(nodes, function (item) { return item.radioKind || "auto"; });
      html += fieldRow(
        "Вид переключателя",
        selectBox("prop-radio-kind", radio.value || "auto", [["auto", "Авто"], ["radio", "Переключатель"], ["tumbler", "Тумблер"]], radio.mixed)
      );
    }
    if (nodes.every(function (item) { return item.type === "input"; })) {
      var multi = sameField(nodes, function (item) { return item.multiline ? "yes" : "no"; });
      html += fieldRow("Многострочный режим", selectBox("prop-multiline", multi.value || "no", [["no", "Нет"], ["yes", "Да"]], multi.mixed));
    }
    if (nodes.every(function (item) { return item.type === "table"; })) {
      var table = sameField(nodes, function (item) { return item.tableDisplay || "list"; });
      html += fieldRow(
        "Отображение",
        selectBox("prop-table-display", table.value || "list", [["list", "Список"], ["tree", "Дерево"], ["hierarchical", "Иерархический список"]], table.mixed)
      );
    }
    if (nodes.every(function (item) { return item.type === "pages"; })) {
      var pagesSide = sameField(nodes, function (item) { return item.pagesDisplay || "top"; });
      html += fieldRow(
        "Отображение страниц",
        selectBox(
          "prop-pages-display",
          pagesSide.value || "top",
          [["top", "Закладки сверху"], ["bottom", "Закладки снизу"], ["left", "Закладки слева"], ["right", "Закладки справа"], ["none", "Нет"]],
          pagesSide.mixed
        )
      );
    }
    if (nodes.every(function (item) { return item.type === "frame"; })) {
      var clip = sameField(nodes, function (item) { return item.clip ? "yes" : "no"; });
      html += fieldRow("Обрезка", selectBox("prop-clip", clip.value || "no", [["no", "Нет"], ["yes", "Да"]], clip.mixed));
    }
    return html;
  }

  function bindPlatformProperties(nodes) {
    bindSelect("prop-grouping", function (value) {
      nodes.forEach(function (node) { node.grouping = value; });
    });
    bindSelect("prop-display", function (value) {
      nodes.forEach(function (node) { node.display = value; });
    });
    bindSelect("prop-behavior", function (value) {
      nodes.forEach(function (node) { node.behavior = value; });
    });
    bindSelect("prop-show-title", function (value) {
      nodes.forEach(function (node) { node.showTitle = value === "yes"; });
    });
    bindSelect("prop-through", function (value) {
      nodes.forEach(function (node) { node.throughAlign = value; });
    });
    bindSelect("prop-halign", function (value) {
      nodes.forEach(function (node) { node.hAlign = value; });
    });
    bindSelect("prop-valign", function (value) {
      nodes.forEach(function (node) { node.vAlign = value; });
    });
    bindSelect("prop-stretch-h", function (value) {
      nodes.forEach(function (node) { node.stretchH = value; });
    });
    bindSelect("prop-stretch-v", function (value) {
      nodes.forEach(function (node) { node.stretchV = value; });
    });
    bindSelect("prop-check-kind", function (value) {
      nodes.forEach(function (node) { node.checkKind = value; });
    });
    bindSelect("prop-radio-kind", function (value) {
      nodes.forEach(function (node) { node.radioKind = value; });
    });
    bindSelect("prop-multiline", function (value) {
      nodes.forEach(function (node) { node.multiline = value === "yes"; });
    });
    bindSelect("prop-table-display", function (value) {
      nodes.forEach(function (node) { node.tableDisplay = value; });
    });
    bindSelect("prop-pages-display", function (value) {
      nodes.forEach(function (node) { node.pagesDisplay = value; });
    });
    bindSelect("prop-clip", function (value) {
      nodes.forEach(function (node) { node.clip = value === "yes"; });
    });
    bindText("prop-gap", function (value) {
      var gap = parseInt(value, 10);
      if (!isFinite(gap) || gap < 0) return;
      nodes.forEach(function (node) { node.childGap = gap; });
    });
  }

  function laterPropertyRows(nodes) {
    var node = nodes[nodes.length - 1];
    var html = "";
    var visible = sameField(nodes, function (item) { return item.visible === false ? "no" : "yes"; });
    var enabled = sameField(nodes, function (item) { return item.enabled === false ? "no" : "yes"; });
    var position = sameField(nodes, function (item) { return item.titlePosition || "left"; });
    html += fieldRow("Видимость", selectBox("prop-visible", visible.value || "yes", [["yes", "Да"], ["no", "Нет"]], visible.mixed));
    html += fieldRow("Доступность", selectBox("prop-enabled", enabled.value || "yes", [["yes", "Да"], ["no", "Нет"]], enabled.mixed));
    var elements = nodes.filter(function (item) { return item.type !== "frame"; });
    if (elements.length === nodes.length) {
      html += fieldRow("Положение заголовка", selectBox("prop-title-pos", position.value || "left", [["left", "Лево"], ["top", "Верх"], ["none", "Нет"]], position.mixed));
      var data = sameField(nodes, function (item) { return item.dataPath || ""; });
      html += fieldRow('<label for="prop-data">Путь к данным</label>', '<input id="prop-data" class="title-input" value="' + escapeHtml(data.mixed ? "" : data.value) + '" placeholder="' + (data.mixed ? "Смешано" : "") + '">');
      var condition = sameField(nodes, function (item) { return item.condition || ""; });
      html += fieldRow('<label for="prop-condition">Условие</label>', '<input id="prop-condition" class="title-input" value="' + escapeHtml(condition.mixed ? "" : condition.value) + '" placeholder="текст условия">');
      var only = sameField(nodes, function (item) { return item.clientOnly || "both"; });
      html += fieldRow("Клиент элемента", selectBox("prop-client-only", only.value || "both", [["both", "Оба"], ["desktop", "Настольный"], ["mobile", "Мобильный"]], only.mixed));
    }
    if (nodes.every(function (item) { return LINKABLE[item.type]; })) {
      var command = sameField(nodes, function (item) { return item.command || ""; });
      html += fieldRow('<label for="prop-command">Команда</label>', '<input id="prop-command" class="title-input" value="' + escapeHtml(command.mixed ? "" : command.value) + '" placeholder="имя команды">');
      if (nodes.length === 1 && node.link) {
        var target = findNode(node.link.targetId);
        html += fieldRow("Переход", escapeHtml(target ? (target.title || target.name) : "цель не найдена"));
      }
    }
    if (nodes.every(function (item) { return item.type === "decorationLabel" || item.type === "decorationPicture"; })) {
      html += fieldRow('<label for="prop-font">Шрифт</label>', '<input id="prop-font" class="title-input" value="' + escapeHtml(node.font || "") + '">');
      html += fieldRow('<label for="prop-color">Цвет</label>', '<input id="prop-color" class="title-input" value="' + escapeHtml(node.color || "") + '" placeholder="#1f4b99 или синий">');
    }
    if (nodes.length === 1 && node.type === "frame") {
      html += fieldRow("Клиент", selectBox("prop-frame-client", node.client === "mobile" ? "mobile" : "desktop", [["desktop", "Настольный"], ["mobile", "Мобильный"]], false));
    }
    return html;
  }

  function commentById(id) {
    var comments = pageExtras(currentPage()).comments;
    for (var i = 0; i < comments.length; i += 1) if (comments[i].id === id) return comments[i];
    return null;
  }

  function laterPropertyExtra(nodes) {
    var node = nodes[nodes.length - 1];
    var html = "";
    var comments = pageExtras(currentPage()).comments;
    if (comments.length) {
      html += '<section class="inspector-block"><h3 class="properties-kind">Замечания</h3>';
      comments.forEach(function (comment, index) {
        html += '<button type="button" class="toolbar-button" data-open-comment="' + comment.id + '">' + (index + 1) + ". " + escapeHtml(comment.text || "Замечание") + (comment.resolved ? " · решено" : "") + "</button>";
      });
      var current = commentById(activeCommentId);
      if (current) {
        html += fieldRow('<label for="comment-text">Текст</label>', '<input id="comment-text" class="title-input" value="' + escapeHtml(current.text || "") + '">');
        (current.replies || []).forEach(function (reply) {
          html += '<p class="menu-note">' + escapeHtml(reply) + "</p>";
        });
        html += '<input id="comment-reply" class="title-input" placeholder="Ответ">';
        html += '<button type="button" class="toolbar-button" id="comment-add-reply">Ответить</button>';
        html += '<button type="button" class="toolbar-button" id="comment-resolve">' + (current.resolved ? "Снова открыть" : "Решено") + "</button>";
      }
      html += "</section>";
    }
    if (node && node.fragmentRole) {
      html += '<section class="inspector-block"><p class="menu-note">' +
        (node.fragmentRole === "master"
          ? "Заготовка. Заголовок, путь к данным и видимость обновляют экземпляры, пока их не отвязали."
          : "Экземпляр заготовки. Свой заголовок, путь и видимость можно переопределить.") +
        "</p>" +
        (node.fragmentRole === "instance" ? '<button type="button" class="toolbar-button" id="detach-fragment">Отвязать</button>' : "") +
        "</section>";
    }
    return html;
  }

  function bindSelect(id, apply) {
    var el = document.getElementById(id);
    if (!el) return;
    el.addEventListener("change", function () {
      if (!el.value) return;
      remember();
      apply(el.value);
      render();
    });
  }

  function bindText(id, apply) {
    var el = document.getElementById(id);
    if (!el) return;
    var noted = false;
    el.addEventListener("input", function () {
      if (!noted) {
        remember();
        noted = true;
      }
      apply(el.value);
    });
    el.addEventListener("change", function () { render(); });
  }

  function bindLaterProperties(nodes) {
    bindSelect("prop-visible", function (value) {
      nodes.forEach(function (node) {
        node.visible = value === "yes";
        if (node.fragmentRole === "instance") node.overrideVisible = true;
        if (node.fragmentRole === "master") syncFragmentField(node, "visible");
      });
    });
    bindSelect("prop-enabled", function (value) {
      nodes.forEach(function (node) { node.enabled = value === "yes"; });
    });
    bindSelect("prop-title-pos", function (value) {
      nodes.forEach(function (node) { if (node.type !== "frame") node.titlePosition = value; });
    });
    bindSelect("prop-client-only", function (value) {
      nodes.forEach(function (node) { if (node.type !== "frame") node.clientOnly = value; });
    });
    bindSelect("prop-frame-client", function (value) {
      setFrameClient(nodes[nodes.length - 1], value);
    });
    bindText("prop-data", function (value) {
      nodes.forEach(function (node) {
        if (node.type === "frame") return;
        node.dataPath = value;
        if (node.fragmentRole === "instance") node.overrideData = true;
        if (node.fragmentRole === "master") syncFragmentField(node, "dataPath");
      });
    });
    bindText("prop-condition", function (value) {
      nodes.forEach(function (node) { if (node.type !== "frame") node.condition = value; });
    });
    bindText("prop-command", function (value) {
      nodes.forEach(function (node) { if (LINKABLE[node.type]) node.command = value; });
    });
    bindText("prop-font", function (value) {
      nodes.forEach(function (node) { node.font = String(value).replace(/['";<>]/g, ""); });
    });
    bindText("prop-color", function (value) {
      nodes.forEach(function (node) { node.color = value; });
    });
    var commentText = document.getElementById("comment-text");
    if (commentText) {
      var commentNoted = false;
      commentText.addEventListener("input", function () {
        var comment = commentById(activeCommentId);
        if (!comment) return;
        if (!commentNoted) {
          remember();
          commentNoted = true;
        }
        comment.text = commentText.value;
      });
    }
    var reply = document.getElementById("comment-add-reply");
    if (reply) {
      reply.addEventListener("click", function () {
        var comment = commentById(activeCommentId);
        var input = document.getElementById("comment-reply");
        if (!comment || !input || !input.value.trim()) return;
        remember();
        comment.replies.push(input.value.trim());
        render();
      });
    }
    var resolve = document.getElementById("comment-resolve");
    if (resolve) {
      resolve.addEventListener("click", function () {
        var comment = commentById(activeCommentId);
        if (!comment) return;
        remember();
        comment.resolved = !comment.resolved;
        render();
      });
    }
    propertiesMount.querySelectorAll("[data-open-comment]").forEach(function (button) {
      button.addEventListener("click", function () {
        activeCommentId = button.getAttribute("data-open-comment");
        renderProperties();
      });
    });
    var exportButton = document.getElementById("export-config");
    if (exportButton) exportButton.addEventListener("click", exportDump);
    var detach = document.getElementById("detach-fragment");
    if (detach) detach.addEventListener("click", detachSelection);
    function bindClick(id, handler) {
      var button = document.getElementById(id);
      if (button) button.addEventListener("click", handler);
    }
    bindClick("suggest-groups", suggestGroups);
    bindClick("toggle-preview", enterPreview);
    bindClick("tool-comment", function () { setLaterTool("comment"); });
    bindClick("tool-link", function () { setLaterTool("link"); });
    bindClick("save-version", function () {
      menuKind = menuKind === "versions" ? null : "versions";
      renderFileMenu();
    });
    bindClick("toggle-inspector", function () {
      inspectorOn = !inspectorOn;
      renderProperties();
      syncLaterButtons();
    });
    bindClick("save-fragment", function () {
      menuKind = menuKind === "fragments" ? null : "fragments";
      renderFileMenu();
    });
    bindClick("select-same", selectSame);
    bindClick("copy-props", copyProperties);
    bindClick("paste-props", pasteProperties);
  }

  function renderFileMenu() {
    var menu = document.getElementById("file-menu");
    if (!menu) return;
    if (!menuKind) {
      menu.hidden = true;
      menu.innerHTML = "";
      return;
    }
    menu.hidden = false;
    if (menuKind === "versions") {
      var versions = readVersions();
      menu.innerHTML = '<h3>Снимки файла</h3><p class="menu-note">Автосохранение держит текущую форму. Снимок можно вернуть. Копия — отдельный файл.</p>' +
        '<div class="file-row"><input id="version-title" class="title-input" placeholder="до таблицы"><button type="button" class="toolbar-button" data-file="save-version">Сохранить</button></div>' +
        versions.map(function (version) {
          return '<button type="button" class="toolbar-button" data-file="restore" data-id="' + version.id + '">' + escapeHtml(version.title) + "</button>";
        }).join("") +
        '<button type="button" class="toolbar-button" data-file="duplicate">Копия файла</button>';
      return;
    }
    menu.innerHTML = '<h3>Заготовки</h3><p class="menu-note">Палитра остаётся каталогом видов. Заготовка повторяется на формах.</p>' +
      '<button type="button" class="toolbar-button" data-file="save-fragment">Сохранить выделение</button>' +
      fragments.map(function (frag) {
        return '<button type="button" class="toolbar-button" data-file="place-fragment" data-id="' + frag.id + '">' + escapeHtml(frag.title || "Заготовка") + "</button>";
      }).join("");
  }

  function syncLaterButtons() {
    function press(id, on) {
      var button = document.getElementById(id);
      if (button) button.setAttribute("aria-pressed", on ? "true" : "false");
    }
    press("toggle-rulers", showRulers);
    press("toggle-layout", showLayout);
    press("toggle-inspector", inspectorOn);
    press("tool-comment", laterTool === "comment");
    press("tool-link", laterTool === "link");
    var preview = document.getElementById("toggle-preview");
    if (preview) {
      preview.textContent = previewOn ? "Править" : "Просмотр";
      preview.setAttribute("aria-pressed", previewOn ? "true" : "false");
    }
    var client = document.getElementById("toggle-client");
    if (client) {
      var frame = frameContaining(selectedId) || currentPage().frames[0] || null;
      client.textContent = frame && frame.client === "mobile" ? "Мобильный" : "Настольный";
    }
    var presence = document.getElementById("presence");
    if (presence) {
      var extra = Object.keys(peerCursors).length;
      presence.textContent = extra ? "В файле: вы и ещё " + extra : "В файле: вы";
    }
    document.body.classList.toggle("is-preview", previewOn);
    renderGuidePanel();
  }

  document.getElementById("file-menu").addEventListener("click", function (event) {
    var action = event.target.closest("[data-file]");
    if (!action) return;
    var kind = action.getAttribute("data-file");
    if (kind === "save-version") saveVersion();
    if (kind === "restore") restoreVersion(action.getAttribute("data-id"));
    if (kind === "duplicate") duplicateFile();
    if (kind === "save-fragment") saveFragment();
    if (kind === "place-fragment") placeFragment(action.getAttribute("data-id"));
  });

  document.addEventListener("click", function (event) {
    if (!menuKind) return;
    if (event.target.closest("#file-menu") || event.target.closest("[data-keep-menu]")) return;
    menuKind = null;
    renderFileMenu();
  });

  document.getElementById("toggle-rulers").addEventListener("click", toggleRulers);
  document.getElementById("toggle-layout").addEventListener("click", toggleLayout);

  (function bindCanvasFloats() {
    var stack = document.getElementById("canvas-floats");
    var guidesFold = document.getElementById("guides-settings-toggle");
    var gridFold = document.getElementById("grid-settings-toggle");
    var color = document.getElementById("guide-color");
    var thickness = document.getElementById("guide-thickness");
    var clear = document.getElementById("guide-clear");
    var grid = document.getElementById("grid-settings");
    var guideNoted = false;
    var overlayNoted = false;
    if (stack) {
      stack.addEventListener("pointerdown", function (event) {
        event.stopPropagation();
      });
      stack.addEventListener("click", function (event) {
        event.stopPropagation();
      });
    }
    if (guidesFold) {
      guidesFold.addEventListener("click", function () {
        guidesCollapsed = !guidesCollapsed;
        renderGuidePanel();
      });
    }
    if (gridFold) {
      gridFold.addEventListener("click", function () {
        gridCollapsed = !gridCollapsed;
        renderGuidePanel();
      });
    }
    function editGuide(apply) {
      var frame = currentSettingsFrame();
      if (!frame) return;
      if (!guideNoted) {
        remember();
        guideNoted = true;
      }
      ensureCanvasChrome(frame);
      apply(frame);
      applyGuideStyle(frame);
    }
    if (color) {
      color.addEventListener("input", function () {
        if (!/^#[0-9a-fA-F]{6}$/.test(color.value)) return;
        editGuide(function (frame) { frame.guideStyle.color = color.value.toLowerCase(); });
      });
      color.addEventListener("change", function () { guideNoted = false; });
    }
    if (thickness) {
      thickness.addEventListener("input", function () {
        var next = parseInt(thickness.value, 10);
        if (!(next >= 1 && next <= 12)) return;
        editGuide(function (frame) { frame.guideStyle.thickness = next; });
      });
      thickness.addEventListener("change", function () {
        guideNoted = false;
        var frame = currentSettingsFrame();
        if (!frame) return;
        var next = parseInt(thickness.value, 10);
        if (!(next >= 1 && next <= 12)) {
          ensureCanvasChrome(frame);
          thickness.value = String(frame.guideStyle.thickness);
        }
      });
    }
    if (clear) {
      clear.addEventListener("click", function () {
        var frame = currentSettingsFrame();
        if (!frame) return;
        if (!frame.guides || !frame.guides.length) {
          statusNote = "На форме нет направляющих";
          renderStatus();
          return;
        }
        remember();
        frame.guides = [];
        if (selectedGuide && selectedGuide.frameId === frame.id) selectedGuide = null;
        statusNote = "Направляющие сняты с формы";
        render();
      });
    }
    function applyOverlayField(field) {
      var card = field.closest("[data-overlay]");
      var frame = currentSettingsFrame();
      if (!card || !frame) return;
      var overlay = findOverlay(frame, card.getAttribute("data-overlay"));
      if (!overlay) return;
      var kind = field.getAttribute("data-overlay-field");
      if (kind === "count") {
        var next = parseInt(field.value, 10);
        if (!(next >= 1 && next <= 12)) return;
        overlay.count = next;
      } else if (kind === "size") {
        var cell = parseInt(field.value, 10);
        if (!(cell >= 1 && cell <= 400)) return;
        overlay.size = cell;
      } else if (kind === "color") {
        if (/^#[0-9a-fA-F]{6}$/.test(field.value)) overlay.color = field.value.toLowerCase();
      } else if (kind === "transparency") {
        var amount = parseInt(field.value, 10);
        if (!(amount >= 0 && amount <= 100)) return;
        overlay.transparency = amount;
        var label = card.querySelector(".float-opacity-value");
        if (label) label.textContent = amount + "%";
      } else if (kind === "direction") {
        overlay.direction = field.value === "rows" || field.value === "grid" ? field.value : "columns";
        if (overlay.direction === "rows" && (overlay.align === "left" || overlay.align === "right")) overlay.align = "top";
        if (overlay.direction === "columns" && (overlay.align === "top" || overlay.align === "bottom")) overlay.align = "left";
      } else if (kind === "align") overlay.align = field.value;
      normalizeOverlay(overlay);
      repaintFrameChrome(frame);
    }
    if (grid) {
      grid.addEventListener("input", function (event) {
        var field = event.target.closest("[data-overlay-field]");
        if (!field) return;
        var frame = currentSettingsFrame();
        if (!frame) return;
        if (!overlayNoted) {
          remember();
          overlayNoted = true;
        }
        applyOverlayField(field);
      });
      grid.addEventListener("change", function (event) {
        var field = event.target.closest("[data-overlay-field]");
        if (!field) return;
        if (!overlayNoted) remember();
        overlayNoted = false;
        applyOverlayField(field);
        if (field.getAttribute("data-overlay-field") === "direction") {
          gridBodyKey = "";
          render();
        }
      });
      grid.addEventListener("click", function (event) {
        var remove = event.target.closest("[data-overlay-delete]");
        var frame = currentSettingsFrame();
        if (!frame) return;
        if (remove) {
          var id = remove.getAttribute("data-overlay-delete");
          if (!findOverlay(frame, id)) return;
          remember();
          frame.gridOverlays = frame.gridOverlays.filter(function (overlay) { return overlay.id !== id; });
          gridBodyKey = "";
          render();
          return;
        }
        if (!event.target.closest("#overlay-add")) return;
        remember();
        ensureCanvasChrome(frame);
        var serial = nextSerial;
        nextSerial += 1;
        frame.gridOverlays.push(normalizeOverlay({
          id: "ov-" + serial,
          direction: "columns",
          count: 3,
          color: "#2e7d32",
          transparency: 55,
          align: "left"
        }));
        gridBodyKey = "";
        render();
      });
    }
  })();

  var tabId = "tab-" + Math.random().toString(36).slice(2, 8);
  var presenceChannel = null;
  try {
    presenceChannel = new BroadcastChannel("fesco-form-presence");
    presenceChannel.onmessage = function (event) {
      var data = event.data || {};
      if (!data.id || data.id === tabId) return;
      peerCursors[data.id] = data;
      var el = document.getElementById("peer-cursor");
      if (!el) return;
      var view = viewport.getBoundingClientRect();
      var host = stage.getBoundingClientRect();
      el.hidden = false;
      el.style.left = ((data.x - CANVAS_MIN) * zoom + host.left - view.left) + "px";
      el.style.top = ((data.y - CANVAS_MIN) * zoom + host.top - view.top) + "px";
      syncLaterButtons();
    };
  } catch (error) {
    presenceChannel = null;
  }
  viewport.addEventListener("pointermove", function (event) {
    if (!presenceChannel) return;
    var now = Date.now();
    if (now - peerStamp < 80) return;
    peerStamp = now;
    var world = worldPoint(event.clientX, event.clientY);
    presenceChannel.postMessage({ id: tabId, x: world.x, y: world.y });
  });

  var THEME_KEY = "fesco-prototype-theme";

  function themeName(value) {
    if (value === "dark") return "dark";
    return "light";
  }

  function applyTheme(value) {
    var name = themeName(value);
    if (name === "light") document.documentElement.removeAttribute("data-theme");
    else document.documentElement.setAttribute("data-theme", name);
    var options = document.querySelectorAll("#theme-list .theme-list-item");
    for (var i = 0; i < options.length; i += 1) {
      var on = options[i].getAttribute("data-theme-value") === name;
      options[i].setAttribute("aria-checked", on ? "true" : "false");
    }
    try {
      localStorage.setItem(THEME_KEY, name);
    } catch (error) {
      /* private mode can refuse storage */
    }
  }

  (function initThemeSwitch() {
    var sun = document.getElementById("theme-sun");
    var list = document.getElementById("theme-list");
    var saved = "light";
    try {
      saved = localStorage.getItem(THEME_KEY) || "light";
    } catch (error) {
      saved = "light";
    }
    applyTheme(saved);
    if (!sun || !list) return;

    function closeThemeList() {
      list.hidden = true;
      sun.setAttribute("aria-expanded", "false");
    }

    sun.addEventListener("click", function (event) {
      event.stopPropagation();
      var open = list.hidden;
      list.hidden = !open;
      sun.setAttribute("aria-expanded", open ? "true" : "false");
    });

    list.addEventListener("click", function (event) {
      var item = event.target.closest(".theme-list-item");
      if (!item) return;
      event.stopPropagation();
      applyTheme(item.getAttribute("data-theme-value"));
      closeThemeList();
    });

    document.addEventListener("click", function () {
      if (!list.hidden) closeThemeList();
    });

    document.addEventListener("keydown", function (event) {
      if (event.key !== "Escape" || list.hidden) return;
      closeThemeList();
      sun.focus();
    });
  })();

  loadSavedFile();

  (function bindLeftResize() {
    var handle = document.getElementById("sidebar-left-resize");
    var sidebar = document.getElementById("sidebar-left");
    if (!handle || !sidebar) return;
    var drag = null;
    var minWidth = 200;

    function maxWidth() {
      var room = window.innerWidth - 300 - 360;
      if (room < minWidth) return minWidth;
      if (room > 720) return 720;
      return room;
    }

    function clampWidth(px) {
      var max = maxWidth();
      if (px < minWidth) return minWidth;
      if (px > max) return max;
      return Math.round(px);
    }

    function applyWidth(px) {
      var next = clampWidth(px);
      document.documentElement.style.setProperty("--left", next + "px");
      handle.setAttribute("aria-valuenow", String(next));
      handle.setAttribute("aria-valuemax", String(maxWidth()));
    }

    function endDrag(event) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      drag = null;
      handle.classList.remove("is-dragging");
      document.body.classList.remove("is-resizing-left");
    }

    handle.addEventListener("pointerdown", function (event) {
      if (event.button !== 0) return;
      event.preventDefault();
      drag = { pointerId: event.pointerId };
      handle.setPointerCapture(event.pointerId);
      handle.classList.add("is-dragging");
      document.body.classList.add("is-resizing-left");
    });

    handle.addEventListener("pointermove", function (event) {
      if (!drag || event.pointerId !== drag.pointerId) return;
      applyWidth(event.clientX - sidebar.getBoundingClientRect().left);
    });

    handle.addEventListener("pointerup", endDrag);
    handle.addEventListener("pointercancel", endDrag);

    handle.addEventListener("keydown", function (event) {
      if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
      event.preventDefault();
      event.stopPropagation();
      var current = sidebar.getBoundingClientRect().width;
      applyWidth(current + (event.key === "ArrowRight" ? 16 : -16));
    });
  })();

  renderPalette();
  render();
})();
