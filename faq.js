// FAQ helpers: live search over the questions and answers, and opening a question linked by its id
// (e.g. faq.html#import-limits), so a support reply can point straight at one answer.
(function () {
  var input = document.getElementById("faq-search");
  var box = input && input.closest(".search");
  var clear = box && box.querySelector(".clear");
  var empty = document.getElementById("faq-empty");
  var status = document.getElementById("faq-status");
  var sections = Array.prototype.slice.call(document.querySelectorAll(".faq-section"));
  var groups = Array.prototype.slice.call(document.querySelectorAll(".faq-group"));
  var items = Array.prototype.slice.call(document.querySelectorAll(".faq-item"));

  // Remember which questions were open before a search, to restore them afterwards.
  var openBefore = null;

  function normalize(s) {
    return s.toLowerCase().normalize("NFD").replace(/[̀-ͯ]/g, "").replace(/\s+/g, " ");
  }
  items.forEach(function (item) { item._text = normalize(item.textContent); });

  // Joined tiles: round the outer corners of the first and last question that are shown.
  function markEnds() {
    groups.forEach(function (group) {
      group.classList.add("js");
      var shown = Array.prototype.filter.call(group.children, function (el) { return !el.hidden; });
      Array.prototype.forEach.call(group.children, function (el) { el.classList.remove("first", "last"); });
      if (shown.length) {
        shown[0].classList.add("first");
        shown[shown.length - 1].classList.add("last");
      }
    });
  }

  function search(raw) {
    var words = normalize(raw.trim()).split(" ").filter(Boolean);
    if (box) box.classList.toggle("has-text", raw.length > 0);

    if (!words.length) {
      items.forEach(function (item) { item.hidden = false; });
      sections.forEach(function (s) { s.hidden = false; });
      if (openBefore) {
        items.forEach(function (item) { item.open = openBefore.indexOf(item) >= 0; });
        openBefore = null;
      }
      if (empty) empty.classList.remove("show");
      if (status) status.textContent = "";
      markEnds();
      return;
    }

    if (!openBefore) openBefore = items.filter(function (item) { return item.open; });
    var count = 0;
    items.forEach(function (item) {
      var hit = words.every(function (w) { return item._text.indexOf(w) >= 0; });
      item.hidden = !hit;
      if (hit) count++;
    });
    sections.forEach(function (s) {
      s.hidden = !s.querySelector(".faq-item:not([hidden])");
    });
    // With only a few matches, open them so the answer is right there.
    items.forEach(function (item) { if (!item.hidden) item.open = count <= 3; });
    if (empty) empty.classList.toggle("show", count === 0);
    if (status) status.textContent = count === 0 ? "No matching questions" : count + (count === 1 ? " question found" : " questions found");
    markEnds();
  }

  if (input) {
    input.addEventListener("input", function () { search(input.value); });
    input.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && input.value) { input.value = ""; search(""); }
    });
  }
  if (clear) {
    clear.addEventListener("click", function () { input.value = ""; search(""); input.focus(); });
  }

  // A topic chip clears the search first, so the section it points at is there.
  Array.prototype.forEach.call(document.querySelectorAll(".chip-row a"), function (a) {
    a.addEventListener("click", function () {
      if (input && input.value) { input.value = ""; search(""); }
    });
  });

  // On first load the browser's own jump to the anchor happens before the question is opened (and before
  // the font and pictures settle), so scroll again once the page has loaded.
  function openFromHash(initial) {
    var id = decodeURIComponent(location.hash.slice(1));
    if (!id) return;
    var target = document.getElementById(id);
    if (!target || !target.classList.contains("faq-item")) return;
    if (input && input.value) { input.value = ""; search(""); }
    target.open = true;
    var go = function () {
      var top = target.getBoundingClientRect().top + window.pageYOffset - 84;
      window.scrollTo({ top: top, behavior: initial ? "instant" : "smooth" });
      var summary = target.querySelector("summary");
      if (summary) summary.focus({ preventScroll: true });
    };
    if (!initial) go();
    else if (document.readyState === "complete") requestAnimationFrame(go);
    else window.addEventListener("load", function () { requestAnimationFrame(go); });
  }
  window.addEventListener("hashchange", function () { openFromHash(false); });

  markEnds();
  openFromHash(true);
})();
