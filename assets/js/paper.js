/* Page furniture: the edition switch, a sortable ledger, section marking,
   and one restrained reveal. Everything here is an enhancement — the page
   is complete and readable with this file removed. */
(function () {
  "use strict";

  var root = document.documentElement;

  /* ---- edition switch -------------------------------------------- */
  var toggle = document.getElementById("edition-toggle");
  var themeMeta = document.querySelector('meta[name="theme-color"]');

  function setEdition(edition, remember) {
    root.setAttribute("data-edition", edition);
    if (toggle) toggle.setAttribute("aria-pressed", String(edition === "late"));
    if (themeMeta) themeMeta.setAttribute("content", edition === "late" ? "#14120f" : "#f2ece0");
    if (remember) {
      try { localStorage.setItem("twelve-cents:edition", edition); } catch (e) { /* private mode */ }
    }
    document.dispatchEvent(new CustomEvent("edition:change", { detail: { edition: edition } }));
  }

  setEdition(root.getAttribute("data-edition") || "day", false);

  if (toggle) {
    toggle.addEventListener("click", function () {
      setEdition(root.getAttribute("data-edition") === "late" ? "day" : "late", true);
    });
  }

  /* ---- the ledger, sortable -------------------------------------- */
  var body = document.getElementById("ledger-body");
  var state = document.getElementById("sort-state");
  var live = document.getElementById("sort-live");

  if (body) {
    var heads = body.closest("table").querySelectorAll("thead th");
    var collator = new Intl.Collator("en", { sensitivity: "base" });

    var value = function (row, key, cell) {
      if (key === "order") return Number(row.getAttribute("data-order"));
      if (key === "date") return row.getAttribute("data-date");
      return row.cells[cell].textContent.trim();
    };

    heads.forEach(function (th, cell) {
      var button = th.querySelector("button");
      if (!button) return;

      button.addEventListener("click", function () {
        var key = button.getAttribute("data-key");
        var current = th.getAttribute("aria-sort");
        var dir = current === "ascending" ? -1 : 1;

        heads.forEach(function (other) { other.removeAttribute("aria-sort"); });
        th.setAttribute("aria-sort", dir === 1 ? "ascending" : "descending");

        var rows = Array.prototype.slice.call(body.rows);
        rows.sort(function (a, b) {
          var x = value(a, key, cell), y = value(b, key, cell);
          if (typeof x === "number") return (x - y) * dir;
          return collator.compare(x, y) * dir;
        });
        rows.forEach(function (row) { body.appendChild(row); });

        var label = button.textContent.trim().toLowerCase();
        if (state) state.textContent = label + (dir === 1 ? "" : ", reversed");
        if (live) live.textContent = "Sorted by " + label + ", " + (dir === 1 ? "ascending" : "descending") + ".";
      });
    });
  }

  /* ---- which chapter you are standing in ------------------------- */
  var links = Array.prototype.slice.call(document.querySelectorAll(".index a"));
  var sections = links
    .map(function (a) { return document.querySelector(a.getAttribute("href")); })
    .filter(Boolean);

  if ("IntersectionObserver" in window && sections.length) {
    var mark = new IntersectionObserver(function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        links.forEach(function (a) {
          var on = a.getAttribute("href") === "#" + entry.target.id;
          if (on) { a.setAttribute("aria-current", "true"); }
          else { a.removeAttribute("aria-current"); }
        });
      });
    }, { rootMargin: "-30% 0px -60% 0px" });
    sections.forEach(function (section) { mark.observe(section); });
  }

  /* ---- ink settling ---------------------------------------------- */
  var still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  if (!still && "IntersectionObserver" in window) {
    var targets = document.querySelectorAll(
      ".chapter__head, .standfirst, .columns, .margin-note, .grid__split, .table-scroll, .chron li, .bullpen li, .swatches li"
    );
    var settle = new IntersectionObserver(function (entries, self) {
      entries.forEach(function (entry, i) {
        if (!entry.isIntersecting) return;
        var delay = Math.min(i, 6) * 45;
        setTimeout(function () { entry.target.classList.add("is-in"); }, delay);
        self.unobserve(entry.target);
      });
    }, { rootMargin: "0px 0px -8% 0px", threshold: 0.05 });

    targets.forEach(function (el) {
      el.classList.add("reveal");
      settle.observe(el);
    });
  }
})();
