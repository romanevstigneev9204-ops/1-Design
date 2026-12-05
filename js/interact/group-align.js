import { CONTAINERS } from "../catalog.js";
import { remember } from "../model/history.js";
import { adoptReason } from "../model/parent.js";
import { currentPage, focusSelection, frameContaining, parentOfNode, selectionList } from "../model/tree.js";
import { render, renderStatus, showRefuse } from "../render/chrome.js";
import { state } from "../state.js";
import { isFlowChild, isFlowParent, isLocked, keepLaidOutSize, nodeSize } from "../util.js";

export var SKIP_SUGGEST = { page: true, pages: true, table: true, columnGroup: true, search: true, searchControl: true, viewStatus: true, context: true };

export function suggestGroups() {
    var frame = frameContaining(state.selectedId) || currentPage().frames[0];
    if (!frame) return;
    var kids = frame.children.filter(function (child) {
      return !SKIP_SUGGEST[child.type] && !SKIP_SUGGEST[child.canvas] && !CONTAINERS[child.type];
    });
    if (kids.length < 2) {
      state.statusNote = "Мало свободных полей, чтобы собрать группу";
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
      state.nameCount.group = (state.nameCount.group || 0) + 1;
      var group = {
        id: "el-" + state.nextSerial,
        type: "group",
        canvas: "group",
        name: "ГруппаФормы" + state.nameCount.group,
        title: "Группа " + state.nameCount.group,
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
      state.nextSerial += 1;
      cluster.forEach(function (child) {
        var index = frame.children.indexOf(child);
        if (index >= 0) frame.children.splice(index, 1);
        child.x = (child.x || 0) - minX;
        child.y = (child.y || 0) - minY;
        group.children.push(child);
      });
      frame.children.push(group);
    });
    state.statusNote = "Собраны группы. Проверьте направление, отмена вернёт поля";
    render();
  }

export function selectionSiblings() {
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

export function guessGrouping(nodes) {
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

export function canGroupSelection() {
    var pack = selectionSiblings();
    return !!(pack && pack.nodes.length >= 2 && !adoptReason("group", pack.parent));
  }

export function canUngroupSelection() {
    return selectionList().some(function (node) {
      return node.type === "group";
    });
  }

export function groupSelection() {
    var pack = selectionSiblings();
    if (!pack) {
      showRefuse("Группировать можно только соседние элементы одного родителя");
      return;
    }
    if (pack.nodes.length < 2) {
      showRefuse("Нужно два соседних элемента");
      return;
    }
    var reason = adoptReason("group", pack.parent);
    if (reason) {
      showRefuse(reason);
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
    state.nameCount.group = (state.nameCount.group || 0) + 1;
    var group = {
      id: "el-" + state.nextSerial,
      type: "group",
      canvas: "group",
      name: "ОбычнаяГруппа" + state.nameCount.group,
      title: "Группа " + state.nameCount.group,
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
    state.nextSerial += 1;
    if (!isFlowParent(parent)) {
      group.x = minX === Infinity ? 0 : minX;
      group.y = minY === Infinity ? 0 : minY;
    }
    nodes.forEach(function (node) {
      var i = parent.children.indexOf(node);
      if (i >= 0) parent.children.splice(i, 1);
      if (!isFlowParent(parent)) {
        node.x = (node.x || 0) - (group.x || 0);
        node.y = (node.y || 0) - (group.y || 0);
      }
      group.children.push(node);
    });
    var insertAt = Math.min(firstIndex, parent.children.length);
    parent.children.splice(insertAt, 0, group);
    focusSelection(group.id);
    state.statusNote = "Собрана обычная группа";
    render();
  }

export function ungroupSelection() {
    var nodes = selectionList().filter(function (node) {
      return node.type === "group";
    });
    if (!nodes.length) {
      state.statusNote = "Разгруппировать можно только обычную группу";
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
        if (!isFlowParent(parent)) {
          child.x = (group.x || 0) + (child.x || 0);
          child.y = (group.y || 0) + (child.y || 0);
        }
        parent.children.splice(index + offset, 0, child);
        created.push(child);
      });
    });
    if (created.length) {
      state.selectedIds = created.map(function (item) {
        return item.id;
      });
      state.selectedId = state.selectedIds[state.selectedIds.length - 1];
    }
    state.statusNote = "Группа разобрана";
    render();
  }

export function alignSelection(kind) {
    var nodes = selectionList();
    if (nodes.length < 2) return;
    var parent = nodes[0].type === "frame" ? null : parentOfNode(nodes[0].id);
    var sameFlow =
      parent &&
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
      state.statusNote = "Положение записано у группы";
      render();
      return;
    }
    var free = nodes.filter(function (node) {
      return !isLocked(node) && (node.type === "frame" || !isFlowChild(node));
    });
    if (free.length < 2) {
      state.statusNote = "Выравнивание: выберите два свободных объекта";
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
