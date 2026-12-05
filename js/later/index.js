import { frameUnderWorld, renderGuidePanel } from "../chrome/rulers-guides.js";
import { dom } from "../dom.js";
import { suggestGroups } from "../interact/group-align.js";
import { captureState, remember, restoreState } from "../model/history.js";
import { COPY_KEY, VERSION_KEY, pageExtras } from "../model/persist.js";
import { currentPage, findNode, focusSelection, frameContaining, select, selectionList, walkAll } from "../model/tree.js";
import { render, renderStatus, syncArmed } from "../render/chrome.js";
import { paintTitles } from "../render/html.js";
import { renderPalette } from "../render/palette.js";
import { bindIconSet, bindIconToggle, bindSelect, bindText, fieldRow, ICON, iconSet, iconToggle, renderProperties, sameField, selectBox } from "../render/properties.js";
import { state } from "../state.js";
import { CANVAS_MIN, canvasOffset, canHugContent, escapeHtml, hugsContent, paintTitleGap, parentLabel, setHugContent, titleControlVisible, titleGapOf, titlePositionOf, usesTitleControl, worldPoint } from "../util.js";

export var LINKABLE = { button: true, commandButton: true, hyperlink: true, commandHyperlink: true };

export function enterPreview() {
    if (state.previewOn) {
      exitPreview();
      return;
    }
    state.previewReturnId = state.selectedId;
    state.previewOn = true;
    state.laterTool = null;
    state.linkFromId = null;
    state.menuKind = null;
    renderFileMenu();
    render();
  }

export function exitPreview() {
    state.previewOn = false;
    var back = state.previewReturnId;
    state.previewReturnId = null;
    if (back && findNode(back)) focusSelection(back);
    render();
  }

export function setLaterTool(name) {
    if (state.previewOn) exitPreview();
    if (state.laterTool === name) {
      state.laterTool = null;
      state.linkFromId = null;
    } else {
      state.spaceHold = null;
      state.armedType = null;
      state.canvasTool = "cursor";
      state.activeDockGroup = null;
      state.laterTool = name;
      state.linkFromId = null;
    }
    syncArmed();
    renderPalette();
    syncLaterButtons();
    renderStatus();
  }

export function placeComment(event) {
    var world = worldPoint(event.clientX, event.clientY);
    var hit = event.target.closest("[data-id]");
    var node = hit ? findNode(hit.getAttribute("data-id")) : null;
    var frame = node ? frameContaining(node.id) : frameUnderWorld(world);
    if (!frame) {
      state.statusNote = "Замечание ставится на форму";
      renderStatus();
      return;
    }
    remember();
    var page = pageExtras(currentPage());
    var comment = {
      id: "cmt-" + state.nextSerial,
      x: Math.round(world.x),
      y: Math.round(world.y),
      frameId: frame.id,
      nodeId: node && node.type !== "frame" ? node.id : null,
      text: "Замечание",
      replies: [],
      resolved: false
    };
    state.nextSerial += 1;
    page.comments.push(comment);
    state.activeCommentId = comment.id;
    state.laterTool = null;
    render();
  }

export function placeLink(event) {
    var hit = event.target.closest("[data-id]");
    var node = hit ? findNode(hit.getAttribute("data-id")) : null;
    if (!state.linkFromId) {
      if (node && LINKABLE[node.type]) {
        state.linkFromId = node.id;
        renderStatus();
      } else {
        state.statusNote = "Связь начинается с кнопки или гиперссылки";
        renderStatus();
      }
      return;
    }
    if (!node || (node.type !== "frame" && node.type !== "page")) {
      state.statusNote = "Связь ведёт на форму или страницу этой формы";
      renderStatus();
      return;
    }
    var source = findNode(state.linkFromId);
    if (!source) {
      state.linkFromId = null;
      return;
    }
    remember();
    source.link = { targetId: node.id, targetKind: node.type };
    state.linkFromId = null;
    state.laterTool = null;
    focusSelection(source.id);
    state.statusNote = "Переход сохранён. В просмотре клик по кнопке откроет цель";
    render();
  }

