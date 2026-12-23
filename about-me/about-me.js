/* /about-me/ — theme toggle, header state, mobile menu and scroll reveal
   for the static About Me page. */
(function () {
  var root = document.documentElement;
  var toggle = document.getElementById("themeToggle");
  var meta = document.querySelector('meta[name="theme-color"]');

  function syncTheme() {
    var dark = root.getAttribute("data-theme") === "dark";
    if (toggle) {
      toggle.setAttribute("aria-pressed", dark ? "true" : "false");
      toggle.setAttribute("aria-label", dark ? "Switch to light mode" : "Switch to dark mode");
      toggle.setAttribute("title", dark ? "Light mode" : "Dark mode");
    }
    if (meta) meta.setAttribute("content", dark ? "#080a0d" : "#faf7f1");
  }

  syncTheme();

  if (toggle) {
    toggle.addEventListener("click", function () {
      var next = root.getAttribute("data-theme") === "dark" ? "light" : "dark";
      root.setAttribute("data-theme", next);
      try {
        localStorage.setItem("mk4u-theme", next);
      } catch (error) {}
      root.classList.add("theme-anim");
      window.setTimeout(function () {
        root.classList.remove("theme-anim");
      }, 450);
      syncTheme();
    });
  }

  /* Header background after a small scroll. */
  var header = document.getElementById("siteHeader");
  var frame = 0;
  function onScroll() {
    if (frame) return;
    frame = window.requestAnimationFrame(function () {
      if (header) header.classList.toggle("is-scrolled", window.scrollY > 16);
      frame = 0;
    });
  }
  onScroll();
  window.addEventListener("scroll", onScroll, { passive: true });

  /* Mobile menu. */
  var menuToggle = document.getElementById("menuToggle");
  var mobileNav = document.getElementById("mobileNav");
  function setOpen(open) {
    if (!mobileNav || !menuToggle) return;
    mobileNav.hidden = !open;
    menuToggle.classList.toggle("is-open", open);
    menuToggle.setAttribute("aria-expanded", open ? "true" : "false");
    menuToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
    document.body.classList.toggle("nav-open", open);
  }
  if (menuToggle) {
    menuToggle.addEventListener("click", function () {
      setOpen(mobileNav.hidden);
    });
  }
  if (mobileNav) {
    mobileNav.addEventListener("click", function (event) {
      if (event.target.closest && event.target.closest("a")) setOpen(false);
    });
  }
  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") setOpen(false);
  });
  window.addEventListener("resize", function () {
    if (window.innerWidth >= 900) setOpen(false);
  });

  /* Email me: Gmail compose in the browser on desktop. On Android, try the
     Gmail app first, then fall back to the browser. */
  var emailLinks = document.querySelectorAll("a.am-email-btn");
  if (emailLinks.length && /Android/i.test(navigator.userAgent || "")) {
    emailLinks.forEach(function (link) {
      link.removeAttribute("target");
      link.addEventListener("click", function (event) {
        if (event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey) return;
        event.preventDefault();
        var to = link.getAttribute("data-email") || "";
        var web = link.getAttribute("href");
        var fallback = window.setTimeout(function () {
          if (!document.hidden) window.location.href = web;
        }, 1400);
        document.addEventListener(
          "visibilitychange",
          function () {
            if (document.hidden) window.clearTimeout(fallback);
          },
          { once: true }
        );
        window.location.href = "googlegmail://co?to=" + encodeURIComponent(to);
      });
    });
  }

  /* Typewriter headline — same motion as the home page hero title:
     one character every 50ms after a 450ms delay, with a blinking gradient
     cursor that follows the last typed character and fades when done. */
  var title = document.getElementById("about-me-title");
  var reduceMotion =
    window.matchMedia &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (title && !reduceMotion) {
    var TYPE_DELAY = 450;
    var TYPE_STEP = 50;
    var titleLines = [
      { cls: "am-name", segs: [{ text: "Khondoker" }] },
      { cls: "am-name", segs: [{ text: "Mustakim", cls: "accent" }] }
    ];
    var total = 0;
    var prepared = titleLines.map(function (line) {
      var start = total;
      var segs = line.segs.map(function (seg) {
        var segStart = total;
        total += seg.text.length;
        return { text: seg.text, cls: seg.cls, start: segStart };
      });
      return { cls: line.cls, segs: segs, start: start };
    });
    var make = function (tag, cls) {
      var el = document.createElement(tag);
      if (cls) el.className = cls;
      return el;
    };
    var wrap = make("span", "typed-wrap");
    wrap.setAttribute("aria-hidden", "true");
    var sizer = make("span", "typed-sizer");
    var live = make("span", "typed-title typed-live");
    var liveLines = [];
    var segNodes = [];
    prepared.forEach(function (line) {
      var sLine = make("span", line.cls);
      var lLine = make("span", line.cls);
      line.segs.forEach(function (seg) {
        var sSeg = make("span", seg.cls);
        sSeg.textContent = seg.text;
        sLine.appendChild(sSeg);
        var lSeg = make("span", seg.cls);
        var textNode = document.createTextNode("");
        lSeg.appendChild(textNode);
        lLine.appendChild(lSeg);
        segNodes.push({ node: textNode, text: seg.text, start: seg.start });
      });
      sizer.appendChild(sLine);
      live.appendChild(lLine);
      liveLines.push(lLine);
    });
    var cursor = make("span", "typed-cursor");
    cursor.appendChild(make("span", "typed-cursor-bar"));
    wrap.appendChild(sizer);
    wrap.appendChild(live);
    var label = make("span", "visually-hidden");
    label.textContent = "Khondoker Mustakim";
    title.textContent = "";
    title.appendChild(label);
    title.appendChild(wrap);

    var renderTitle = function (shown) {
      segNodes.forEach(function (seg) {
        var count = Math.max(0, Math.min(seg.text.length, shown - seg.start));
        seg.node.data = seg.text.slice(0, count);
      });
      var done = shown >= total;
      var cursorIndex = Math.max(0, Math.min(shown, total) - 1);
      var lineIndex = 0;
      prepared.forEach(function (line, index) {
        if (cursorIndex >= line.start) lineIndex = index;
      });
      var host = liveLines[lineIndex];
      if (cursor.parentNode !== host) host.appendChild(cursor);
      cursor.className = "typed-cursor" + (done ? " is-done" : "");
    };

    renderTitle(0);
    var shown = 0;
    var tick = 0;
    window.setTimeout(function () {
      tick = window.setInterval(function () {
        shown += 1;
        renderTitle(shown);
        if (shown >= total) window.clearInterval(tick);
      }, TYPE_STEP);
    }, TYPE_DELAY);
  }

  /* Scroll reveal. */
  var items = document.querySelectorAll("[data-reveal]");
  if (!("IntersectionObserver" in window)) {
    items.forEach(function (el) {
      el.classList.add("is-in");
    });
    return;
  }
  var observer = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (entry.isIntersecting) {
          entry.target.classList.add("is-in");
          observer.unobserve(entry.target);
        }
      });
    },
    { rootMargin: "0px 0px -8% 0px", threshold: 0.01 }
  );
  items.forEach(function (el) {
    observer.observe(el);
  });
})();
