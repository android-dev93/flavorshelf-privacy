// Wires up the light/dark theme toggle button.
//
// By default the site follows the browser/system color scheme (handled in CSS via
// prefers-color-scheme). We only pin an explicit choice to localStorage when the user
// actually clicks the toggle; until then the theme stays linked to the browser and
// updates live if the system setting changes. The initial saved choice (if any) is
// applied by a small inline script in each page's <head> to avoid a flash.
(function () {
  var root = document.documentElement;
  var btn = document.getElementById("theme-toggle");
  if (!btn) return;

  var mql = window.matchMedia("(prefers-color-scheme: dark)");

  function storedTheme() {
    try {
      return localStorage.getItem("fs-theme");
    } catch (e) {
      return null;
    }
  }

  // The theme currently in effect: an explicit override if set, otherwise the browser's.
  function effectiveTheme() {
    return root.getAttribute("data-theme") || (mql.matches ? "dark" : "light");
  }

  function updateButton(theme) {
    btn.setAttribute(
      "aria-label",
      theme === "dark" ? "Switch to light theme" : "Switch to dark theme"
    );
    btn.setAttribute("aria-pressed", theme === "dark" ? "true" : "false");
  }

  // Reflect the initial state on the button WITHOUT persisting anything.
  updateButton(effectiveTheme());

  // Clicking picks an explicit theme and remembers it from now on.
  btn.addEventListener("click", function () {
    var next = effectiveTheme() === "dark" ? "light" : "dark";
    root.setAttribute("data-theme", next);
    try {
      localStorage.setItem("fs-theme", next);
    } catch (e) {}
    updateButton(next);
  });

  // While the user hasn't made an explicit choice, keep in sync with the browser.
  mql.addEventListener("change", function (e) {
    if (storedTheme()) return;
    updateButton(e.matches ? "dark" : "light");
  });
})();