export function followLink(node) {
    if (!node || !node.link) return false;
    var target = findNode(node.link.targetId);
    if (!target) return false;
    select(target.id);
    return true;
  }

export function renderPins(page) {
    return (page.comments || []).map(function (comment, index) {
      if (comment.resolved) return "";
      var on = comment.id === state.activeCommentId ? " is-on" : "";
      return '<button type="button" class="comment-pin' + on + '" data-comment="' + comment.id + '" style="left:' +
        canvasOffset(comment.x) + "px;top:" + canvasOffset(comment.y) + 'px">' + (index + 1) + "</button>";
    }).join("");
  }

export function readVersions() {
    try {
      var list = JSON.parse(localStorage.getItem(VERSION_KEY) || "[]");
      return Array.isArray(list) ? list : [];
    } catch (error) {
      return [];
    }
  }

export function saveVersion() {
    var input = document.getElementById("version-title");
    var title = input && input.value.trim() ? input.value.trim() : "Снимок " + (readVersions().length + 1);
    var list = readVersions();
    list.unshift({ id: "ver-" + Date.now(), title: title, at: Date.now(), state: captureState() });
    try {
      localStorage.setItem(VERSION_KEY, JSON.stringify(list.slice(0, 20)));
    } catch (error) {
      state.statusNote = "Снимок не записался";
      renderStatus();
      return;
    }
    state.statusNote = "Снимок «" + title + "» сохранён";
    renderFileMenu();
    renderStatus();
  }

export function restoreVersion(id) {
    var item = null;
    readVersions().forEach(function (version) {
      if (version.id === id) item = version;
    });
    if (!item || !item.state) return;
    remember();
    restoreState(item.state);
    state.statusNote = "Возвращён снимок «" + item.title + "»";
    renderStatus();
  }

export function duplicateFile() {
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
    state.statusNote = "Отдельная копия файла скачана";
    renderStatus();
  }

export function exportDump() {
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
    state.statusNote = "Выгрузка состава скачана, без Form.xml";
    renderStatus();
  }

