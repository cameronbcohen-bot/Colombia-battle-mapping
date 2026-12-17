(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem("jobradar." + k)) || {}; } catch { return {}; } },
    set(k, v) { localStorage.setItem("jobradar." + k, JSON.stringify(v)); },
  };
  const marks = { saved: store.get("saved"), applied: store.get("applied"), hidden: store.get("hidden") };
  const state = { data: null, cat: "all", view: "all" };
  const DEFAULT_Q = "political risk";
  const UK = /london|united kingdom|\buk\b|england|scotland|wales|remote|hybrid|anywhere|manchester|edinburgh|oxford|cambridge|bristol/i;

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : "#");
  const today = () => new Date().toLocaleDateString("en-CA", { timeZone: state.data?.timezone || "Europe/London" });
  const fit = (s) => (s >= 22 ? ["strong", "Strong fit"] : s >= 12 ? ["good", "Good fit"] : ["possible", "Possible"]);
  const fmtDate = (d) => d ? new Date(d + "T12:00:00").toLocaleDateString("en-GB", { day: "numeric", month: "short" }) : "";

  async function load() {
    try {
      const [jr, sr] = await Promise.all([
        fetch("data/jobs.json?t=" + Date.now(), { cache: "no-store" }),
        fetch("data/sources.json?t=" + Date.now(), { cache: "no-store" }),
      ]);
      state.data = await jr.json();
      state.sources = sr.ok ? await sr.json() : { sources: [] };
    } catch (e) {
      $("#status").textContent = "Could not load listings (" + e.message + ").";
      return;
    }
    renderStatus(); renderCats(); render(); renderBoards(); renderSources();
  }

  function renderStatus() {
    const d = state.data;
    if (!d.updated) { $("#status").innerHTML = "Waiting for the first scan (runs daily at <b>9:00</b> London time)."; return; }
    const when = new Date(d.updated).toLocaleString("en-GB", { timeZone: d.timezone, weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });
    $("#status").innerHTML = `Updated <b>${esc(when)}</b> · <b>${d.count}</b> matches · <b>${d.new_today}</b> new<br>Next refresh: ${nextRefresh(d.timezone)} 9:00 (${esc(d.timezone)})`;
  }

  function nextRefresh(tz) {
    const hour = +new Date().toLocaleString("en-GB", { timeZone: tz, hour: "2-digit", hour12: false });
    const scannedToday = (state.data.updated || "").slice(0, 10) === today();
    return hour < 9 && !scannedToday ? "today" : "tomorrow";
  }

  function visible(j) {
    const id = j.id;
    if (state.view === "saved") return !!marks.saved[id];
    if (state.view === "applied") return !!marks.applied[id];
    if (state.view === "hidden") return !!marks.hidden[id];
    return !marks.hidden[id];
  }

  function filtered(ignoreCat) {
    const q = $("#q").value.trim().toLowerCase();
    const terms = q ? q.split(/\s+/) : [];
    const onlyNew = $("#onlyNew").checked, strong = $("#onlyStrong").checked, uk = $("#ukOnly").checked;
    const t = today();
    return state.data.jobs.filter((j) => {
      if (!visible(j)) return false;
      if (!ignoreCat && state.cat !== "all" && j.category !== state.cat) return false;
      if (onlyNew && j.first_seen !== t) return false;
      if (strong && j.score < 22) return false;
      if (uk && !UK.test(j.location || "")) return false;
      if (terms.length) {
        const hay = (j.title + " " + j.org + " " + j.location + " " + (j.tags || []).join(" ") + " " + j.snippet).toLowerCase();
        if (!terms.every((x) => hay.includes(x))) return false;
      }
      return true;
    });
  }

  function renderCats() {
    const cats = state.data.categories || {};
    const all = filtered(true);
    const n = (c) => all.filter((j) => c === "all" || j.category === c).length;
    $("#cats").innerHTML = [["all", "All"], ...Object.entries(cats)]
      .filter(([k]) => k === "all" || k === state.cat || n(k) > 0)
      .map(([k, v]) => `<button data-cat="${esc(k)}" class="${state.cat === k ? "on" : ""}">${esc(v)}<span class="n">${n(k)}</span></button>`).join("");
  }

  function sortJobs(list) {
    const by = $("#sort").value;
    const t = (j) => j.first_seen + (j.posted || "");
    if (by === "new") return list.sort((a, b) => t(b).localeCompare(t(a)) || b.score - a.score);
    if (by === "deadline") return list.sort((a, b) => (a.deadline || "9999").localeCompare(b.deadline || "9999") || b.score - a.score);
    return list.sort((a, b) => b.score - a.score);
  }

  function card(j) {
    const [fk, fl] = fit(j.score);
    const isNew = j.first_seen === today();
    const daysLeft = j.deadline ? Math.round((new Date(j.deadline) - new Date(today())) / 864e5) : null;
    const url = safeUrl(j.apply_url || j.url);
    const btn = (k, label) => `<button data-mark="${k}" class="${marks[k][j.id] ? "on" : ""}" aria-pressed="${!!marks[k][j.id]}">${label}</button>`;
    return `<li class="job ${marks.applied[j.id] ? "applied" : ""}" data-id="${esc(j.id)}">
      <div>
        <div class="meta" style="margin-bottom:3px">
          <span class="badge fit-${fk}" title="Fit score ${j.score}">${fl}</span>
          ${isNew ? '<span class="badge new">New</span>' : ""}
          ${j.stale ? '<span class="badge stale" title="Source could not be reached today; listing from an earlier scan">Earlier scan</span>' : ""}
        </div>
        <h3><a href="${esc(safeUrl(j.url))}" target="_blank" rel="noopener noreferrer">${esc(j.title)}</a></h3>
        <div class="meta">
          <span class="org">${esc(j.org)}</span>
          ${j.location ? `<span>📍 ${esc(j.location)}</span>` : ""}
          <span>via ${esc(j.source)}</span>
          ${j.posted ? `<span>Posted ${fmtDate(j.posted)}</span>` : `<span>Found ${fmtDate(j.first_seen)}</span>`}
        </div>
      </div>
      <div class="side">
        <a class="apply" href="${esc(url)}" target="_blank" rel="noopener noreferrer">Apply ↗</a>
        ${j.deadline ? `<div class="dl ${daysLeft <= 7 ? "soon" : ""}">Closes ${fmtDate(j.deadline)}${daysLeft <= 7 ? ` (${daysLeft}d)` : ""}</div>` : ""}
        <div class="mini">${btn("saved", "Save")}${btn("applied", "Applied")}${btn("hidden", "Hide")}</div>
      </div>
      ${j.snippet ? `<p class="snip">${esc(j.snippet)}</p>` : ""}
      ${(j.tags || []).length ? `<div class="tags">${j.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>` : ""}
    </li>`;
  }

  function render() {
    const list = sortJobs(filtered(false));
    $("#jobs").innerHTML = list.slice(0, 400).map(card).join("");
    $("#count").textContent = state.data.jobs.length ? `Showing ${list.length} of ${state.data.jobs.length} matches` : "";
    for (const k of ["saved", "applied", "hidden"]) {
      const n = Object.keys(marks[k]).length;
      $("#n" + k[0].toUpperCase() + k.slice(1)).textContent = n ? `(${n})` : "";
    }
    const empty = $("#empty");
    empty.hidden = list.length > 0;
    if (!list.length) {
      empty.innerHTML = !state.data.updated
        ? "No listings yet. The first scan runs at 9:00 London time, or straight away when someone presses <b>Run workflow</b> on the repository's Actions tab (“Daily job scan”). Meanwhile, use the board searches below."
        : state.view !== "all" ? "Nothing here yet. Use the Save, Applied and Hide buttons on a job to sort it."
        : "No jobs match these filters. Try clearing the search or switching category.";
    }
  }

  function renderBoards() {
    const q = $("#q").value.trim() || DEFAULT_Q;
    $("#boardQ").textContent = q;
    const boards = state.data.manual_boards || [];
    $("#boards").innerHTML = boards.map((b, i) =>
      `<li class="${i === 0 ? "feature" : ""}"><a href="${esc(safeUrl(b.url.replace("{q}", encodeURIComponent(q))))}" target="_blank" rel="noopener noreferrer">${esc(b.name)} ↗${b.note ? `<small>${esc(b.note)}</small>` : ""}</a></li>`).join("");
  }

  function renderSources() {
    const s = state.sources?.sources || [];
    if (!s.length) { $("#srcSummary").textContent = "No scan has run yet."; return; }
    const ok = s.filter((x) => x.status === "ok").length;
    $("#srcSummary").textContent = `${ok} of ${s.length} sources worked. Employers with "careers page links" have no standard jobs system, so the scanner reads job-like links from their careers page.`;
    $("#srcRows").innerHTML = s.map((x) =>
      `<tr><td>${esc(x.name)}</td><td class="st-${esc(x.status)}">${esc(x.status)}</td><td>${x.found ?? "–"}</td><td>${x.kept ?? 0}</td><td>${esc(x.note || "")}</td></tr>`).join("");
  }

  // ---- events
  let t;
  $("#q").addEventListener("input", () => { clearTimeout(t); t = setTimeout(() => { renderCats(); render(); renderBoards(); }, 120); });
  for (const id of ["#sort", "#onlyNew", "#onlyStrong", "#ukOnly"]) $(id).addEventListener("change", () => { renderCats(); render(); });
  $("#cats").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-cat]"); if (!b) return;
    state.cat = b.dataset.cat; renderCats(); render();
  });
  document.querySelector(".seg").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-view]"); if (!b) return;
    state.view = b.dataset.view;
    document.querySelectorAll(".seg button").forEach((x) => x.classList.toggle("on", x === b));
    renderCats(); render();
  });
  $("#jobs").addEventListener("click", (e) => {
    const b = e.target.closest("button[data-mark]"); if (!b) return;
    const id = b.closest(".job").dataset.id, k = b.dataset.mark;
    if (marks[k][id]) delete marks[k][id]; else marks[k][id] = Date.now();
    if (k === "applied" && marks.applied[id]) marks.saved[id] = marks.saved[id] || Date.now();
    store.set("saved", marks.saved); store.set("applied", marks.applied); store.set("hidden", marks.hidden);
    renderCats(); render();
  });
  // keep an open tab current: re-check for a new scan every 30 minutes
  setInterval(load, 30 * 60 * 1000);
  load();
})();
