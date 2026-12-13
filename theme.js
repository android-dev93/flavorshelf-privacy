// Look of the site: light / dark and the five color palettes of the app.
//
// The site follows the browser's light or dark setting until the visitor picks one (header toggle, or the
// Auto / Light / Dark control on the home page); only then is the choice stored. "Auto" forgets it again.
// The palette works the same way, with Graphite & ember (the app's default) when nothing is stored.
// The stored choices are applied by a small inline script in each page's <head>, so there is no flash.
(function () {
  var root = document.documentElement;
  var mql = window.matchMedia("(prefers-color-scheme: dark)");
  var THEME_KEY = "fs-theme";
  var PALETTE_KEY = "fs-palette";
  var DEFAULT_PALETTE = "graphite";

  function read(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function write(key, value) {
    try {
      if (value === null) localStorage.removeItem(key);
      else localStorage.setItem(key, value);
    } catch (e) {}
  }

  // "light" | "dark" when chosen, null when following the browser.
  function chosenTheme() {
    var t = root.getAttribute("data-theme");
    return t === "light" || t === "dark" ? t : null;
  }
  function effectiveTheme() {
    return chosenTheme() || (mql.matches ? "dark" : "light");
  }
  function currentPalette() {
    return root.getAttribute("data-palette") || DEFAULT_PALETTE;
  }

  function setTheme(choice) {
    if (choice === "light" || choice === "dark") root.setAttribute("data-theme", choice);
    else root.removeAttribute("data-theme");
    write(THEME_KEY, choice === "light" || choice === "dark" ? choice : null);
    sync();
  }

  function setPalette(name) {
    if (!name || name === DEFAULT_PALETTE) root.removeAttribute("data-palette");
    else root.setAttribute("data-palette", name);
    write(PALETTE_KEY, name && name !== DEFAULT_PALETTE ? name : null);
    sync();
  }

  function sync() {
    var effective = effectiveTheme();
    var toggle = document.getElementById("theme-toggle");
    if (toggle) {
      toggle.setAttribute("aria-label", effective === "dark" ? "Switch to light theme" : "Switch to dark theme");
      toggle.setAttribute("aria-pressed", effective === "dark" ? "true" : "false");
    }
    var chosen = chosenTheme() || "auto";
    each("[data-theme-choice]", function (b) {
      b.setAttribute("aria-checked", b.getAttribute("data-theme-choice") === chosen ? "true" : "false");
    });
    var palette = currentPalette();
    each("[data-palette-choice]", function (b) {
      b.setAttribute("aria-checked", b.getAttribute("data-palette-choice") === palette ? "true" : "false");
    });
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute("content", getComputedStyle(root).getPropertyValue("--background").trim() || "#f8f9fa");
  }

  function each(selector, fn) {
    Array.prototype.forEach.call(document.querySelectorAll(selector), fn);
  }

  // Arrow keys move between options of a radio group, as in any radio group.
  function arrowKeys(group) {
    group.addEventListener("keydown", function (e) {
      var keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 };
      if (!(e.key in keys)) return;
      var items = Array.prototype.slice.call(group.querySelectorAll('[role="radio"]'));
      var i = items.indexOf(document.activeElement);
      if (i < 0) return;
      e.preventDefault();
      var next = items[(i + keys[e.key] + items.length) % items.length];
      next.focus();
      next.click();
    });
  }

  document.addEventListener("DOMContentLoaded", function () {
    var toggle = document.getElementById("theme-toggle");
    if (toggle) {
      toggle.addEventListener("click", function () {
        setTheme(effectiveTheme() === "dark" ? "light" : "dark");
      });
    }
    each("[data-theme-choice]", function (b) {
      b.addEventListener("click", function () { setTheme(b.getAttribute("data-theme-choice")); });
    });
    each("[data-palette-choice]", function (b) {
      b.addEventListener("click", function () { setPalette(b.getAttribute("data-palette-choice")); });
    });
    each('[role="radiogroup"]', arrowKeys);
    sync();
  });

  // While following the browser, keep the controls in step with it.
  var onSystemChange = function () { if (!chosenTheme()) sync(); };
  if (mql.addEventListener) mql.addEventListener("change", onSystemChange);
  else if (mql.addListener) mql.addListener(onSystemChange);
})();
