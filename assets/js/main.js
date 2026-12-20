(function () {
  "use strict";

  var doc = document;
  var reduceMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  var hoverFine = window.matchMedia && window.matchMedia("(hover: hover)").matches;

  function $(sel, ctx) { return (ctx || doc).querySelector(sel); }
  function $$(sel, ctx) { return Array.prototype.slice.call((ctx || doc).querySelectorAll(sel)); }

  /* ---------------- Page loader (yin-yang) ---------------- */
  var loader = $("#site-loader");
  if (loader) {
    var minDelay = reduceMotion ? 100 : 450;
    var loaderStart = Date.now();
    var loaderDone = false;
    var hideLoader = function () {
      if (loaderDone) return;
      loaderDone = true;
      loader.classList.add("is-hidden");
      setTimeout(function () {
        if (loader && loader.parentNode) loader.parentNode.removeChild(loader);
      }, 450);
    };
    window.addEventListener("load", function () {
      var wait = Math.max(0, minDelay - (Date.now() - loaderStart));
      setTimeout(hideLoader, wait);
    });
    /* fallback in case load never fires cleanly */
    setTimeout(hideLoader, 3000);
  }

  /* ---------------- Header: scroll state, progress bar, back-to-top ---------------- */
  var header = $("#site-header");
  var progressBar = $("#scroll-progress-bar");
  var toTop = $("#to-top");
  var ticking = false;

  function onScroll() {
    ticking = false;
    var y = window.pageYOffset || doc.documentElement.scrollTop || 0;
    var max = doc.documentElement.scrollHeight - window.innerHeight;
    if (progressBar) {
      progressBar.style.width = (max > 0 ? Math.min(1, Math.max(0, y / max)) * 100 : 0).toFixed(2) + "%";
    }
    if (header) header.classList.toggle("is-scrolled", y > 8);
    if (toTop) toTop.classList.toggle("is-visible", y > 640);
  }

  window.addEventListener("scroll", function () {
    if (!ticking) {
      ticking = true;
      window.requestAnimationFrame(onScroll);
    }
  }, { passive: true });
  window.addEventListener("resize", onScroll);
  onScroll();

  if (toTop) {
    toTop.addEventListener("click", function () {
      window.scrollTo({ top: 0, behavior: reduceMotion ? "auto" : "smooth" });
    });
  }

  /* ---------------- Mobile navigation ---------------- */
  var navToggle = $("#nav-toggle");
  var navMenu = $("#nav-menu");
  var mobileQuery = window.matchMedia("(max-width: 900px)");

  function setNav(open) {
    if (!navToggle || !navMenu) return;
    navMenu.classList.toggle("is-open", open);
    navToggle.setAttribute("aria-expanded", open ? "true" : "false");
    navToggle.setAttribute("aria-label", open ? "Close menu" : "Open menu");
  }

  if (navToggle && navMenu) {
    navToggle.addEventListener("click", function () {
      setNav(!navMenu.classList.contains("is-open"));
    });
    $$("a", navMenu).forEach(function (link) {
      link.addEventListener("click", function () { setNav(false); });
    });
    doc.addEventListener("click", function (e) {
      if (!navMenu.classList.contains("is-open")) return;
      if (navMenu.contains(e.target) || navToggle.contains(e.target)) return;
      setNav(false);
    });
    var onBreakpoint = function () { if (!mobileQuery.matches) setNav(false); };
    if (mobileQuery.addEventListener) mobileQuery.addEventListener("change", onBreakpoint);
    else if (mobileQuery.addListener) mobileQuery.addListener(onBreakpoint);
  }

  /* ---------------- Typewriter (home page status line) ---------------- */
  var typeEl = $("#typeline-text");
  if (typeEl) {
    var phrases = [
      "triaging alerts...",
      "writing CTF writeups...",
      "learning DFIR...",
      "reading Windows event logs...",
      "leading NovaRun..."
    ];

    if (reduceMotion) {
      typeEl.textContent = phrases[0];
    } else {
      var pi = 0, ci = 0, deleting = false;

      var tick = function () {
        var current = phrases[pi];
        if (!deleting) {
          ci++;
          typeEl.textContent = current.slice(0, ci);
          if (ci === current.length) {
            deleting = true;
            setTimeout(tick, 1500);
            return;
          }
          setTimeout(tick, 45);
        } else {
          ci--;
          typeEl.textContent = current.slice(0, ci);
          if (ci === 0) {
            deleting = false;
            pi = (pi + 1) % phrases.length;
            setTimeout(tick, 280);
            return;
          }
          setTimeout(tick, 20);
        }
      };
      setTimeout(tick, 450);
    }
  }

  /* ---------------- Scroll reveal (cleans up after itself) ---------------- */
  var revealTargets = $$(
    ".exhibit-card, .repo-row, .log-row, .pill-group, .award-card, .exhibit-pending, .block-head, .page-hero__stats, .post-nav__item, .contact-card"
  );

  var revealIndex = 0;
  if (!reduceMotion && "IntersectionObserver" in window && revealTargets.length) {
    var revealObserver = new IntersectionObserver(
      function (entries) {
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var el = entry.target;
          var delay = parseInt(el.style.getPropertyValue("--d"), 10) || 0;
          el.classList.add("is-visible");
          revealObserver.unobserve(el);
          setTimeout(function () {
            el.classList.remove("reveal", "is-visible");
            el.style.removeProperty("--d");
          }, 760 + delay);
        });
      },
      { threshold: 0.08, rootMargin: "0px 0px -36px 0px" }
    );

    revealTargets.forEach(function (el) {
      /* stagger items inside the same grid/list */
      var d = (revealIndex % 6) * 65;
      revealIndex++;
      el.style.setProperty("--d", d + "ms");
      el.classList.add("reveal");
      revealObserver.observe(el);
    });
  }

  /* ---------------- Card spotlight (exhibit + award cards) ---------------- */
  if (hoverFine && !reduceMotion) {
    $$(".exhibit-card, .award-card").forEach(function (card) {
      card.addEventListener("pointermove", function (e) {
        if (e.pointerType === "touch") return;
        var r = card.getBoundingClientRect();
        card.style.setProperty("--mx", (((e.clientX - r.left) / r.width) * 100).toFixed(1) + "%");
        card.style.setProperty("--my", (((e.clientY - r.top) / r.height) * 100).toFixed(1) + "%");
      });
    });
  }

  /* ---------------- Case Log filter ---------------- */
  var filterBar = $("[data-filter-bar]");
  var logList = $("#log-list");
  if (filterBar && logList) {
    var logRows = $$(".log-row", logList);
    var filterButtons = $$(".filter-btn", filterBar);
    var filterStatus = $("#filter-status");
    var filterStatusTag = $("#filter-status-tag");
    var filterClear = $("#filter-clear");
    var emptyState = $("#log-empty");
    var presetFilters = ["all", "writeup", "note"];

    var applyFilter = function (value, updateUrl) {
      var active = value;
      var visible = 0;

      logRows.forEach(function (row) {
        var tags = (row.getAttribute("data-tags") || "").toLowerCase().split(/\s+/);
        var show = active === "all" || tags.indexOf(active.toLowerCase()) !== -1;
        row.classList.toggle("is-hidden", !show);
        if (show) visible++;
      });

      filterButtons.forEach(function (btn) {
        var isActive = btn.getAttribute("data-filter") === active;
        btn.classList.toggle("is-active", isActive);
        btn.setAttribute("aria-pressed", isActive ? "true" : "false");
      });

      var isPreset = presetFilters.indexOf(active) !== -1;
      if (filterStatus && filterStatusTag) {
        if (!isPreset) {
          filterStatusTag.textContent = "#" + active;
          filterStatus.hidden = false;
        } else {
          filterStatus.hidden = true;
        }
      }
      if (emptyState) emptyState.hidden = visible !== 0;

      if (updateUrl && window.history && window.history.replaceState) {
        var url = new URL(window.location.href);
        if (active === "all") url.searchParams.delete("tag");
        else url.searchParams.set("tag", active);
        window.history.replaceState({}, "", url.pathname + url.search + url.hash);
      }
    };

    filterButtons.forEach(function (btn) {
      btn.addEventListener("click", function () {
        applyFilter(btn.getAttribute("data-filter"), true);
      });
    });

    if (filterClear) {
      filterClear.addEventListener("click", function () {
        applyFilter("all", true);
      });
    }

    var initialTag = null;
    try { initialTag = new URLSearchParams(window.location.search).get("tag"); } catch (err) { initialTag = null; }
    if (initialTag) applyFilter(initialTag.trim().toLowerCase(), false);
    else applyFilter("all", false);
  }

  /* ---------------- Post content helpers: code blocks + tables ---------------- */
  var postContent = $(".post-content");
  if (postContent) {
    var copyText = function (text) {
      var legacyCopy = function () {
        return new Promise(function (resolve, reject) {
          var ta = doc.createElement("textarea");
          ta.value = text;
          ta.setAttribute("readonly", "");
          ta.style.position = "fixed";
          ta.style.top = "-1000px";
          ta.style.opacity = "0";
          doc.body.appendChild(ta);
          ta.select();
          try {
            if (doc.execCommand("copy")) resolve(); else reject(new Error("copy failed"));
          } catch (err) {
            reject(err);
          }
          doc.body.removeChild(ta);
        });
      };
      if (navigator.clipboard && window.isSecureContext) {
        return navigator.clipboard.writeText(text).catch(legacyCopy);
      }
      return legacyCopy();
    };

    $$("pre", postContent).forEach(function (pre) {
      /* Rouge wraps code in <div class="highlight"><pre class="highlight">… —
         grab the wrapper, not the <pre> itself (it also carries .highlight). */
      var host = pre;
      if (pre.parentNode && pre.parentNode.classList && pre.parentNode.classList.contains("highlight")) {
        host = pre.parentNode;
      }
      var parent = host.parentNode;
      var lang = "code";
      if (parent && parent.className) {
        var m = String(parent.className).match(/language-([\w+#-]+)/);
        if (m) lang = m[1];
      }

      var wrap = doc.createElement("div");
      wrap.className = "code-block";

      var bar = doc.createElement("div");
      bar.className = "code-block__bar";

      var langEl = doc.createElement("span");
      langEl.className = "code-block__lang";
      langEl.textContent = lang;

      var btn = doc.createElement("button");
      btn.type = "button";
      btn.className = "copy-btn";
      btn.textContent = "Copy";
      btn.setAttribute("aria-label", "Copy code to clipboard");

      bar.appendChild(langEl);
      bar.appendChild(btn);

      parent.insertBefore(wrap, host);
      wrap.appendChild(bar);
      wrap.appendChild(host);

      var resetTimer = null;
      btn.addEventListener("click", function () {
        var text = (pre.innerText || pre.textContent || "").replace(/\n$/, "");
        copyText(text).then(function () {
          btn.textContent = "Copied ✓";
          btn.classList.add("is-copied");
        }, function () {
          btn.textContent = "Copy failed";
        });
        clearTimeout(resetTimer);
        resetTimer = setTimeout(function () {
          btn.textContent = "Copy";
          btn.classList.remove("is-copied");
        }, 1800);
      });
    });

    $$("table", postContent).forEach(function (table) {
      if (table.parentNode && table.parentNode.classList && table.parentNode.classList.contains("table-wrap")) return;
      var tw = doc.createElement("div");
      tw.className = "table-wrap";
      table.parentNode.insertBefore(tw, table);
      tw.appendChild(table);
    });
  }

  /* ---------------- Lightbox (certificates + post images) ---------------- */
  var lightbox = null;
  var lastFocus = null;
  var closeTimer = null;

  function ensureLightbox() {
    if (lightbox) return lightbox;
    lightbox = doc.createElement("div");
    lightbox.className = "lightbox";
    lightbox.hidden = true;
    lightbox.setAttribute("role", "dialog");
    lightbox.setAttribute("aria-modal", "true");
    lightbox.setAttribute("aria-label", "Evidence viewer");
    lightbox.innerHTML =
      '<div class="lightbox__dialog" role="document">' +
        '<div class="lightbox__bar">' +
          '<span class="lightbox__title"></span>' +
          '<div class="lightbox__actions">' +
            '<a class="lightbox__btn lightbox__btn--open" target="_blank" rel="noopener">Open in new tab ↗</a>' +
            '<button type="button" class="lightbox__btn lightbox__btn--close" aria-label="Close viewer">Close ✕</button>' +
          '</div>' +
        '</div>' +
        '<div class="lightbox__body"></div>' +
      '</div>';
    doc.body.appendChild(lightbox);

    lightbox.addEventListener("click", function (e) {
      if (e.target === lightbox) closeLightbox();
    });
    $(".lightbox__btn--close", lightbox).addEventListener("click", closeLightbox);
    lightbox.addEventListener("keydown", function (e) {
      if (e.key !== "Tab") return;
      var focusables = $$('a[href], button:not([disabled]), iframe', lightbox);
      if (!focusables.length) return;
      var first = focusables[0];
      var last = focusables[focusables.length - 1];
      if (e.shiftKey && doc.activeElement === first) { e.preventDefault(); last.focus(); }
      else if (!e.shiftKey && doc.activeElement === last) { e.preventDefault(); first.focus(); }
    });
    return lightbox;
  }

  function openLightbox(opts) {
    var lb = ensureLightbox();
    clearTimeout(closeTimer);
    lastFocus = doc.activeElement;

    $(".lightbox__title", lb).textContent = opts.title || "Evidence";
    $(".lightbox__btn--open", lb).setAttribute("href", opts.src);

    var body = $(".lightbox__body", lb);
    body.innerHTML = "";
    if (opts.type === "pdf") {
      var frame = doc.createElement("iframe");
      frame.src = opts.src;
      frame.title = opts.title || "PDF document";
      body.appendChild(frame);
    } else {
      var img = doc.createElement("img");
      img.src = opts.src;
      img.alt = opts.title || "";
      body.appendChild(img);
    }

    lb.hidden = false;
    doc.body.classList.add("lightbox-open");
    window.requestAnimationFrame(function () {
      window.requestAnimationFrame(function () { lb.classList.add("is-open"); });
    });
    var closeBtn = $(".lightbox__btn--close", lb);
    if (closeBtn) closeBtn.focus();
  }

  function closeLightbox() {
    if (!lightbox || lightbox.hidden) return;
    lightbox.classList.remove("is-open");
    doc.body.classList.remove("lightbox-open");
    closeTimer = setTimeout(function () {
      if (!lightbox) return;
      lightbox.hidden = true;
      var body = $(".lightbox__body", lightbox);
      if (body) body.innerHTML = "";
    }, reduceMotion ? 0 : 260);
    if (lastFocus && typeof lastFocus.focus === "function") lastFocus.focus();
  }

  doc.addEventListener("click", function (e) {
    var t = e.target;
    if (!t || t.nodeType !== 1) return;

    var trigger = t.closest("[data-lightbox]");
    if (trigger) {
      e.preventDefault();
      openLightbox({
        src: trigger.getAttribute("data-src"),
        type: trigger.getAttribute("data-type") || "image",
        title: trigger.getAttribute("data-title") || ""
      });
      return;
    }

    if (t.tagName === "IMG" && t.closest(".post-content") && !t.closest("a")) {
      openLightbox({
        src: t.currentSrc || t.src,
        type: "image",
        title: t.alt || "Evidence image"
      });
    }
  });

  doc.addEventListener("keydown", function (e) {
    if (e.key === "Escape") {
      closeLightbox();
      setNav(false);
    }
  });
})();