export function syncFragmentField(master, field) {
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

export function saveFragment() {
    var nodes = selectionList().filter(function (node) { return node.type !== "frame"; });
    if (!nodes.length) {
      state.statusNote = "Выделите элементы заготовки";
      renderStatus();
      return;
    }
    remember();
    var id = "frag-" + state.nextSerial;
    state.nextSerial += 1;
    nodes.forEach(function (node) {
      node.fragmentId = id;
      node.fragmentRole = "master";
      node.overrideTitle = false;
      node.overrideData = false;
      node.overrideVisible = false;
    });
    state.fragments.push({ id: id, title: nodes[0].title || "Заготовка", masterIds: nodes.map(function (node) { return node.id; }) });
    state.menuKind = "fragments";
    state.statusNote = "Заготовка сохранена. Экземпляры обновляются, пока их не отвязали";
    render();
    renderFileMenu();
  }

export function placeFragment(id) {
    var frag = null;
    state.fragments.forEach(function (item) { if (item.id === id) frag = item; });
    var frame = frameContaining(state.selectedId) || currentPage().frames[0];
    if (!frag || !frame) return;
    var masters = (frag.masterIds || []).map(findNode).filter(Boolean);
    if (!masters.length) {
      state.statusNote = "Заготовка пуста";
      renderStatus();
      return;
    }
    remember();
    masters.forEach(function (master, index) {
      var copy = JSON.parse(JSON.stringify(master));
      copy.id = "el-" + state.nextSerial;
      state.nextSerial += 1;
      copy.fragmentId = id;
      copy.fragmentRole = "instance";
      copy.overrideTitle = false;
      copy.overrideData = false;
      copy.overrideVisible = false;
      copy.x = (master.x || 0) + 28;
      copy.y = (master.y || 0) + 28 + index * 8;
      function renew(node) {
        (node.children || []).forEach(function (child) {
          child.id = "el-" + state.nextSerial;
          state.nextSerial += 1;
          child.fragmentRole = null;
          child.fragmentId = null;
          renew(child);
        });
      }
      renew(copy);
      frame.children.push(copy);
    });
    state.statusNote = "Экземпляр поставлен на форму";
    render();
  }

export function detachSelection() {
    var nodes = selectionList().filter(function (node) { return node.fragmentRole === "instance"; });
    if (!nodes.length) return;
    remember();
    nodes.forEach(function (node) {
      node.fragmentRole = null;
      node.fragmentId = null;
    });
    state.statusNote = "Экземпляр отвязан и больше не следует за заготовкой";
    render();
  }

export function setFrameClient(frame, mode) {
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

export function toggleClient() {
    var frame = frameContaining(state.selectedId) || currentPage().frames[0];
    if (!frame) return;
    remember();
    setFrameClient(frame, frame.client === "mobile" ? "desktop" : "mobile");
    render();
  }

export function selectSame() {
    var node = findNode(state.selectedId);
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
    state.selectedIds = ids;
    state.selectedId = node.id;
    state.statusNote = "Выбраны элементы вида «" + (node.view || node.type) + "»";
    render();
  }

export function copyProperties() {
    var node = findNode(state.selectedId);
    if (!node || node.type === "frame") {
      state.statusNote = "Свойства копируются с элемента";
      renderStatus();
      return;
    }
    state.styleClip = {
      visible: node.visible !== false,
      enabled: node.enabled !== false,
      titlePosition: titlePositionOf(node),
      titleGap: usesTitleControl(node) ? titleGapOf(node) : null,
      width: typeof node.width === "number" ? node.width : null
    };
    state.statusNote = "Скопированы видимость, доступность, положение заголовка и ширина";
    renderStatus();
  }

export function pasteProperties() {
    if (!state.styleClip) {
      state.statusNote = "Сначала скопируйте свойства";
      renderStatus();
      return;
    }
    var nodes = selectionList().filter(function (node) { return node.type !== "frame"; });
    if (!nodes.length) return;
    remember();
    nodes.forEach(function (node) {
      node.visible = state.styleClip.visible;
      node.enabled = state.styleClip.enabled;
      node.titlePosition = state.styleClip.titlePosition;
      if (typeof state.styleClip.titleGap === "number" && usesTitleControl(node)) {
        node.titleGap = state.styleClip.titleGap;
      }
      if (typeof state.styleClip.width === "number") {
        if (canHugContent(node) && hugsContent(node)) setHugContent(node, false);
        node.width = state.styleClip.width;
      }
    });
    state.statusNote = "Свойства вставлены. Вид, имя, заголовок и путь к данным не менялись";
    render();
  }

export function laterPropertyRows(nodes) {
    var node = nodes[nodes.length - 1];
    var html = "";
    var visible = sameField(nodes, function (item) { return item.visible === false ? "no" : "yes"; });
    var enabled = sameField(nodes, function (item) { return item.enabled === false ? "no" : "yes"; });
    var position = sameField(nodes, function (item) { return titlePositionOf(item); });
    html += fieldRow(
      "Видимость",
      iconToggle(
        "prop-visible",
        visible.value !== "no",
        visible.mixed ? "Видимость" : visible.value === "no" ? "Показать" : "Скрыть",
        visible.value === "no" ? ICON.eyeOff : ICON.eye,
        visible.mixed
      )
    );
    html += fieldRow("Доступность", selectBox("prop-enabled", enabled.value || "yes", [["yes", "Да"], ["no", "Нет"]], enabled.mixed));
    var elements = nodes.filter(function (item) { return item.type !== "frame"; });
    if (elements.length === nodes.length) {
      html += fieldRow(
        "Положение заголовка",
        iconSet(
          "prop-title-pos",
          position.value || "left",
          [
            { value: "left", tip: "Положение заголовка: лево", svg: ICON.titleLeft },
            { value: "top", tip: "Положение заголовка: верх", svg: ICON.titleTop },
            { value: "none", tip: "Положение заголовка: нет", svg: ICON.titleNone }
          ],
          position.mixed
        )
      );
      if (nodes.every(titleControlVisible)) {
        var titleGap = sameField(nodes, function (item) { return titleGapOf(item); });
        html += fieldRow(
          '<label for="prop-title-gap">Расстояние до поля</label>',
          '<label class="metric-field"><span>px</span><input id="prop-title-gap" class="title-input coord-input" type="number" min="0" max="200" step="1" value="' +
            (titleGap.mixed ? "" : titleGap.value) +
            '" placeholder="' +
            (titleGap.mixed ? "Смешано" : "") +
            '"></label>'
        );
      }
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

export function commentById(id) {
    var comments = pageExtras(currentPage()).comments;
    for (var i = 0; i < comments.length; i += 1) if (comments[i].id === id) return comments[i];
    return null;
  }

export function laterPropertyExtra(nodes) {
    var node = nodes[nodes.length - 1];
    var html = "";
    var comments = pageExtras(currentPage()).comments;
    if (comments.length) {
      html += '<section class="inspector-block"><h3 class="properties-kind">Замечания</h3>';
      comments.forEach(function (comment, index) {
        html += '<button type="button" class="toolbar-button" data-open-comment="' + comment.id + '">' + (index + 1) + ". " + escapeHtml(comment.text || "Замечание") + (comment.resolved ? " · решено" : "") + "</button>";
      });
      var current = commentById(state.activeCommentId);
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

export function bindTitleGap(nodes) {
    var el = document.getElementById("prop-title-gap");
    if (!el) return;
    function write(raw) {
      var gap = parseInt(raw, 10);
      if (!isFinite(gap) || gap < 0) return;
      gap = Math.min(200, Math.round(gap));
      nodes.forEach(function (node) {
        if (!usesTitleControl(node)) return;
        node.titleGap = gap;
        paintTitleGap(node);
      });
    }
    var noted = false;
    el.addEventListener("input", function () {
      if (!noted) {
        remember();
        noted = true;
      }
      write(el.value);
    });
    el.addEventListener("change", function () {
      render();
    });
    var label = el.previousElementSibling;
    if (!label) return;
    label.addEventListener("pointerdown", function (event) {
      if (event.button !== 0) return;
      event.preventDefault();
      var startX = event.clientX;
      var startVal = Number(el.value);
      if (!isFinite(startVal)) startVal = titleGapOf(nodes[0]);
      function move(ev) {
        var next = Math.max(0, Math.min(200, Math.round(startVal + (ev.clientX - startX) / 2)));
        el.value = String(next);
        if (!noted) {
          remember();
          noted = true;
        }
        write(next);
      }
      function up() {
        window.removeEventListener("pointermove", move);
        window.removeEventListener("pointerup", up);
        render();
      }
      window.addEventListener("pointermove", move);
      window.addEventListener("pointerup", up);
    });
  }

export function bindLaterProperties(nodes) {
    bindIconToggle("prop-visible", function (value) {
      nodes.forEach(function (node) {
        node.visible = value === "yes";
        if (node.fragmentRole === "instance") node.overrideVisible = true;
        if (node.fragmentRole === "master") syncFragmentField(node, "visible");
      });
    });
    bindSelect("prop-enabled", function (value) {
      nodes.forEach(function (node) { node.enabled = value === "yes"; });
    });
    bindIconSet("prop-title-pos", function (value) {
      nodes.forEach(function (node) { if (node.type !== "frame") node.titlePosition = value; });
    });
    bindTitleGap(nodes);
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
        var comment = commentById(state.activeCommentId);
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
        var comment = commentById(state.activeCommentId);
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
        var comment = commentById(state.activeCommentId);
        if (!comment) return;
        remember();
        comment.resolved = !comment.resolved;
        render();
      });
    }
    dom.propertiesMount.querySelectorAll("[data-open-comment]").forEach(function (button) {
      button.addEventListener("click", function () {
        state.activeCommentId = button.getAttribute("data-open-comment");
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
      state.menuKind = state.menuKind === "versions" ? null : "versions";
      renderFileMenu();
    });
    bindClick("toggle-inspector", function () {
      state.inspectorOn = !state.inspectorOn;
      renderProperties();
      syncLaterButtons();
    });
    bindClick("save-fragment", function () {
      state.menuKind = state.menuKind === "fragments" ? null : "fragments";
      renderFileMenu();
    });
    bindClick("select-same", selectSame);
    bindClick("copy-props", copyProperties);
    bindClick("paste-props", pasteProperties);
  }

export function renderFileMenu() {
    var menu = document.getElementById("file-menu");
    if (!menu) return;
    if (!state.menuKind) {
      menu.hidden = true;
      menu.innerHTML = "";
      return;
    }
    menu.hidden = false;
    if (state.menuKind === "versions") {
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
      state.fragments.map(function (frag) {
        return '<button type="button" class="toolbar-button" data-file="place-fragment" data-id="' + frag.id + '">' + escapeHtml(frag.title || "Заготовка") + "</button>";
      }).join("");
  }

export function syncLaterButtons() {
    function press(id, on) {
      var button = document.getElementById(id);
      if (button) button.setAttribute("aria-pressed", on ? "true" : "false");
    }
    press("toggle-rulers", state.showRulers);
    press("toggle-layout", state.showLayout);
    press("toggle-inspector", state.inspectorOn);
    press("tool-comment", state.laterTool === "comment");
    press("tool-link", state.laterTool === "link");
    var preview = document.getElementById("toggle-preview");
    if (preview) {
      preview.textContent = state.previewOn ? "Править" : "Просмотр";
      preview.setAttribute("aria-pressed", state.previewOn ? "true" : "false");
    }
    var client = document.getElementById("toggle-client");
    if (client) {
      var frame = frameContaining(state.selectedId) || currentPage().frames[0] || null;
      client.textContent = frame && frame.client === "mobile" ? "Мобильный" : "Настольный";
    }
    var presence = document.getElementById("presence");
    if (presence) {
      var extra = Object.keys(state.peerCursors).length;
      presence.textContent = extra ? "В файле: вы и ещё " + extra : "В файле: вы";
    }
    document.body.classList.toggle("is-preview", state.previewOn);
    renderGuidePanel();
  }

export function bindLater() {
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
    if (!state.menuKind) return;
    if (event.target.closest("#file-menu") || event.target.closest("[data-keep-menu]")) return;
    state.menuKind = null;
    renderFileMenu();
  });
try {
    state.presenceChannel = new BroadcastChannel("fesco-form-presence");
    state.presenceChannel.onmessage = function (event) {
      var data = event.data || {};
      if (!data.id || data.id === state.tabId) return;
      state.peerCursors[data.id] = data;
      var el = document.getElementById("peer-cursor");
      if (!el) return;
      var view = dom.viewport.getBoundingClientRect();
      var host = dom.stage.getBoundingClientRect();
      el.hidden = false;
      el.style.left = ((data.x - CANVAS_MIN) * state.zoom + host.left - view.left) + "px";
      el.style.top = ((data.y - CANVAS_MIN) * state.zoom + host.top - view.top) + "px";
      syncLaterButtons();
    };
  } catch (error) {
    state.presenceChannel = null;
  }
  dom.viewport.addEventListener("pointermove", function (event) {
    if (!state.presenceChannel) return;
    var now = Date.now();
    if (now - state.peerStamp < 80) return;
    state.peerStamp = now;
    var world = worldPoint(event.clientX, event.clientY);
    state.presenceChannel.postMessage({ id: state.tabId, x: world.x, y: world.y });
  });
}
