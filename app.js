(function () {
  "use strict";

  var DATA = window.PLANNER || {};
  var DOW = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
  var MONTHS = ["January", "February", "March", "April", "May", "June",
    "July", "August", "September", "October", "November", "December"];
  var STATUS_LABEL = { confirmed: "Confirmed", proposed: "Proposed", original: "Original plan", moved: "Moved" };
  var TYPE_ORDER = { video: 0, film: 1, series: 2, event: 3 };

  // ---------- Saved settings (localStorage) ----------
  var store = {
    get: function (k, d) {
      try { var v = localStorage.getItem("planner." + k); return v === null ? d : JSON.parse(v); }
      catch (e) { return d; }
    },
    set: function (k, v) { try { localStorage.setItem("planner." + k, JSON.stringify(v)); } catch (e) {} }
  };
  var state = {
    view: store.get("view", "week"),
    releases: store.get("releases", true),
    events: store.get("events", true),
    editable: false
  };

  // ---------- Dates ----------
  function pad(n) { return (n < 10 ? "0" : "") + n; }
  function keyOf(d) { return d.getFullYear() + "-" + pad(d.getMonth() + 1) + "-" + pad(d.getDate()); }
  function parse(k) { var p = k.split("-"); return new Date(+p[0], +p[1] - 1, +p[2]); }
  function dowIndex(d) { return (d.getDay() + 6) % 7; } // Monday = 0
  function pretty(k) {
    if (!k) return "Backlog (no date)";
    var d = parse(k);
    return DOW[dowIndex(d)] + " " + MONTHS[d.getMonth()].slice(0, 3) + " " + d.getDate() + ", " + d.getFullYear();
  }
  var todayKey = keyOf(new Date());
  // Online copy (e.g. GitHub Pages): no local server, so always read-only.
  var ONLINE = /^https?:$/.test(location.protocol) && !/^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname);

  // ---------- Normalise data ----------
  var ALL = [];
  function collect() {
    var items = [];
    (DATA.videos || []).forEach(function (v) {
      items.push({ type: "video", id: v.id, date: v.date, title: v.title, status: v.status || "proposed", score: v.score, note: v.note, instructions: v.instructions });
    });
    (DATA.films || []).forEach(function (f) {
      items.push({ type: "film", date: f.date, title: f.title, note: f.note, source: f.source, updated: f.updated });
    });
    (DATA.series || []).forEach(function (s) {
      items.push({ type: "series", date: s.date, title: s.title, platform: s.platform, note: s.note, source: s.source, updated: s.updated });
    });
    (DATA.events || []).forEach(function (e) {
      items.push({ type: "event", date: e.date, title: e.title, note: e.note, source: e.source, updated: e.updated });
    });
    ALL = items;
  }
  function findVideo(id) {
    for (var i = 0; i < ALL.length; i++) if (ALL[i].type === "video" && ALL[i].id === id) return ALL[i];
    return null;
  }

  function visible(item) {
    if (item.type === "film" || item.type === "series") return state.releases;
    if (item.type === "event") return state.events;
    return true;
  }

  function byDay() {
    var map = {};
    ALL.forEach(function (it) {
      if (!it.date || !visible(it)) return;
      (map[it.date] = map[it.date] || []).push(it);
    });
    Object.keys(map).forEach(function (k) {
      map[k].sort(function (a, b) { return TYPE_ORDER[a.type] - TYPE_ORDER[b.type]; });
    });
    return map;
  }

  // Months to show: earliest to latest dated item (all data), always including this month.
  function monthRange() {
    var keys = ALL.filter(function (i) { return i.date; }).map(function (i) { return i.date; });
    keys.push(todayKey);
    keys.sort();
    var first = parse(keys[0]), last = parse(keys[keys.length - 1]);
    var out = [];
    var cur = new Date(first.getFullYear(), first.getMonth(), 1);
    while (cur <= last) {
      out.push({ y: cur.getFullYear(), m: cur.getMonth() });
      cur = new Date(cur.getFullYear(), cur.getMonth() + 1, 1);
    }
    return out;
  }

  // ---------- Rendering helpers ----------
  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function scoreClass(s) { return s >= 8 ? "hi" : s >= 6 ? "mid" : "lo"; }
  function hasScore(it) { return typeof it.score === "number" && !isNaN(it.score); }

  var chipItems = new WeakMap();

  function chip(it) {
    var cls = "chip " + it.type + (it.type === "video" ? " video-" + it.status : "");
    var c = el(it.source ? "a" : "div", cls);
    if (it.source) { c.href = it.source; c.target = "_blank"; c.rel = "noopener noreferrer"; }
    chipItems.set(c, it);

    if (it.type === "video") {
      c.dataset.id = it.id;
      if (state.editable) c.draggable = true;
      var tag = el("span", "tag", STATUS_LABEL[it.status] || it.status);
      if (it.status === "proposed" && hasScore(it)) {
        tag.appendChild(el("span", "score " + scoreClass(it.score), it.score + "/10"));
      }
      c.appendChild(tag);
    } else if (it.type !== "event") {
      c.appendChild(el("span", "tag", it.type));
    }
    c.appendChild(document.createTextNode(it.title));
    var note = it.type === "series" ? [it.platform, it.note].filter(Boolean).join(" · ") : it.note;
    if (note) c.appendChild(el("span", "note", note));
    return c;
  }

  function monthHeader(y, m, days) {
    var h = el("h2", null, MONTHS[m] + " " + y);
    var n = 0;
    Object.keys(days).forEach(function (k) {
      var d = parse(k);
      if (d.getFullYear() === y && d.getMonth() === m) {
        n += days[k].filter(function (i) { return i.type === "video"; }).length;
      }
    });
    h.appendChild(el("span", "count", n + (n === 1 ? " video" : " videos")));
    return h;
  }

  // ---------- Week view ----------
  function renderWeeks(root, months, days) {
    months.forEach(function (mo) {
      var sec = el("section", "month");
      sec.appendChild(monthHeader(mo.y, mo.m, days));

      var wrap = el("div", "grid-wrap");
      var grid = el("div", "grid");
      DOW.forEach(function (d) { grid.appendChild(el("div", "dow", d)); });

      var first = new Date(mo.y, mo.m, 1);
      var count = new Date(mo.y, mo.m + 1, 0).getDate();
      var lead = dowIndex(first);
      for (var i = 0; i < lead; i++) grid.appendChild(el("div", "cell blank"));

      for (var day = 1; day <= count; day++) {
        var d = new Date(mo.y, mo.m, day);
        var k = keyOf(d);
        var cell = el("div", "cell");
        cell.id = "d-" + k;
        cell.dataset.date = k;
        if (k === todayKey) cell.classList.add("today");
        if (dowIndex(d) >= 5) cell.classList.add("weekend");
        cell.appendChild(el("div", "num", String(day)));
        (days[k] || []).forEach(function (it) { cell.appendChild(chip(it)); });
        grid.appendChild(cell);
      }
      var tail = (7 - ((lead + count) % 7)) % 7;
      for (var j = 0; j < tail; j++) grid.appendChild(el("div", "cell blank"));

      wrap.appendChild(grid);
      sec.appendChild(wrap);
      root.appendChild(sec);
    });
  }

  // ---------- List view ----------
  function renderList(root, months, days) {
    months.forEach(function (mo) {
      var sec = el("section", "month");
      sec.appendChild(monthHeader(mo.y, mo.m, days));
      var list = el("div", "list");
      var count = new Date(mo.y, mo.m + 1, 0).getDate();

      for (var day = 1; day <= count; day++) {
        var d = new Date(mo.y, mo.m, day);
        var k = keyOf(d);
        var its = days[k] || [];
        var row = el("div", "row");
        row.id = "d-" + k;
        row.dataset.date = k;
        if (!its.length) row.classList.add("empty");
        if (dowIndex(d) === 0 && day !== 1) row.classList.add("weekstart");
        if (k === todayKey) row.classList.add("today");

        var when = el("div", "when", DOW[dowIndex(d)]);
        when.appendChild(el("b", null, MONTHS[mo.m].slice(0, 3) + " " + day));
        row.appendChild(when);

        var box = el("div", "items");
        its.forEach(function (it) { box.appendChild(chip(it)); });
        row.appendChild(box);
        list.appendChild(row);
      }
      sec.appendChild(list);
      root.appendChild(sec);
    });
  }

  // ---------- Backlog ----------
  function renderBacklog() {
    var root = document.getElementById("backlog");
    root.innerHTML = "";
    var items = ALL.filter(function (i) { return i.type === "video" && !i.date; });
    if (!items.length && !state.editable) return;
    root.appendChild(el("h2", null, "Backlog: no date yet (" + items.length + ")"));
    var box = el("div", "items");
    box.dataset.date = "";
    items.forEach(function (it) { box.appendChild(chip(it)); });
    if (!items.length) box.appendChild(el("span", "empty-hint", "Drop a video here to unschedule it."));
    root.appendChild(box);
  }

  // ---------- Main render ----------
  function render() {
    hideTip();
    document.body.classList.toggle("show-releases", state.releases);
    document.body.classList.toggle("show-events", state.events);
    document.body.classList.toggle("editable", state.editable);
    document.querySelectorAll(".seg button").forEach(function (b) {
      b.setAttribute("aria-checked", String(b.dataset.view === state.view));
    });
    document.getElementById("sw-releases").checked = state.releases;
    document.getElementById("sw-events").checked = state.events;

    var mode = document.getElementById("mode");
    mode.className = "mode" + (state.editable ? " on" : "");
    mode.textContent = state.editable ? "Editing on: saves to videos.js" : ONLINE ? "Online copy: read-only" : "Read-only";
    mode.title = state.editable ? "Right-click a video for actions, or drag it to another day."
      : ONLINE ? "This is the published copy. Edit on your computer with start.cmd, then commit and push."
      : "To edit, double-click planner/start.cmd and use the page it opens.";

    var root = document.getElementById("calendar");
    root.innerHTML = "";
    var months = monthRange();
    var days = byDay();
    if (state.view === "list") renderList(root, months, days);
    else renderWeeks(root, months, days);
    renderBacklog();
  }

  function scrollToToday(smooth) {
    var t = document.getElementById("d-" + todayKey);
    if (t) t.scrollIntoView({ behavior: smooth ? "smooth" : "auto", block: "center" });
  }

  // ---------- Toast ----------
  var toastTimer;
  function toast(msg, isErr) {
    var t = document.getElementById("toast");
    t.textContent = msg;
    t.className = "toast" + (isErr ? " err" : "");
    t.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.hidden = true; }, isErr ? 5000 : 2200);
  }

  // ---------- Saving (local server) ----------
  function save(op, okMsg) {
    return fetch("/api/videos", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(op)
    }).then(function (r) {
      return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || r.statusText); return j; });
    }).then(function (j) {
      DATA.videos = j.videos;
      collect();
      render();
      toast(okMsg);
    }).catch(function (e) {
      toast("Not saved: " + e.message, true);
    });
  }

  function moveVideo(id, date) {
    var v = findVideo(id);
    if (!v || v.date === date) return;
    save({ op: "move", id: id, date: date }, "Moved to " + pretty(date));
  }

  // ---------- Tooltip ----------
  var tip = document.getElementById("tip");
  function hideTip() { tip.hidden = true; }

  function showTip(it, x, y) {
    tip.innerHTML = "";
    tip.appendChild(el("div", "t-title", it.title));

    var meta;
    if (it.type === "video") meta = (STATUS_LABEL[it.status] || it.status) + " · " + pretty(it.date);
    else if (it.type === "series") meta = "Series" + (it.platform ? " · " + it.platform : "") + " · " + pretty(it.date);
    else meta = (it.type === "film" ? "Film" : "Event") + " · " + pretty(it.date);
    tip.appendChild(el("div", "t-meta", meta));

    if (hasScore(it)) {
      var row = el("div", "t-score", "Score " + it.score + "/10");
      var bar = el("div", "t-bar");
      var fill = el("span");
      fill.style.width = Math.max(0, Math.min(10, it.score)) * 10 + "%";
      fill.style.background = it.score >= 8 ? "#2e9e5b" : it.score >= 6 ? "#c77a12" : "#d0453a";
      bar.appendChild(fill);
      row.appendChild(bar);
      tip.appendChild(row);
    }
    if (it.note) tip.appendChild(el("div", "t-note", it.note));
    if (it.instructions) tip.appendChild(el("div", "t-instr", "Prompt instructions: " + it.instructions));
    if (it.source) {
      var host = it.source;
      try { host = new URL(it.source).hostname.replace(/^www\./, ""); } catch (e) {}
      tip.appendChild(el("div", "t-src", "Source: " + host + (it.updated ? " · checked " + it.updated : "") + " (click to open)"));
    }
    if (it.type === "video") {
      tip.appendChild(el("div", "t-hint", state.editable
        ? "Right-click for actions · drag to move"
        : "Read-only. Open with start.cmd to edit"));
    }
    tip.hidden = false;
    placeTip(x, y);
  }

  function placeTip(x, y) {
    var pad = 14, w = tip.offsetWidth, h = tip.offsetHeight;
    var left = x + pad, top = y + pad;
    if (left + w > window.innerWidth - 8) left = x - w - pad;
    if (top + h > window.innerHeight - 8) top = y - h - pad;
    tip.style.left = Math.max(8, left) + "px";
    tip.style.top = Math.max(8, top) + "px";
  }

  var hoverChip = null;
  function onPointer(e) {
    if (!ctx.hidden || document.body.classList.contains("is-dragging")) return;
    var c = e.target.closest && e.target.closest(".chip");
    if (!c) { hoverChip = null; hideTip(); return; }
    if (c !== hoverChip || tip.hidden) {
      hoverChip = c;
      var it = chipItems.get(c);
      if (it) showTip(it, e.clientX, e.clientY);
    } else {
      placeTip(e.clientX, e.clientY);
    }
  }
  document.addEventListener("mouseover", onPointer);
  document.addEventListener("mousemove", onPointer);
  window.addEventListener("scroll", function () { hideTip(); hoverChip = null; }, true);

  // ---------- Context menu ----------
  var ctx = document.getElementById("ctx");
  function closeMenu() { ctx.hidden = true; ctx.innerHTML = ""; }

  function menuItem(icon, label, onClick, extraCls) {
    var b = el("button", "item" + (extraCls ? " " + extraCls : ""));
    b.type = "button";
    b.setAttribute("role", "menuitem");
    b.appendChild(el("span", "ico", icon));
    b.appendChild(el("span", null, label));
    b.addEventListener("click", onClick);
    return b;
  }

  function openMenu(it, x, y) {
    hideTip();
    ctx.innerHTML = "";
    ctx.appendChild(el("div", "c-title", it.title));

    ctx.appendChild(menuItem("⧉", "Copy prompt", function () {
      closeMenu();
      copyText(fillPrompt(it)).then(function () {
        toast("Prompt copied. Paste it into a new chat.");
      }, function () { toast("Could not copy. Use Prompt with instructions and copy by hand.", true); });
    }));
    ctx.appendChild(menuItem("✎", "Prompt with instructions…", function () {
      closeMenu();
      openVideoPrompt(it);
    }));
    ctx.appendChild(el("hr"));

    if (!state.editable) {
      var off = el("div", "c-off");
      off.innerHTML = ONLINE
        ? "This is the published copy (read-only).<br>Edit on your computer with <code>start.cmd</code>, then commit and push."
        : "Editing needs the planner server.<br>Double-click <code>planner/start.cmd</code>, then use the page it opens.";
      ctx.appendChild(off);
    } else {
      if (it.status !== "confirmed") {
        ctx.appendChild(menuItem("✓", "Confirm", function () {
          closeMenu();
          save({ op: "status", id: it.id, status: "confirmed" }, "Confirmed: " + it.title);
        }));
      } else {
        ctx.appendChild(menuItem("↺", "Back to proposed", function () {
          closeMenu();
          save({ op: "status", id: it.id, status: "proposed" }, "Back to proposed: " + it.title);
        }));
      }

      ctx.appendChild(el("div", "c-label", "Move to date"));
      var mv = el("div", "c-move");
      var input = el("input");
      input.type = "date";
      input.value = it.date || todayKey;
      var go = el("button", null, "Move");
      go.type = "button";
      function doMove() {
        if (!input.value) return;
        closeMenu();
        moveVideo(it.id, input.value);
      }
      go.addEventListener("click", doMove);
      input.addEventListener("keydown", function (e) { if (e.key === "Enter") doMove(); });
      mv.appendChild(input);
      mv.appendChild(go);
      ctx.appendChild(mv);

      if (it.date) {
        ctx.appendChild(menuItem("⇣", "Send to backlog", function () {
          closeMenu();
          moveVideo(it.id, null);
        }));
      }

      ctx.appendChild(el("hr"));
      var rm = menuItem("✕", "Remove", function () {
        if (!rm.classList.contains("armed")) {
          rm.classList.add("armed");
          rm.lastChild.textContent = "Click again to remove";
          return;
        }
        closeMenu();
        save({ op: "remove", id: it.id }, "Removed: " + it.title);
      }, "danger");
      ctx.appendChild(rm);
    }

    ctx.hidden = false;
    var w = ctx.offsetWidth, h = ctx.offsetHeight;
    ctx.style.left = Math.max(8, Math.min(x, window.innerWidth - w - 8)) + "px";
    ctx.style.top = Math.max(8, Math.min(y, window.innerHeight - h - 8)) + "px";
    var firstBtn = ctx.querySelector("button");
    if (firstBtn) firstBtn.focus({ preventScroll: true });
  }

  document.addEventListener("contextmenu", function (e) {
    var c = e.target.closest && e.target.closest(".chip.video");
    if (!c) { closeMenu(); return; }
    var it = chipItems.get(c);
    if (!it) return;
    e.preventDefault();
    openMenu(it, e.clientX, e.clientY);
  });
  document.addEventListener("mousedown", function (e) {
    if (!ctx.hidden && !ctx.contains(e.target)) closeMenu();
  });
  document.addEventListener("keydown", function (e) { if (e.key === "Escape") { closeMenu(); hideTip(); } });
  window.addEventListener("resize", closeMenu);
  window.addEventListener("scroll", function (e) { if (!ctx.contains(e.target)) closeMenu(); }, true);

  // ---------- Script prompt ----------
  // The master prompt lives in data/prompt.js. {{placeholders}} are filled with the video's data.
  var STOP = ("the and with what your you before after are for from that this have has into over just only " +
    "need every really worth more most best missed miss movie movies film films show shows series explained " +
    "netflix review reviews part even though hiding real fake where when why how its it's").split(" ");

  function words(t) {
    return String(t || "").toLowerCase().replace(/[^a-z0-9 ]+/g, " ").split(/\s+/)
      .filter(function (w) { return w.length >= 4 && STOP.indexOf(w) < 0 && !/^\d+$/.test(w); });
  }

  // Films, series and events whose titles share a meaningful word with the video's title.
  function relatedItems(it) {
    var keys = words(it.title);
    if (!keys.length) return [];
    return ALL.filter(function (o) {
      if (o.type === "video" || !o.date) return false;
      var w = words(o.title);
      return keys.some(function (k) { return w.indexOf(k) >= 0; });
    }).sort(function (a, b) { return a.date < b.date ? -1 : a.date > b.date ? 1 : 0; }).slice(0, 10);
  }

  function relatedText(it) {
    var list = relatedItems(it);
    if (!list.length) return "Nothing in the planner matches this video.";
    return list.map(function (o) {
      var kind = o.type === "film" ? "Film release" : o.type === "series" ? "Series" + (o.platform ? " (" + o.platform + ")" : "") : "Event";
      return "- " + pretty(o.date) + " · " + kind + " · " + o.title + (o.note ? ": " + o.note : "") + (o.source ? " (source: " + o.source + ")" : "");
    }).join("\n");
  }

  function slug(t) {
    return String(t || "video").toLowerCase().normalize("NFKD").replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 60).replace(/-+$/, "") || "video";
  }

  var PLACEHOLDERS = [
    ["title", "video title"],
    ["date", "publish date, e.g. Thu Dec 10, 2026"],
    ["date_iso", "publish date as YYYY-MM-DD"],
    ["slug", "title as a file name"],
    ["id", "planner id"],
    ["status", "Confirmed, Proposed..."],
    ["score", "idea score, e.g. 9/10"],
    ["note", "the video's note"],
    ["instructions", "specific instructions for this video"],
    ["related", "matching films, series and events from the planner"],
    ["today", "today's date"]
  ];

  function promptTemplate() { return (DATA.prompt && DATA.prompt.template) || ""; }

  function fillPrompt(it, instructions, template) {
    var instr = instructions !== undefined ? instructions : it.instructions;
    var values = {
      title: it.title,
      date: it.date ? pretty(it.date) : "not scheduled yet",
      date_iso: it.date || "backlog",
      slug: slug(it.title),
      id: it.id,
      status: STATUS_LABEL[it.status] || it.status,
      score: hasScore(it) ? it.score + "/10" : "n/a",
      note: it.note || "n/a",
      instructions: (instr && instr.trim()) || "None. Use your judgment.",
      related: relatedText(it),
      today: pretty(todayKey)
    };
    return (template !== undefined ? template : promptTemplate()).replace(/\{\{\s*([a-z_]+)\s*\}\}/gi, function (m, k) {
      k = k.toLowerCase();
      return Object.prototype.hasOwnProperty.call(values, k) ? values[k] : m;
    });
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).catch(function () { return legacyCopy(text); });
    }
    return legacyCopy(text);
  }
  function legacyCopy(text) {
    return new Promise(function (resolve, reject) {
      var ta = el("textarea");
      ta.value = text;
      ta.setAttribute("readonly", "");
      ta.style.position = "fixed";
      ta.style.opacity = "0";
      document.body.appendChild(ta);
      ta.select();
      var ok = false;
      try { ok = document.execCommand("copy"); } catch (e) {}
      ta.remove();
      if (ok) resolve(); else reject(new Error("copy failed"));
    });
  }

  // ---------- Popups ----------
  var modal = document.getElementById("modal");
  function closeModal() { if (modal.open) modal.close(); }
  modal.addEventListener("click", function (e) { if (e.target === modal) closeModal(); }); // click on backdrop
  modal.addEventListener("close", function () { modal.innerHTML = ""; });

  function modalShell(title, sub) {
    modal.innerHTML = "";
    var head = el("div", "m-head");
    head.appendChild(el("h3", null, title));
    var x = el("button", "m-x", "✕");
    x.type = "button";
    x.setAttribute("aria-label", "Close");
    x.addEventListener("click", closeModal);
    head.appendChild(x);
    modal.appendChild(head);
    if (sub) modal.appendChild(el("p", "m-sub", sub));
    var body = el("div", "m-body");
    modal.appendChild(body);
    var foot = el("div", "m-foot");
    modal.appendChild(foot);
    return { body: body, foot: foot };
  }

  function button(label, cls, onClick) {
    var b = el("button", cls, label);
    b.type = "button";
    b.addEventListener("click", onClick);
    return b;
  }

  function insertAtCursor(ta, text) {
    var a = ta.selectionStart, b = ta.selectionEnd;
    ta.setRangeText(text, a, b, "end");
    ta.focus();
    ta.dispatchEvent(new Event("input"));
  }

  function openMasterPrompt() {
    closeMenu();
    hideTip();
    var m = modalShell("Master prompt",
      "Right-click a video > Copy prompt copies this text with the {{placeholders}} replaced by the video's data. " +
      "Use it to start a new chat that writes the script.");

    var chips = el("div", "m-chips");
    var ta = el("textarea", "m-text mono");
    PLACEHOLDERS.forEach(function (p) {
      var c = button("{{" + p[0] + "}}", "m-ph", function () { insertAtCursor(ta, "{{" + p[0] + "}}"); });
      c.title = p[1] + " (click to insert)";
      chips.appendChild(c);
    });
    m.body.appendChild(chips);

    ta.value = promptTemplate();
    ta.spellcheck = false;
    ta.rows = 22;
    m.body.appendChild(ta);

    var info = el("span", "m-info", state.editable
      ? "Saved in data/prompt.js" + (DATA.prompt && DATA.prompt.updated ? " · last change " + DATA.prompt.updated : "")
      : "Read-only: open the planner with start.cmd to save changes.");
    m.foot.appendChild(info);
    m.foot.appendChild(button("Cancel", "ghost", closeModal));
    var saveBtn = button("Save", "primary", function () {
      if (!ta.value.trim()) { toast("The prompt can't be empty.", true); return; }
      saveBtn.disabled = true;
      fetch("/api/prompt", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ template: ta.value })
      }).then(function (r) {
        return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || r.statusText); return j; });
      }).then(function (j) {
        DATA.prompt = j.prompt;
        closeModal();
        toast("Master prompt saved to data/prompt.js");
      }).catch(function (e) {
        saveBtn.disabled = false;
        toast("Not saved: " + e.message, true);
      });
    });
    saveBtn.disabled = !state.editable;
    m.foot.appendChild(saveBtn);

    modal.showModal();
    ta.focus();
    ta.setSelectionRange(0, 0);
    ta.scrollTop = 0;
  }

  function openVideoPrompt(it) {
    hideTip();
    var m = modalShell("Prompt: " + it.title,
      "Add anything specific for this video: angle, title ideas, length, sources to use, things to avoid. " +
      "It goes where the master prompt has {{instructions}}.");

    m.body.appendChild(el("label", "m-label", "Specific instructions for this video"));
    var instr = el("textarea", "m-text");
    instr.rows = 4;
    instr.value = it.instructions || "";
    instr.placeholder = "e.g. Keep it spoiler-free. Aim for 9 minutes. Compare with the Dune: Part Two reviews.";
    m.body.appendChild(instr);

    m.body.appendChild(el("label", "m-label", "Prompt that will be copied"));
    var preview = el("textarea", "m-text mono preview");
    preview.readOnly = true;
    preview.rows = 14;
    m.body.appendChild(preview);
    function refresh() { preview.value = fillPrompt(it, instr.value); }
    instr.addEventListener("input", refresh);
    refresh();

    m.foot.appendChild(el("span", "m-info", state.editable
      ? "Instructions are saved to videos.js when you copy."
      : "Read-only: instructions are used for this copy but not saved."));
    m.foot.appendChild(button("Cancel", "ghost", closeModal));
    m.foot.appendChild(button("Copy prompt", "primary", function () {
      var text = preview.value;
      var changed = instr.value.trim() !== (it.instructions || "");
      // Save the instructions whether or not the clipboard works.
      var saved = changed && state.editable
        ? fetch("/api/videos", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ op: "instructions", id: it.id, instructions: instr.value })
          }).then(function (r) {
            return r.json().then(function (j) { if (!r.ok) throw new Error(j.error || r.statusText); return j; });
          }).then(function (j) {
            it.instructions = instr.value.trim();
            DATA.videos = j.videos; collect(); render();
            return "Instructions saved.";
          },
            function (e) { return "Instructions NOT saved: " + e.message; })
        : Promise.resolve("");
      copyText(text).then(function () {
        closeModal();
        saved.then(function (msg) { toast("Prompt copied. " + (msg || "Paste it into a new chat."), /NOT/.test(msg)); });
      }, function () {
        preview.focus();
        preview.select();
        saved.then(function (msg) { toast("Could not copy automatically: the prompt is selected, press Ctrl+C. " + msg, true); });
      });
    }));

    modal.showModal();
    instr.focus();
  }

  document.getElementById("open-prompt").addEventListener("click", openMasterPrompt);

  // ---------- Drag and drop ----------
  var dragId = null, dropEl = null;
  function setDrop(t) {
    if (dropEl === t) return;
    if (dropEl) dropEl.classList.remove("drop-target");
    dropEl = t;
    if (dropEl) dropEl.classList.add("drop-target");
  }
  function dropTargetOf(node) { return node && node.closest ? node.closest("[data-date]") : null; }

  document.addEventListener("dragstart", function (e) {
    var c = e.target.closest && e.target.closest(".chip.video");
    if (!c || !state.editable) return;
    dragId = c.dataset.id;
    e.dataTransfer.effectAllowed = "move";
    e.dataTransfer.setData("text/plain", dragId);
    hideTip();
    closeMenu();
    // Delay so the browser grabs the chip image before it fades.
    setTimeout(function () { c.classList.add("dragging"); document.body.classList.add("is-dragging"); }, 0);
  });
  document.addEventListener("dragover", function (e) {
    if (!dragId) return;
    var t = dropTargetOf(e.target);
    if (!t) { setDrop(null); return; }
    e.preventDefault();
    e.dataTransfer.dropEffect = "move";
    setDrop(t);
  });
  document.addEventListener("drop", function (e) {
    if (!dragId) return;
    var t = dropTargetOf(e.target);
    if (!t) return;
    e.preventDefault();
    var id = dragId;
    endDrag();
    moveVideo(id, t.dataset.date || null);
  });
  function endDrag() {
    dragId = null;
    setDrop(null);
    document.body.classList.remove("is-dragging");
    document.querySelectorAll(".chip.dragging").forEach(function (c) { c.classList.remove("dragging"); });
  }
  document.addEventListener("dragend", endDrag);

  // ---------- Controls ----------
  document.querySelectorAll(".seg button").forEach(function (b) {
    b.addEventListener("click", function () {
      state.view = b.dataset.view;
      store.set("view", state.view);
      render();
      scrollToToday(false);
    });
  });
  document.getElementById("sw-releases").addEventListener("change", function (e) {
    state.releases = e.target.checked;
    store.set("releases", state.releases);
    render();
  });
  document.getElementById("sw-events").addEventListener("change", function (e) {
    state.events = e.target.checked;
    store.set("events", state.events);
    render();
  });
  document.getElementById("go-today").addEventListener("click", function () { scrollToToday(true); });

  // ---------- Start ----------
  collect();
  render();
  scrollToToday(false);

  // Editing is on only when the page is served by planner/server.js.
  if (/^https?:$/.test(location.protocol)) {
    fetch("/api/ping", { cache: "no-store" })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) { if (j && j.ok) { state.editable = true; render(); } })
      .catch(function () {});
  }
})();
