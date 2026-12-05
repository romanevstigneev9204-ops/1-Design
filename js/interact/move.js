import { measureBox, renderMeasures, sharedMiddle } from "../chrome/rulers-guides.js";
import { dom } from "../dom.js";
import { cloneNode, insertAfter } from "../model/document.js";
import { remember } from "../model/history.js";
import { adoptMany, canMoveInto, clearDropHint, dropTargetAt, paintDropHint } from "../model/parent.js";
import { findNode, focusSelection, pageOfFrame, parentOfNode, selectionList } from "../model/tree.js";
import { applyFrameBox, fitStage } from "../render/canvas.js";
import { markSelection, render, renderAlignBar, showRefuse, syncDocName, updateFrameActions } from "../render/chrome.js";
import { renderProperties, syncCoordFields } from "../render/properties.js";
import { state } from "../state.js";
import { clampCanvas, isFlowChild, isFlowParent, isLocked, nodeSize } from "../util.js";
import { applyZoom } from "./camera.js";

export var SNAP_PX = 6;

export function rectOf(x, y, w, h, id) {
    return { id: id, x: x, y: y, w: w, h: h, r: x + w, b: y + h, cx: x + w / 2, cy: y + h / 2 };
  }

export function rangesOverlap(a1, a2, b1, b2) {
    return Math.min(a2, b2) - Math.max(a1, b1) > 0.5;
  }

