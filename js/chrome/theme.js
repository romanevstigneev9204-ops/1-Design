export var THEME_KEY = "fesco-prototype-theme";

export function themeName(value) {
    if (value === "dark") return "dark";
    return "light";
  }

export function applyTheme(value) {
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

export function bindTheme() {
function initThemeSwitch() {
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
  }
initThemeSwitch();
}
