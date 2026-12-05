export function bindSidebar() {
function bindLeftResize() {
    var handle = document.getElementById("sidebar-left-resize");
    var sidebar = document.getElementById("sidebar-left");
    if (!handle || !sidebar) return;
    var drag = null;
    var minWidth = 176;

    function rightWidth() {
      var raw = getComputedStyle(document.documentElement).getPropertyValue("--right");
      var px = parseFloat(raw);
      return isFinite(px) ? px : 236;
    }

    function maxWidth() {
      var room = window.innerWidth - rightWidth() - 360;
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
  }
bindLeftResize();
}
