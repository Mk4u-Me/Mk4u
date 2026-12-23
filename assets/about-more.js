/* Adds the "More about me" button under the GitHub card in the About
   section. The home page is a React app, so the button is mounted outside
   of React and re-mounted if React replaces the card. */
(function () {
  var COMPASS =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="m15.5 8.5-1.9 5.1-5.1 1.9 1.9-5.1z"/></svg>';
  var ARROW =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function target() {
    var base = document.querySelector("base");
    var href = base ? base.href : window.location.href.replace(/[?#].*$/, "");
    return new URL("about-me/", href).href;
  }

  function mount() {
    var meta = document.querySelector(".about-meta");
    if (!meta || meta.querySelector(".about-more")) return;
    var link = meta.querySelector(".about-link");
    if (!link) return;

    var wrap = meta.querySelector(".about-links");
    if (!wrap) {
      wrap = document.createElement("div");
      wrap.className = "about-links";
      meta.insertBefore(wrap, link);
      wrap.appendChild(link);
    }

    var more = document.createElement("a");
    more.className = "about-more";
    more.href = target();
    more.innerHTML =
      '<span class="about-more-icon" aria-hidden="true">' +
      COMPASS +
      '</span>More about me<span class="about-more-arrow">' +
      ARROW +
      "</span>";
    wrap.appendChild(more);
  }

  mount();
  document.addEventListener("DOMContentLoaded", mount);

  var root = document.getElementById("root");
  if (root) {
    var scheduled = false;
    new MutationObserver(function () {
      if (scheduled) return;
      scheduled = true;
      window.requestAnimationFrame(function () {
        scheduled = false;
        mount();
      });
    }).observe(root, { childList: true, subtree: true });
  }
})();
