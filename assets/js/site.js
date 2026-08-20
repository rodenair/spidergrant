/* Parker Access Co. — page behaviour.
   Everything here is an enhancement. With this file removed the site still
   reads, navigates, and submits nothing (which is all it ever did anyway). */
(function () {
  "use strict";

  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  /* ---- mobile navigation ----------------------------------------- */
  var nav = document.querySelector(".nav");
  var toggle = nav && nav.querySelector(".nav__toggle");

  if (nav && toggle) {
    var setOpen = function (open) {
      nav.setAttribute("data-open", String(open));
      toggle.setAttribute("aria-expanded", String(open));
    };
    toggle.addEventListener("click", function () {
      setOpen(nav.getAttribute("data-open") !== "true");
    });
    nav.addEventListener("click", function (e) {
      if (e.target.closest("a")) setOpen(false);
    });
    document.addEventListener("keydown", function (e) {
      if (e.key === "Escape" && nav.getAttribute("data-open") === "true") {
        setOpen(false);
        toggle.focus();
      }
    });
    document.addEventListener("click", function (e) {
      if (!nav.contains(e.target) && nav.getAttribute("data-open") === "true") setOpen(false);
    });
  }

  /* ---- the rope down the left margin ------------------------------ */
  var track = document.querySelector(".dropline-track");
  var rope = document.querySelector(".dropline");
  var descender = document.querySelector(".descender");
  var wide = window.matchMedia("(min-width: 81.25rem)");

  function anchors() {
    if (!rope || !track || !wide.matches) return;
    rope.querySelectorAll(".tick").forEach(function (t) { t.remove(); });
    var base = track.getBoundingClientRect().top + window.scrollY;

    track.querySelectorAll("section[id]").forEach(function (section) {
      var num = section.querySelector(".section__num");
      var tick = document.createElement("span");
      tick.className = "tick";
      if (num) tick.setAttribute("data-label", num.textContent.trim());
      if (section.classList.contains("section--dark")) tick.setAttribute("data-dark", "true");
      tick.style.top = Math.round(section.getBoundingClientRect().top + window.scrollY - base) + "px";
      rope.appendChild(tick);
    });
  }

  function ride() {
    if (!descender || !wide.matches || still) return;
    var vh = window.innerHeight;
    var span = document.documentElement.scrollHeight - vh;
    var progress = span > 0 ? Math.min(1, Math.max(0, window.scrollY / span)) : 0;
    descender.style.transform = "translateY(" + Math.round(vh * (0.13 + 0.68 * progress)) + "px)";

    // once the rope has scrolled off, so does the thing hanging on it
    var end = track.getBoundingClientRect().bottom;
    descender.style.opacity = end < vh * (0.13 + 0.68 * progress) + 24 ? "0" : "1";
  }

  var ticking = false;
  function onScroll() {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(function () { ride(); ticking = false; });
  }

  if (rope) {
    anchors();
    ride();
    window.addEventListener("scroll", onScroll, { passive: true });
    var resizeTimer;
    window.addEventListener("resize", function () {
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(function () { anchors(); ride(); }, 160);
    });
    window.addEventListener("load", function () { anchors(); ride(); });
  }

  /* ---- which section you're in ------------------------------------ */
  var links = Array.prototype.slice.call(document.querySelectorAll(".nav a"));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var here = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          if (a.getAttribute("href") === "#" + entry.target.id) a.setAttribute("aria-current", "true");
          else a.removeAttribute("aria-current");
        });
      });
    }, { rootMargin: "-25% 0px -65% 0px" });
    sections.forEach(function (s) { here.observe(s); });
  }

  /* ---- the estimator ---------------------------------------------- */
  /* Same arithmetic as the survey sheet: a drop is one full-height
     descent covering a strip about four metres wide. Cleaning is priced
     per storey-drop and gets cheaper per storey as the building gets
     taller, because the rigging is the expensive part and you only rig
     once. FISP is a fixed mobilisation plus a rate per drop. Repairs are
     not estimated at all — that is deliberate. */
  var est = document.getElementById("estimator");

  if (est) {
    var out = { figure: document.getElementById("est-figure"), detail: document.getElementById("est-detail") };
    var money = function (n) {
      return "$" + (Math.round(n / 100) * 100).toLocaleString("en-US");
    };

    var recalc = function () {
      var storeys = Math.min(110, Math.max(6, parseInt(est.storeys.value, 10) || 6));
      var elevations = parseInt(est.elevations.value, 10);
      var strips = parseInt(est.footprint.value, 10);
      var service = est.service.value;
      var drops = elevations * strips;

      if (service === "repair") {
        out.figure.textContent = "Survey first";
        out.detail.textContent = "We don't price repairs off a form. The roof survey is free and takes 45 minutes.";
        return;
      }

      var mid;
      if (service === "fisp") {
        mid = 2600 + drops * 95;
      } else {
        var efficiency = 1 - Math.min(0.45, Math.max(0, storeys - 10) * 0.006);
        mid = drops * storeys * 7.8 * efficiency;
      }
      mid = Math.max(850, mid);

      var days = Math.max(1, Math.round((drops * storeys) / 130));
      out.figure.textContent = money(mid * 0.87) + " – " + money(mid * 1.13);
      out.detail.textContent =
        drops + " drops · about " + days + " working day" + (days === 1 ? "" : "s") +
        " · one crew of three";
    };

    est.addEventListener("input", recalc);
    est.addEventListener("change", recalc);
    est.addEventListener("submit", function (e) { e.preventDefault(); });
    recalc();
  }

  /* ---- survey form ------------------------------------------------- */
  var form = document.getElementById("survey-form");

  if (form) {
    var status = document.getElementById("form-status");
    var message = function (field) {
      if (field.validity.valueMissing) return "We need this one.";
      if (field.type === "email") return "That address doesn't look right.";
      return "Please check this field.";
    };

    var mark = function (field) {
      var slot = form.querySelector('[data-error-for="' + field.id + '"]');
      var ok = field.checkValidity();
      field.setAttribute("aria-invalid", ok ? "false" : "true");
      if (slot) slot.textContent = ok ? "" : message(field);
      return ok;
    };

    form.querySelectorAll("[required]").forEach(function (field) {
      field.addEventListener("blur", function () { mark(field); });
      field.addEventListener("input", function () {
        if (field.getAttribute("aria-invalid") === "true") mark(field);
      });
    });

    form.addEventListener("submit", function (e) {
      e.preventDefault();
      var bad = null;
      form.querySelectorAll("[required]").forEach(function (field) {
        if (!mark(field) && !bad) bad = field;
      });

      if (bad) {
        status.setAttribute("data-state", "error");
        status.innerHTML = "<b>Not sent.</b> Two or three details are missing — they're marked in red above.";
        bad.focus();
        return;
      }

      status.setAttribute("data-state", "ok");
      status.innerHTML =
        "<b>Thank you — we'd normally have this in the diary by now.</b>" +
        "This page is a design demonstration, so nothing was actually sent and " +
        "no details were stored. On the real thing you'd get a reply from May " +
        "within one working day, and a surveyor on your roof inside a fortnight.";
      form.reset();
    });
  }

  /* ---- one restrained reveal --------------------------------------- */
  if (!still && "IntersectionObserver" in window) {
    var risers = document.querySelectorAll(
      ".section__head, .services > li, .method > li, .quote, .crew > li, .estimator, .pricing, .table-wrap, .survey__intro, .survey__form"
    );
    var rise = new IntersectionObserver(function (entries, self) {
      entries.forEach(function (entry, i) {
        if (!entry.isIntersecting) return;
        setTimeout(function () { entry.target.classList.add("in"); }, Math.min(i, 5) * 55);
        self.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -6% 0px", threshold: 0.04 });

    risers.forEach(function (el) { el.classList.add("rise"); rise.observe(el); });
  }
})();