export function unionPlaced(placed) {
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

export function inFlowParent(node) {
    return isFlowChild(node);
  }

export function parentLocalBox(parent, sampleEl) {
    var width = parent.width;
    var height = parent.height;
    if (parent.type === "frame" && sampleEl) {
      var body = sampleEl.closest(".form-sheet-body");
      if (body) {
        width = body.clientWidth;
        height = body.clientHeight;
      }
    } else {
      var host = dom.stage.querySelector('.control[data-id="' + parent.id + '"]');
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

export function siblingBoxes(nodes, placed) {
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

export function dragContext(placed) {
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

export function bestEdgeDelta(moving, boxes, axis) {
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

export function consecutiveGaps(boxes, axis) {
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

export function gapBlocked(next, mate, siblings, axis, side) {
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

export function hitsSibling(box, siblings) {
    return siblings.some(function (other) {
      var overlapX = Math.min(box.r, other.r) - Math.max(box.x, other.x);
      var overlapY = Math.min(box.b, other.b) - Math.max(box.y, other.y);
      return overlapX > 1 && overlapY > 1;
    });
  }

export function bestGapDelta(moving, siblings, axis) {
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

export function nearerSnap(primary, extra) {
    if (!primary) return extra;
    if (!extra) return primary;
    if (extra.abs < primary.abs - 0.01) return extra;
    return primary;
  }

export function bestBetweenDelta(moving, siblings, axis) {
    var mates = siblings.filter(function (box) {
      return axis === "x" ? rangesOverlap(moving.y, moving.b, box.y, box.b) : rangesOverlap(moving.x, moving.r, box.x, box.r);
    });
    var best = null;
    for (var i = 0; i < mates.length; i += 1) {
      for (var j = i + 1; j < mates.length; j += 1) {
        var a = mates[i];
        var b = mates[j];
        var first = axis === "x" ? (a.x <= b.x ? a : b) : (a.y <= b.y ? a : b);
        var second = first === a ? b : a;
        var gapStart = axis === "x" ? first.r : first.b;
        var gapEnd = axis === "x" ? second.x : second.y;
        if (gapEnd - gapStart < 1) continue;
        var mid = (gapStart + gapEnd) / 2;
        var movingMid = axis === "x" ? moving.cx : moving.cy;
        var midDelta = mid - movingMid;
        var midAbs = Math.abs(midDelta);
        if (midAbs <= SNAP_PX && (!best || midAbs < best.abs - 0.001)) best = { delta: midDelta, abs: midAbs, kind: "edge" };
        var span = axis === "x" ? moving.w : moving.h;
        if (gapEnd - gapStart >= span) {
          var target = gapStart + (gapEnd - gapStart - span) / 2;
          var pos = axis === "x" ? moving.x : moving.y;
          var gapDelta = target - pos;
          var gapAbs = Math.abs(gapDelta);
          if (gapAbs <= SNAP_PX && (!best || gapAbs < best.abs - 0.001)) best = { delta: gapDelta, abs: gapAbs, kind: "gap" };
        }
      }
    }
    return best;
  }

export function snapDragShift(placed) {
    var context = dragContext(placed);
    if (!context) return { x: 0, y: 0, gapAxis: null };
    var boxes = context.siblings.slice();
    if (context.parent) boxes.push(context.parent);
    var edgeX = bestEdgeDelta(context.moving, boxes, "x");
    var edgeY = bestEdgeDelta(context.moving, boxes, "y");
    var gapX = nearerSnap(bestGapDelta(context.moving, context.siblings, "x"), bestBetweenDelta(context.moving, context.siblings, "x"));
    var gapY = nearerSnap(bestGapDelta(context.moving, context.siblings, "y"), bestBetweenDelta(context.moving, context.siblings, "y"));
    var gapOnX = gapX && (!gapY || gapX.abs <= gapY.abs);
    var pickX = nearerSnap(edgeX, gapOnX ? gapX : null);
    var pickY = nearerSnap(edgeY, !gapOnX && gapY ? gapY : null);
    return {
      x: pickX ? Math.round(pickX.delta) : 0,
      y: pickY ? Math.round(pickY.delta) : 0,
      gapAxis: pickX && pickX.kind === "gap" ? "x" : pickY && pickY.kind === "gap" ? "y" : null
    };
  }

export function addEdge(guides, axis, edge, at, target) {
    var key = "e:" + axis + ":" + edge + ":" + String(Math.round(at * 2));
    var found = null;
    for (var i = 0; i < guides.length; i += 1) {
      if (guides[i].key === key) found = guides[i];
    }
    if (!found) guides.push({ key: key, kind: "edge", axis: axis, edge: edge, targets: [target] });
    else found.targets.push(target);
  }

export function addEdgeGuides(guides, moving, boxes) {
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

export function pushGap(guides, a, b, axis, value, fromEdge, toEdge) {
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

export function rowMates(moving, siblings, axis) {
    return siblings.filter(function (box) {
      return axis === "x" ? rangesOverlap(moving.y, moving.b, box.y, box.b) : rangesOverlap(moving.x, moving.r, box.x, box.r);
    });
  }

export function hasSiblingGap(moving, siblings, axis) {
    var mates = rowMates(moving, siblings, axis);
    var refs = consecutiveGaps(mates, axis);
    var around = consecutiveGaps(mates.concat([moving]), axis).filter(function (gap) {
      return gap.gap >= 1 && (gap.a.id === moving.id || gap.b.id === moving.id);
    });
    if (refs.length) {
      return around.some(function (gap) {
        return refs.some(function (ref) { return Math.abs(ref.gap - gap.gap) <= 1; });
      });
    }
    return around.length >= 2 && Math.abs(around[0].gap - around[1].gap) <= 1;
  }

export function addSiblingGapGuides(guides, moving, siblings, axis) {
    var mates = rowMates(moving, siblings, axis);
    var refs = consecutiveGaps(mates, axis);
    var around = consecutiveGaps(mates.concat([moving]), axis).filter(function (gap) {
      return gap.gap >= 1 && (gap.a.id === moving.id || gap.b.id === moving.id);
    });
    if (refs.length) {
      around.forEach(function (gap) {
        var matched = refs.filter(function (ref) { return Math.abs(ref.gap - gap.gap) <= 1; });
        if (!matched.length) return;
        pushGap(guides, gap.a, gap.b, axis, matched[0].gap, "end", "start");
        matched.forEach(function (ref) {
          pushGap(guides, ref.a, ref.b, axis, matched[0].gap, "end", "start");
        });
      });
      return;
    }
    if (around.length >= 2 && Math.abs(around[0].gap - around[1].gap) <= 1) {
      around.forEach(function (gap) {
        pushGap(guides, gap.a, gap.b, axis, gap.gap, "end", "start");
      });
    }
  }

export function addParentInsetGuides(guides, moving, parent) {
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

export function alignGuideRecords(placed, pointerDx, pointerDy, gapAxis) {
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

export function clearAlignGuides() {
    var layer = document.getElementById("align-guides");
    if (!layer) return;
    layer.innerHTML = "";
    layer.hidden = true;
  }

export function alignScreenBox(ref, movingBox) {
    if (ref.moving) return movingBox;
    var el = null;
    if (ref.parentBox) {
      el = dom.stage.querySelector('.form-sheet[data-id="' + ref.id + '"] .form-sheet-body');
      if (!el) el = dom.stage.querySelector('.control[data-id="' + ref.id + '"]');
    } else if (ref.frame) {
      el = dom.stage.querySelector('.form-sheet[data-id="' + ref.id + '"]');
    } else {
      el = dom.stage.querySelector('.control[data-id="' + ref.id + '"]');
      if (!el) el = dom.stage.querySelector('.form-sheet[data-id="' + ref.id + '"]');
    }
    return el ? measureBox(el) : null;
  }

export function selectionScreenBox(placed) {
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

export function alignEdgeHtml(record, movingBox) {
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

export function alignGapHtml(record, movingBox) {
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

export function paintAlignGuides(records, placed) {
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

export function paintMoveGhost(clientX, clientY, items) {
    var ghost = document.getElementById("move-ghost");
    if (!ghost || !items || !items.length) return;
    var size = nodeSize(items[0].node);
    ghost.hidden = false;
    ghost.style.width = Math.max(8, size.w * state.zoom) + "px";
    ghost.style.height = Math.max(8, size.h * state.zoom) + "px";
    ghost.style.left = clientX + 10 + "px";
    ghost.style.top = clientY + 10 + "px";
  }

export function hideMoveGhost() {
    var ghost = document.getElementById("move-ghost");
    if (ghost) ghost.hidden = true;
  }

export function applyDragPosition(clientX, clientY, releaseSnap) {
    if (!state.moveDrag) return;
    var dx = (clientX - state.moveDrag.startX) / state.zoom;
    var dy = (clientY - state.moveDrag.startY) / state.zoom;
    state.moveDrag.clientX = clientX;
    state.moveDrag.clientY = clientY;
    state.moveDrag.moved = true;
    document.getElementById("canvas").classList.add("is-moving");
    paintMoveGhost(clientX, clientY, state.moveDrag.items);
    var ignore = state.moveDrag.items.map(function (item) { return item.node.id; });
    var sampleType = state.moveDrag.items[0] && state.moveDrag.items[0].node.type;
    if (sampleType && sampleType !== "frame") {
      state.moveDrag.drop = dropTargetAt(clientX, clientY, sampleType, ignore);
      if (state.moveDrag.drop && state.moveDrag.drop.parent && !state.moveDrag.drop.reason) {
        var blockedReason = null;
        state.moveDrag.items.forEach(function (item) {
          var why = canMoveInto(item.node, state.moveDrag.drop.parent);
          if (why && !blockedReason) blockedReason = why;
        });
        if (blockedReason) state.moveDrag.drop.reason = blockedReason;
      }
      paintDropHint(state.moveDrag.drop, ignore);
    }
    var flowMove = state.moveDrag.items.every(function (item) { return isFlowChild(item.node); });
    if (flowMove) {
      clearAlignGuides();
      return;
    }
    var placed = state.moveDrag.items.map(function (item) {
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
    if (state.moveDrag.items.some(function (item) { return item.node.type === "frame"; })) {
      fitStage();
      applyZoom();
    }
    if (state.selectedIds.length === 1 && state.moveDrag.items[0]) syncCoordFields(state.moveDrag.items[0].node);
    if (state.altHeld) renderMeasures();
    paintAlignGuides(releaseSnap ? [] : alignGuideRecords(placed, dx, dy, gapAxis), placed);
  }

export function endMoveDrag(event) {
    if (!state.moveDrag || event.pointerId !== state.moveDrag.id) return;
    var drag = state.moveDrag;
    var moved = drag.moved;
    state.moveDrag = null;
    clearAlignGuides();
    clearDropHint();
    hideMoveGhost();
    document.getElementById("canvas").classList.remove("is-moving");
    if (!moved) return;
    state.ignoreClickUntil = Date.now() + 400;
    var drop = drag.drop;
    var items = drag.items;
    var nodes = items.map(function (item) { return item.node; });
    var flowMove = nodes.every(isFlowChild);
    if (drop && drop.reason) {
      items.forEach(function (item) {
        item.node.x = item.x;
        item.node.y = item.y;
      });
      showRefuse(drop.reason, drag.clientX, drag.clientY);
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
      }
    }
    render();
    if (state.altHeld) renderMeasures();
  }

export function bindMove() {
dom.viewport.addEventListener("pointerdown", function (event) {
    if (state.canvasTool !== "cursor" || state.armedType || state.laterTool || state.previewOn || event.button !== 0) return;
    if (event.target.closest("[data-toggle-group]")) return;
    if (event.target.closest(".resize-handle") || event.target.closest(".comment-pin") || event.target.closest(".ruler") || event.target.closest(".user-guide") || event.target.closest(".canvas-float") || event.target.closest(".inline-edit")) return;
    var hit = event.target.closest(".control");
    if (!hit) {
      var caption = event.target.closest(".form-caption");
      if (caption) hit = caption.closest(".form-sheet");
    }
    if (!hit || !dom.viewport.contains(hit)) return;
    var hitId = hit.getAttribute("data-id");
    var hitNode = findNode(hitId);
    if (hitNode && isLocked(hitNode)) {
      showRefuse("Слой заблокирован", event.clientX, event.clientY);
      return;
    }
    if (state.selectedIds.indexOf(hitId) < 0) {
      if (event.shiftKey) {
        state.selectedIds.push(hitId);
        state.selectedId = hitId;
      } else focusSelection(hitId);
      markSelection();
      renderProperties();
      renderAlignBar();
      syncDocName();
      updateFrameActions();
      state.ignoreClickUntil = Date.now() + 400;
    }
    var items = selectionList()
      .map(function (node) {
        return {
          node: node,
          el: dom.stage.querySelector('[data-id="' + node.id + '"]'),
          x: node.x || 0,
          y: node.y || 0
        };
      })
      .filter(function (item) {
        return item.el && !isLocked(item.node);
      });
    if (!items.length) {
      if (selectionList().some(isLocked)) showRefuse("Слой заблокирован", event.clientX, event.clientY);
      return;
    }
    state.moveDrag = {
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
    if (!state.moveDrag || event.pointerId !== state.moveDrag.id) return;
    var dx = (event.clientX - state.moveDrag.startX) / state.zoom;
    var dy = (event.clientY - state.moveDrag.startY) / state.zoom;
    if (!state.moveDrag.moved && Math.abs(dx) + Math.abs(dy) <= 3) return;
    if (state.moveDrag.altCopy && !state.moveDrag.copied) {
      remember();
      var copies = [];
      state.moveDrag.items.forEach(function (item) {
        var copy = cloneNode(item.node);
        copy.x = item.x;
        copy.y = item.y;
        insertAfter(item.node, copy);
        copies.push(copy);
      });
      state.selectedIds = copies.map(function (copy) {
        return copy.id;
      });
      state.selectedId = state.selectedIds[state.selectedIds.length - 1] || null;
      render();
      state.moveDrag.items = copies.map(function (copy) {
        return {
          node: copy,
          el: dom.stage.querySelector('[data-id="' + copy.id + '"]'),
          x: copy.x || 0,
          y: copy.y || 0
        };
      });
      state.moveDrag.copied = true;
      state.moveDrag.remembered = true;
    }
    if (!state.moveDrag.remembered) {
      remember();
      state.moveDrag.remembered = true;
    }
    applyDragPosition(event.clientX, event.clientY, event.ctrlKey);
  });
window.addEventListener("pointerup", endMoveDrag);
window.addEventListener("pointercancel", endMoveDrag);
window.addEventListener("keydown", function (event) {
    if (!state.moveDrag || !state.moveDrag.moved || event.key !== "Control" || event.repeat) return;
    applyDragPosition(state.moveDrag.clientX, state.moveDrag.clientY, true);
  });
window.addEventListener("keyup", function (event) {
    if (!state.moveDrag || !state.moveDrag.moved || event.key !== "Control") return;
    applyDragPosition(state.moveDrag.clientX, state.moveDrag.clientY, false);
  });
}
