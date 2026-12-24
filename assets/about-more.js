/* Adds the "More about me" button right after the About paragraph on the
   home page. The home page is a React app, so the button is mounted outside
   of React and re-mounted if React replaces the paragraph. */
(function () {
  var PERSON =
    '<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4.5 20.4c.4-4.1 3.7-6.6 7.5-6.6s7.1 2.5 7.5 6.6c.1.7-.5 1.2-1.2 1.2H5.7c-.7 0-1.3-.5-1.2-1.2z"/></svg>';
  var ARROW =
    '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 12h14M13 6l6 6-6 6"/></svg>';

  function target() {
    var base = document.querySelector("base");
    var href = base ? base.href : window.location.href.replace(/[?#].*$/, "");
    return new URL("about-me/", href).href;
  }

  function mount() {
    var text = document.querySelector(".about-text");
    if (!text || text.querySelector(".about-more")) return;

    var more = document.createElement("a");
    more.className = "about-more";
    more.href = target();
    more.innerHTML =
      '<span class="about-more-icon" aria-hidden="true">' +
      PERSON +
      '</span>More about me<span class="about-more-arrow">' +
      ARROW +
      "</span>";
    text.appendChild(document.createTextNode(" "));
    text.appendChild(more);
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

  /* Open the right section when the page loads with a section hash, for
     example /#contact from the About me page. React renders the home
     sections after load, so the browser's own jump runs too early. */
  function jumpToHash() {
    var hash = window.location.hash;
    if (!hash || hash.length < 2 || hash.indexOf("#/") === 0) return;
    var id = hash.slice(1);
    var tries = 0;
    function attempt() {
      var target = document.getElementById(id);
      if (target) {
        target.scrollIntoView({ block: "start" });
        return;
      }
      tries += 1;
      if (tries < 120) window.requestAnimationFrame(attempt);
    }
    attempt();
  }
  jumpToHash();
  window.addEventListener("hashchange", jumpToHash);
})();
