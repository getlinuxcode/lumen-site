// Shows the French or English blocks: saved choice, then the browser language.
(function () {
  var root = document.documentElement;
  function pick() {
    try {
      var saved = localStorage.getItem("lumen-lang");
      if (saved === "fr" || saved === "en") return saved;
    } catch (e) {}
    var nav = (navigator.language || "fr").toLowerCase();
    return nav.indexOf("fr") === 0 ? "fr" : "en";
  }
  function apply(lang) {
    root.setAttribute("data-lang", lang);
    root.setAttribute("lang", lang);
    var label = document.querySelectorAll("[data-lang-switch]");
    for (var i = 0; i < label.length; i++) label[i].textContent = lang === "fr" ? "English" : "Français";
  }
  var initial = pick();
  root.setAttribute("data-lang", initial);      // before the page draws: no flash of both languages
  document.addEventListener("DOMContentLoaded", function () { apply(root.getAttribute("data-lang")); });
  document.addEventListener("click", function (event) {
    var target = event.target.closest ? event.target.closest("[data-lang-switch]") : null;
    if (!target) return;
    var next = root.getAttribute("data-lang") === "fr" ? "en" : "fr";
    try { localStorage.setItem("lumen-lang", next); } catch (e) {}
    apply(next);
  });
})();
