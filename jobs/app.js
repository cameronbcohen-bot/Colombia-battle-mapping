(() => {
  "use strict";
  const $ = (s) => document.querySelector(s);
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem("jobradar." + k)) || {}; } catch { return {}; } },
    set(k, v) { localStorage.setItem("jobradar." + k, JSON.stringify(v)); },
  };
  const marks = { applied: store.get("applied"), hidden: store.get("hidden") };
  // favourites keep a copy of the job, so they survive after the listing drops out of the daily scan
  let favs = store.get("favorites"); // id -> {added, note, job}
  const legacySaved = store.get("saved"); // from the earlier "Save" button, migrated on first load
  const saveFavs = () => store.set("favorites", favs);
  const SNAP_KEYS = ["id", "title", "org", "location", "url", "apply_url", "source", "posted", "deadline", "first_seen", "score", "tags", "category", "snippet"];
  const snapshot = (j) => Object.fromEntries(SNAP_KEYS.map((k) => [k, j[k]]));
  const state = { data: null, cat: "all", view: "all" };
  const DEFAULT_Q = "political risk";
  const UK = /london|united kingdom|\buk\b|england|scotland|wales|remote|hybrid|anywhere|manchester|edinburgh|oxford|cambridge|bristol/i;

  const esc = (s) => String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const safeUrl = (u) => (/^https?:\/\//i.test(u || "") ? u : "#");
  const today = () => new Date().toLocaleDateString("en-CA", { timeZone: state.data?.timezone || "Europe/London" });
  const fit = (s) => (s >= 20 ? ["strong", "Strong fit"] : s >= 13 ? ["good", "Good fit"] : ["possible", "Possible"]);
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
    // migrate the old Save button, and refresh favourites' copies with today's details
    const byId = Object.fromEntries(state.data.jobs.map((j) => [j.id, j]));
    for (const id of Object.keys(legacySaved)) {
      if (byId[id] && !favs[id]) favs[id] = { added: legacySaved[id], note: "", job: snapshot(byId[id]) };
    }
    if (Object.keys(legacySaved).length) localStorage.removeItem("jobradar.saved");
    for (const id of Object.keys(favs)) if (byId[id]) favs[id].job = snapshot(byId[id]);
    saveFavs();
    renderStatus(); renderCats(); render(); renderBoards(); renderSources();
  }

  // jobs for the current view: favourites also include ones no longer in today's scan
  function pool() {
    if (state.view !== "fav") return state.data.jobs;
    const live = new Set(state.data.jobs.map((j) => j.id));
    return Object.values(favs).map((f) => (live.has(f.job.id) ? state.data.jobs.find((j) => j.id === f.job.id) : { ...f.job, gone: true }));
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
    if (state.view === "fav") return !!favs[id];
    if (state.view === "applied") return !!marks.applied[id];
    if (state.view === "hidden") return !!marks.hidden[id];
    return !marks.hidden[id];
  }

  function filtered(ignoreCat) {
    const q = $("#q").value.trim().toLowerCase();
    const terms = q ? q.split(/\s+/) : [];
    const onlyNew = $("#onlyNew").checked, strong = $("#onlyStrong").checked, uk = $("#ukOnly").checked;
    const t = today();
    return pool().filter((j) => {
      if (!visible(j)) return false;
      if (!ignoreCat && state.cat !== "all" && j.category !== state.cat) return false;
      if (onlyNew && j.first_seen !== t) return false;
      if (strong && j.score < 20) return false;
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
    if (state.view === "fav" && by === "fit") return list.sort((a, b) => (favs[b.id]?.added || 0) - (favs[a.id]?.added || 0));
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
    const fav = favs[j.id];
    return `<li class="job ${marks.applied[j.id] ? "applied" : ""} ${fav ? "is-fav" : ""}" data-id="${esc(j.id)}">
      <div>
        <div class="meta" style="margin-bottom:3px">
          <span class="badge fit-${fk}" title="Fit score ${j.score}">${fl}</span>
          ${isNew ? '<span class="badge new">New</span>' : ""}
          ${j.stale ? '<span class="badge stale" title="Source could not be reached today; listing from an earlier scan">Earlier scan</span>' : ""}
          ${j.gone ? '<span class="badge stale" title="Not in today\'s scan: it may have closed, so check the employer\'s page">No longer listed</span>' : ""}
          ${marks.applied[j.id] ? '<span class="badge applied-b">Applied</span>' : ""}
        </div>
        <h3><button class="star ${fav ? "on" : ""}" data-fav aria-pressed="${!!fav}" title="${fav ? "Remove from favourites" : "Add to favourites"}" aria-label="${fav ? "Remove from favourites" : "Add to favourites"}">${fav ? "★" : "☆"}</button><a href="${esc(safeUrl(j.url))}" target="_blank" rel="noopener noreferrer">${esc(j.title)}</a></h3>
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
        <div class="mini">${btn("applied", "Applied")}${btn("hidden", "Hide")}</div>
      </div>
      ${j.snippet ? `<p class="snip">${esc(j.snippet)}</p>` : ""}
      ${(j.tags || []).length ? `<div class="tags">${j.tags.map((t) => `<span class="tag">${esc(t)}</span>`).join("")}</div>` : ""}
      ${fav && state.view === "fav" ? `<input class="note" data-note value="${esc(fav.note || "")}" placeholder="Add a note: contact, next step, deadline…" aria-label="Note for ${esc(j.title)}">` : ""}
    </li>`;
  }

  function render() {
    const list = sortJobs(filtered(false));
    $("#jobs").innerHTML = list.slice(0, 400).map(card).join("");
    const nFav = Object.keys(favs).length;
    $("#count").textContent = state.view === "fav" ? `${list.length} favourite${list.length === 1 ? "" : "s"}`
      : state.data.jobs.length ? `Showing ${list.length} of ${state.data.jobs.length} matches` : "";
    $("#nFav").textContent = nFav ? `(${nFav})` : "";
    $("#nApplied").textContent = Object.keys(marks.applied).length ? `(${Object.keys(marks.applied).length})` : "";
    $("#nHidden").textContent = Object.keys(marks.hidden).length ? `(${Object.keys(marks.hidden).length})` : "";
    $("#favTools").hidden = state.view !== "fav";
    const empty = $("#empty");
    empty.hidden = list.length > 0;
    if (!list.length) {
      empty.innerHTML = !state.data.updated
        ? "No listings yet. The first scan runs at 9:00 London time, or straight away when someone presses <b>Run workflow</b> on the repository's Actions tab (“Daily job scan”). Meanwhile, use the board searches below."
        : state.view === "fav" ? "No favourites yet. Click the ☆ star next to a job title to keep it here. Favourites stay even after a listing drops out of the daily scan."
        : state.view !== "all" ? "Nothing here yet. Use the Applied and Hide buttons on a job to sort it."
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
    const star = e.target.closest("button[data-fav]");
    if (star) {
      const id = star.closest(".job").dataset.id;
      if (favs[id]) {
        if (state.view === "fav" && favs[id].note && !confirm("Remove this favourite and its note?")) return;
        delete favs[id];
      } else {
        const j = state.data.jobs.find((x) => x.id === id);
        if (j) favs[id] = { added: Date.now(), note: "", job: snapshot(j) };
      }
      saveFavs(); renderCats(); render();
      return;
    }
    const b = e.target.closest("button[data-mark]"); if (!b) return;
    const id = b.closest(".job").dataset.id, k = b.dataset.mark;
    if (marks[k][id]) delete marks[k][id]; else marks[k][id] = Date.now();
    store.set("applied", marks.applied); store.set("hidden", marks.hidden);
    renderCats(); render();
  });
  $("#jobs").addEventListener("change", (e) => {
    const n = e.target.closest("input[data-note]"); if (!n) return;
    const id = n.closest(".job").dataset.id;
    if (favs[id]) { favs[id].note = n.value.trim(); saveFavs(); }
  });

  // ---- favourites: download as a spreadsheet, back up / restore (to move them to another device)
  function download(name, text, type) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type }));
    a.download = name; a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }
  $("#favCsv").addEventListener("click", () => {
    const cell = (v) => `"${String(v ?? "").replace(/"/g, '""')}"`;
    const rows = [["Title", "Organisation", "Location", "Closes", "Applied", "Note", "Apply link", "Added"]];
    for (const f of Object.values(favs).sort((a, b) => b.added - a.added)) {
      const j = f.job;
      rows.push([j.title, j.org, j.location, j.deadline || "", marks.applied[j.id] ? "yes" : "", f.note || "",
                 j.apply_url || j.url, new Date(f.added).toISOString().slice(0, 10)]);
    }
    download("job-radar-favourites.csv", "\ufeff" + rows.map((r) => r.map(cell).join(",")).join("\r\n"), "text/csv");
  });
  $("#favBackup").addEventListener("click", () => {
    download("job-radar-backup.json", JSON.stringify({ favorites: favs, applied: marks.applied, hidden: marks.hidden }, null, 1), "application/json");
  });
  $("#favRestore").addEventListener("change", async (e) => {
    const file = e.target.files[0]; if (!file) return;
    try {
      const d = JSON.parse(await file.text());
      if (!d || typeof d.favorites !== "object") throw new Error("not a Job Radar backup");
      for (const [id, f] of Object.entries(d.favorites)) {
        if (f && f.job && f.job.title && !favs[id]) favs[id] = { added: +f.added || Date.now(), note: String(f.note || ""), job: snapshot(f.job) };
      }
      Object.assign(marks.applied, d.applied || {}); Object.assign(marks.hidden, d.hidden || {});
      saveFavs(); store.set("applied", marks.applied); store.set("hidden", marks.hidden);
      renderCats(); render();
      alert("Favourites restored.");
    } catch (err) {
      alert("Could not restore: " + err.message);
    }
    e.target.value = "";
  });
  // keep an open tab current: re-check for a new scan every 30 minutes
  setInterval(load, 30 * 60 * 1000);
  load();
})();
