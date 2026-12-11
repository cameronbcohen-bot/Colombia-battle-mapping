(() => {
  "use strict";

  const ACTORS = window.ACTORS;
  const TYPES = window.EVENT_TYPES;
  const MIN_YEAR = 1960;
  const MAX_YEAR = new Date().getFullYear();

  // ───────── state ─────────
  let events = window.CONFLICT_EVENTS
    .concat((window.REPORTED_EVENTS || []).map((e) => ({ verification: "reported", ...e })))
    .map(normalise);
  const state = {
    from: MIN_YEAR,
    to: MAX_YEAR,
    actors: new Set(Object.keys(ACTORS)),
    mode: "any",
    sideA: "",
    sideB: "",
    types: new Set(Object.keys(TYPES)),
    q: "",
    showDocumented: true,
    showReported: true,
    sort: "date",
    activeId: null
  };
  let playTimer = null;

  const $ = (id) => document.getElementById(id);

  function normalise(e, i) {
    const date = String(e.date || "");
    const year = parseInt(date.slice(0, 4), 10);
    return {
      ...e,
      id: e.id || `ev-${i}-${date}`,
      year,
      sides: (e.sides && e.sides.length ? e.sides : ["other"]).map((s) => (ACTORS[s] ? s : "other")),
      type: TYPES[e.type] ? e.type : "battle",
      killed: e.killed == null || e.killed === "" ? null : Number(e.killed),
      precision: e.precision || "area",
      verification: e.verification === "reported" ? "reported" : "documented",
      sources: Array.isArray(e.sources) ? e.sources : []
    };
  }

  // ───────── map ─────────
  const map = L.map("map", { zoomControl: true, preferCanvas: false, worldCopyJump: false })
    .setView([4.6, -74.1], 6);
  // Built-in vector basemap (works offline and where remote images are blocked).
  const outline = L.layerGroup();
  if (window.BASEMAP) {
    L.geoJSON(window.BASEMAP.neighbours, {
      interactive: false,
      style: { color: "#3a4552", weight: 1, fillColor: "#1b232c", fillOpacity: 1 }
    }).addTo(outline);
    L.geoJSON(window.BASEMAP.departments, {
      style: { color: "#56657a", weight: 1, fillColor: "#26313d", fillOpacity: 1 },
      onEachFeature: (f, l) => l.bindTooltip(esc(f.properties.n), { sticky: true, direction: "top", className: "dep-tip" })
    }).addTo(outline);
  }
  outline.addTo(map);
  const street = L.tileLayer("https://{s}.basemaps.cartocdn.com/dark_all/{z}/{x}/{y}{r}.png", {
    maxZoom: 18,
    subdomains: "abcd",
    attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors &copy; <a href="https://carto.com/attributions">CARTO</a>'
  });
  map.attributionControl.addAttribution("Boundaries: Natural Earth");
  L.control.layers({ "Department outlines": outline, "Street map (online)": street }, null,
    { collapsed: false, position: "topright" }).addTo(map);
  map.setMaxBounds([[-12, -90], [20, -58]]);
  const layer = L.layerGroup().addTo(map);
  const markers = new Map();

  function markerSize(e) {
    if (e.killed == null) return 14;
    return Math.round(Math.min(44, 12 + Math.sqrt(e.killed) * 2.6));
  }

  function markerBackground(sides) {
    const uniq = [...new Set(sides)];
    if (uniq.length === 1) return ACTORS[uniq[0]].color;
    const step = 360 / uniq.length;
    const stops = uniq.map((s, i) => `${ACTORS[s].color} ${i * step}deg ${(i + 1) * step}deg`);
    return `conic-gradient(${stops.join(",")})`;
  }

  function sidesHtml(sides) {
    const uniq = sides.length === 2 && sides[0] === sides[1] ? [sides[0], sides[1]] : sides;
    return uniq.map((s) => `<span class="tag" style="background:${ACTORS[s].color}">${esc(ACTORS[s].name)}</span>`)
      .join('<span class="x">vs</span>');
  }

  function fmtDate(d) {
    const parts = String(d).split("-");
    const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
    if (parts.length >= 3) return `${+parts[2]} ${months[+parts[1] - 1]} ${parts[0]}`;
    if (parts.length === 2) return `${months[+parts[1] - 1]} ${parts[0]}`;
    return parts[0];
  }

  const PRECISION = {
    exact: "Location: specific site.",
    town: "Location: town / municipal centre (approximate).",
    area: "Location: indicative only — rural area, region or multi-site campaign."
  };

  function popupHtml(e) {
    return `<div class="pop">
      <div class="meta">${fmtDate(e.date)} · ${esc(TYPES[e.type])}</div>
      <h3>${esc(e.title)}</h3>
      <div class="meta">${esc(e.place || "")}${e.department ? ", " + esc(e.department) : ""}</div>
      <div class="vs">${sidesHtml(e.sides)}</div>
      ${e.casualties ? `<div class="cas">${esc(e.casualties)}</div>` : ""}
      ${e.description ? `<div>${esc(e.description)}</div>` : ""}
      ${e.verification === "reported" ? `<div class="badge-rep">Press report: figures preliminary or disputed</div>` : ""}
      ${e.sources.length ? `<div class="srcs"><b>Sources:</b><ul>${e.sources.map((s) =>
        `<li><a href="${safeUrl(s.url)}" target="_blank" rel="noopener noreferrer">${esc(s.label || s.url)}</a></li>`).join("")}</ul></div>` : ""}
      <div class="prec">${PRECISION[e.precision] || ""}${e.source ? " Source: " + esc(e.source) : ""}</div>
    </div>`;
  }

  // ───────── filtering ─────────
  function matches(e) {
    if (!(e.year >= state.from && e.year <= state.to)) return false;
    if (!state.types.has(e.type)) return false;
    if (e.verification === "reported" ? !state.showReported : !state.showDocumented) return false;
    const sides = e.sides;
    if (state.mode === "between") {
      if (!sides.every((s) => state.actors.has(s))) return false;
    } else if (!sides.some((s) => state.actors.has(s))) return false;
    if (state.sideA || state.sideB) {
      const a = state.sideA, b = state.sideB;
      if (a && b) {
        if (a === b) {
          if (sides.filter((s) => s === a).length < 2) return false;
        } else if (!(sides.includes(a) && sides.includes(b))) return false;
      } else if (!sides.includes(a || b)) return false;
    }
    if (state.q) {
      const hay = [e.title, e.place, e.department, e.description, e.casualties, e.verification === "reported" ? "reported press" : "", ...e.sides.map((s) => ACTORS[s].name)]
        .join(" ").toLowerCase();
      if (!state.q.split(/\s+/).every((w) => hay.includes(w))) return false;
    }
    return true;
  }

  function render() {
    const shown = events.filter(matches);
    renderMap(shown);
    renderList(shown);
    renderCounts(shown);
    renderHistogram();
    renderChipCounts();
    $("year-from").textContent = state.from;
    $("year-to").textContent = state.to;
  }

  function renderMap(shown) {
    layer.clearLayers();
    markers.clear();
    // draw large first so small ones stay clickable on top
    [...shown].sort((a, b) => (b.killed || 0) - (a.killed || 0)).forEach((e) => {
      if (!isFinite(e.lat) || !isFinite(e.lng)) return;
      const size = markerSize(e);
      const icon = L.divIcon({
        className: "",
        html: `<div class="ev-marker ${e.precision === "area" || e.type === "campaign" ? "area" : ""}" style="width:${size}px;height:${size}px;background:${markerBackground(e.sides)}"></div>`,
        iconSize: [size, size],
        iconAnchor: [size / 2, size / 2],
        popupAnchor: [0, -size / 2]
      });
      const m = L.marker([e.lat, e.lng], { icon, title: `${e.year} · ${e.title}`, riseOnHover: true })
        .bindPopup(popupHtml(e), { maxWidth: 330 });
      m.on("popupopen", () => setActive(e.id, false));
      m.addTo(layer);
      markers.set(e.id, m);
    });
  }

  function sortList(list) {
    const s = [...list];
    if (state.sort === "date-desc") s.sort((a, b) => b.date.localeCompare(a.date));
    else if (state.sort === "killed") s.sort((a, b) => (b.killed ?? -1) - (a.killed ?? -1));
    else s.sort((a, b) => a.date.localeCompare(b.date));
    return s;
  }

  function renderList(shown) {
    const ol = $("event-list");
    if (!shown.length) {
      ol.innerHTML = `<li class="empty">No events match these filters.</li>`;
      return;
    }
    ol.innerHTML = sortList(shown).map((e) => `
      <li data-id="${esc(e.id)}" class="${e.id === state.activeId ? "active" : ""}">
        <div class="d">${fmtDate(e.date)} · ${esc(TYPES[e.type])}</div>
        <div class="t">${esc(e.title)}${e.verification === "reported" ? ' <span class="rep" title="Press report">reported</span>' : ""}</div>
        <div class="p">${esc(e.place || "")}${e.department ? ", " + esc(e.department) : ""}</div>
        <div class="vs">${sidesHtml(e.sides)}</div>
      </li>`).join("");
  }

  function renderCounts(shown) {
    const known = shown.filter((e) => e.killed != null).reduce((s, e) => s + e.killed, 0);
    $("counts").innerHTML = `<b>${shown.length}</b> of ${events.length} events shown · ` +
      `≈<b>${known.toLocaleString()}</b> deaths in events with estimates`;
  }

  function renderChipCounts() {
    const inRange = events.filter((e) => e.year >= state.from && e.year <= state.to);
    for (const key of Object.keys(ACTORS)) {
      const el = document.querySelector(`.chip[data-actor="${key}"] .n`);
      if (el) el.textContent = inRange.filter((e) => e.sides.includes(key)).length;
    }
    for (const key of Object.keys(TYPES)) {
      const el = document.querySelector(`#type-boxes [data-type="${key}"] .n`);
      if (el) el.textContent = inRange.filter((e) => e.type === key).length;
    }
  }

  function setActive(id, fly = true) {
    state.activeId = id;
    document.querySelectorAll("#event-list li").forEach((li) => li.classList.toggle("active", li.dataset.id === id));
    const li = document.querySelector(`#event-list li[data-id="${CSS.escape(id)}"]`);
    if (li && !fly) li.scrollIntoView({ block: "nearest", behavior: "smooth" });
    const m = markers.get(id);
    if (m && fly) {
      map.flyTo(m.getLatLng(), Math.max(map.getZoom(), 8), { duration: 0.8 });
      map.once("moveend", () => m.openPopup());
    }
  }

  // ───────── timeline histogram ─────────
  function renderHistogram() {
    const svg = $("histogram");
    const W = svg.clientWidth || 800, H = svg.clientHeight || 90;
    svg.setAttribute("viewBox", `0 0 ${W} ${H}`);
    const padL = 6, padR = 6, padB = 16, padT = 12;
    const years = MAX_YEAR - MIN_YEAR + 1;
    const bw = (W - padL - padR) / years;

    // filters except year range, so the histogram shows context outside the range
    const saved = [state.from, state.to];
    state.from = MIN_YEAR; state.to = MAX_YEAR;
    const pool = events.filter(matches);
    [state.from, state.to] = saved;

    const byYear = Array.from({ length: years }, () => ({}));
    pool.forEach((e) => {
      const idx = e.year - MIN_YEAR;
      if (idx < 0 || idx >= years) return;
      const k = e.sides.find((s) => s !== "state") || e.sides[0];
      byYear[idx][k] = (byYear[idx][k] || 0) + 1;
    });
    const maxCount = Math.max(1, ...byYear.map((o) => Object.values(o).reduce((a, b) => a + b, 0)));
    const unit = (H - padB - padT) / maxCount;

    let out = "";
    // out-of-range shading
    const x0 = padL + (state.from - MIN_YEAR) * bw, x1 = padL + (state.to - MIN_YEAR + 1) * bw;
    out += `<rect x="${padL}" y="0" width="${Math.max(0, x0 - padL)}" height="${H - padB}" fill="#000" opacity=".35"/>`;
    out += `<rect x="${x1}" y="0" width="${Math.max(0, W - padR - x1)}" height="${H - padB}" fill="#000" opacity=".35"/>`;

    byYear.forEach((o, i) => {
      const year = MIN_YEAR + i;
      const inRange = year >= state.from && year <= state.to;
      let y = H - padB;
      const total = Object.values(o).reduce((a, b) => a + b, 0);
      out += `<rect class="bar" data-year="${year}" data-n="${total}" x="${padL + i * bw}" y="${padT}" width="${bw}" height="${H - padB - padT}" fill="transparent"/>`;
      Object.keys(ACTORS).forEach((k) => {
        if (!o[k]) return;
        const h = o[k] * unit;
        y -= h;
        out += `<rect pointer-events="none" x="${padL + i * bw + 1}" y="${y}" width="${Math.max(1, bw - 2)}" height="${h}" fill="${ACTORS[k].color}" opacity="${inRange ? 1 : 0.3}"/>`;
      });
    });

    window.MILESTONES.forEach((m) => {
      const x = padL + (m.year - MIN_YEAR + 0.5) * bw;
      out += `<line class="ms" x1="${x}" x2="${x}" y1="${padT - 6}" y2="${H - padB}" stroke-dasharray="2,3"/>`;
      out += `<circle class="ms-dot" cx="${x}" cy="${padT - 6}" r="3.5" data-ms="${esc(m.year + ": " + m.label)}"/>`;
    });

    out += `<g class="axis">`;
    for (let y = MIN_YEAR; y <= MAX_YEAR; y += 5) {
      out += `<text x="${padL + (y - MIN_YEAR + 0.5) * bw}" y="${H - 3}" text-anchor="middle">${y}</text>`;
    }
    out += `</g>`;
    svg.innerHTML = out;
  }

  function setupHistogramEvents() {
    const svg = $("histogram"), tip = $("tl-tip");
    svg.addEventListener("mousemove", (ev) => {
      const t = ev.target;
      let text = "";
      if (t.dataset.ms) text = t.dataset.ms;
      else if (t.dataset.year) text = `${t.dataset.year}: ${t.dataset.n} event${t.dataset.n === "1" ? "" : "s"} — click to focus`;
      if (!text) { tip.style.display = "none"; return; }
      tip.textContent = text;
      tip.style.display = "block";
      const r = svg.parentElement.getBoundingClientRect();
      const x = Math.min(ev.clientX - r.left + 10, r.width - tip.offsetWidth - 4);
      tip.style.left = x + "px";
      tip.style.top = "2px";
    });
    svg.addEventListener("mouseleave", () => (tip.style.display = "none"));
    svg.addEventListener("click", (ev) => {
      const y = ev.target.dataset.year;
      if (!y) return;
      stopPlay();
      const year = +y;
      if (state.from === year && state.to === year) setRange(MIN_YEAR, MAX_YEAR);
      else setRange(year, year);
    });
    window.addEventListener("resize", renderHistogram);
  }

  // ───────── controls ─────────
  function setRange(from, to) {
    state.from = Math.max(MIN_YEAR, Math.min(from, to));
    state.to = Math.min(MAX_YEAR, Math.max(from, to));
    $("range-from").value = state.from;
    $("range-to").value = state.to;
    render();
  }

  function buildControls() {
    for (const id of ["range-from", "range-to"]) $(id).max = MAX_YEAR;
    $("range-to").value = MAX_YEAR;
    $("range-from").addEventListener("input", (e) => { stopPlay(); setRange(+e.target.value, Math.max(+e.target.value, state.to)); });
    $("range-to").addEventListener("input", (e) => { stopPlay(); setRange(Math.min(+e.target.value, state.from), +e.target.value); });

    const presets = [
      ["1960s–70s origins", 1960, 1979], ["1980s", 1980, 1989], ["FARC peak 1996–2002", 1996, 2002],
      ["Democratic Security 2002–10", 2002, 2010], ["Peace process 2010–16", 2010, 2016],
      ["Post-agreement 2017–", 2017, MAX_YEAR]
    ];
    $("presets").innerHTML = presets.map(([l, a, b]) => `<button data-a="${a}" data-b="${b}">${l}</button>`).join("");
    $("presets").addEventListener("click", (e) => {
      if (e.target.dataset.a) { stopPlay(); setRange(+e.target.dataset.a, +e.target.dataset.b); }
    });

    $("actor-chips").innerHTML = Object.entries(ACTORS).map(([k, a]) =>
      `<div class="chip" data-actor="${k}" title="${esc(a.desc)}" role="checkbox" aria-checked="true" tabindex="0">
        <span class="sw" style="background:${a.color}"></span>${esc(a.name)}<span class="n"></span></div>`).join("");
    const toggleChip = (chip) => {
      const k = chip.dataset.actor;
      if (state.actors.has(k)) state.actors.delete(k); else state.actors.add(k);
      syncChips(); render();
    };
    $("actor-chips").addEventListener("click", (e) => { const c = e.target.closest(".chip"); if (c) toggleChip(c); });
    $("actor-chips").addEventListener("keydown", (e) => {
      if ((e.key === " " || e.key === "Enter") && e.target.classList.contains("chip")) { e.preventDefault(); toggleChip(e.target); }
    });
    $("actors-all").onclick = () => { state.actors = new Set(Object.keys(ACTORS)); syncChips(); render(); };
    $("actors-none").onclick = () => { state.actors.clear(); syncChips(); render(); };
    document.querySelectorAll('input[name="mode"]').forEach((r) =>
      r.addEventListener("change", (e) => { state.mode = e.target.value; render(); }));

    const opts = `<option value="">Any actor</option>` +
      Object.entries(ACTORS).map(([k, a]) => `<option value="${k}">${esc(a.name)}</option>`).join("");
    $("side-a").innerHTML = opts; $("side-b").innerHTML = opts;
    $("side-a").onchange = (e) => { state.sideA = e.target.value; render(); };
    $("side-b").onchange = (e) => { state.sideB = e.target.value; render(); };

    $("type-boxes").innerHTML = Object.entries(TYPES).map(([k, l]) =>
      `<label data-type="${k}"><input type="checkbox" value="${k}" checked> ${esc(l)}<span class="n"></span></label>`).join("");
    $("type-boxes").addEventListener("change", (e) => {
      if (e.target.checked) state.types.add(e.target.value); else state.types.delete(e.target.value);
      render();
    });

    $("show-documented").onchange = (e) => { state.showDocumented = e.target.checked; render(); };
    $("show-reported").onchange = (e) => { state.showReported = e.target.checked; render(); };

    let qTimer;
    $("search").addEventListener("input", (e) => {
      clearTimeout(qTimer);
      qTimer = setTimeout(() => { state.q = e.target.value.trim().toLowerCase(); render(); }, 150);
    });

    $("sort").onchange = (e) => { state.sort = e.target.value; renderList(events.filter(matches)); };
    $("event-list").addEventListener("click", (e) => {
      const li = e.target.closest("li[data-id]");
      if (li) { setActive(li.dataset.id); closePanelOnMobile(); }
    });
    $("event-list").addEventListener("mouseover", (e) => {
      const li = e.target.closest("li[data-id]");
      document.querySelectorAll(".ev-marker.hl").forEach((n) => n.classList.remove("hl"));
      const m = li && markers.get(li.dataset.id);
      if (m && m._icon) m._icon.firstChild.classList.add("hl");
    });

    $("play").onclick = () => (playTimer ? stopPlay() : startPlay());
    $("reset").onclick = resetAll;
    $("toggle-panel").onclick = () => $("panel").classList.toggle("open");

    $("import").addEventListener("change", onImport);
    $("export-json").onclick = () => exportText("colombia-conflict-events.json",
      JSON.stringify(events.filter(matches).map(strip), null, 2), "application/json");
    $("export-csv").onclick = () => exportText("colombia-conflict-events.csv", toCsv(events.filter(matches)), "text/csv");

    // legend
    $("legend").innerHTML =
      `<div class="item"><span class="dot" style="background:conic-gradient(#3b82f6 0 180deg,#dc2626 180deg)"></span>Colours = the sides involved</div>
       <div class="item"><span class="dot" style="background:#888"></span>Solid: specific site / town</div>
       <div class="item"><span class="dot dash" style="background:#888"></span>Dashed: approximate area or long war</div>
       <div class="item">Size ∝ estimated deaths</div>`;
  }

  function syncChips() {
    document.querySelectorAll(".chip").forEach((c) => {
      const on = state.actors.has(c.dataset.actor);
      c.classList.toggle("off", !on);
      c.setAttribute("aria-checked", on);
    });
  }

  function closePanelOnMobile() { $("panel").classList.remove("open"); }

  function startPlay() {
    const start = state.from;
    let cur = state.from === state.to || state.to === MAX_YEAR ? start : state.to;
    $("play").textContent = "❚❚ Pause";
    setRange(start, cur);
    playTimer = setInterval(() => {
      cur += 1;
      if (cur > MAX_YEAR) { stopPlay(); return; }
      setRange(start, cur);
    }, 450);
  }
  function stopPlay() {
    if (playTimer) clearInterval(playTimer);
    playTimer = null;
    $("play").textContent = "▶ Play timeline";
  }

  function resetAll() {
    stopPlay();
    Object.assign(state, { mode: "any", sideA: "", sideB: "", q: "", showDocumented: true, showReported: true });
    $("show-documented").checked = true; $("show-reported").checked = true;
    state.actors = new Set(Object.keys(ACTORS));
    state.types = new Set(Object.keys(TYPES));
    document.querySelector('input[name="mode"][value="any"]').checked = true;
    $("side-a").value = ""; $("side-b").value = ""; $("search").value = "";
    document.querySelectorAll("#type-boxes input").forEach((i) => (i.checked = true));
    syncChips();
    map.setView([4.6, -74.1], 6);
    setRange(MIN_YEAR, MAX_YEAR);
  }

  // ───────── import / export ─────────
  function strip(e) {
    const { year, ...rest } = e;
    return rest;
  }

  function toCsv(list) {
    const cols = ["id", "date", "title", "place", "department", "lat", "lng", "precision", "type", "side_a", "side_b", "killed", "casualties", "description"];
    const q = (v) => (v == null ? "" : /[",\n]/.test(String(v)) ? `"${String(v).replace(/"/g, '""')}"` : String(v));
    return [cols.join(",")].concat(list.map((e) => cols.map((c) =>
      q(c === "side_a" ? e.sides[0] : c === "side_b" ? e.sides.slice(1).join("|") : e[c])).join(","))).join("\n");
  }

  // Copy to the clipboard (works inside sandboxed viewers) and also try a file download.
  async function exportText(name, text, mime) {
    const status = $("import-status");
    try {
      await navigator.clipboard.writeText(text);
      status.textContent = `Copied ${name.split(".").pop().toUpperCase()} of the shown events to the clipboard.`;
    } catch (e) {
      status.textContent = "Clipboard unavailable; trying a file download.";
    }
    try { download(name, text, mime); } catch (e) { /* downloads may be blocked */ }
  }

  function download(name, text, mime) {
    const a = document.createElement("a");
    a.href = URL.createObjectURL(new Blob([text], { type: mime }));
    a.download = name;
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  }

  function parseCsv(text) {
    const rows = [];
    let row = [], field = "", inQ = false;
    for (let i = 0; i < text.length; i++) {
      const c = text[i];
      if (inQ) {
        if (c === '"') { if (text[i + 1] === '"') { field += '"'; i++; } else inQ = false; }
        else field += c;
      } else if (c === '"') inQ = true;
      else if (c === ",") { row.push(field); field = ""; }
      else if (c === "\n" || c === "\r") {
        if (c === "\r" && text[i + 1] === "\n") i++;
        row.push(field); rows.push(row); row = []; field = "";
      } else field += c;
    }
    if (field || row.length) { row.push(field); rows.push(row); }
    const head = rows.shift().map((h) => h.trim());
    return rows.filter((r) => r.length > 1).map((r) => Object.fromEntries(head.map((h, i) => [h, r[i]])));
  }

  // Map a free-text actor name (e.g. UCDP side_a / side_b) to an actor key.
  function actorKey(name, year) {
    const n = String(name || "").toLowerCase();
    if (!n) return null;
    if (/government|army|police|ej[eé]rcito|polic[ií]a|armada|fuerza/.test(n)) return "state";
    if (/dissident|disidenc|emc|estado mayor|segunda marquetalia|frente 33|oliver sinisterra|embf/.test(n)) return "dissidents";
    if (/farc/.test(n)) return year && year > 2016 ? "dissidents" : "farc";
    if (/\beln\b|ej[eé]rcito de liberaci[oó]n nacional|national liberation army/.test(n)) return "eln";
    if (/clan del golfo|gaitanista|\bagc\b|\begc\b|urabe[ñn]os|usuga/.test(n)) return "clan";
    if (/\bauc\b|autodefensas unidas|accu|paramilitar/.test(n)) return "auc";
    if (/m-?19/.test(n)) return "m19";
    if (/\bepl\b|pelusos|ej[eé]rcito popular de liberaci/.test(n)) return "epl";
    return "other";
  }

  function fromUcdp(rows) {
    const out = [];
    rows.forEach((r, i) => {
      if (r.country && !/colombia/i.test(r.country)) return;
      if (r.type_of_violence === "3") return; // one-sided violence against civilians: not a confrontation
      const date = (r.date_start || r.date || "").slice(0, 10);
      const year = +date.slice(0, 4);
      const a = r.side_a ? actorKey(r.side_a, year) : actorKey(r.side_a_name, year);
      const b = r.side_b ? actorKey(r.side_b, year) : actorKey(r.side_b_name, year);
      const lat = parseFloat(r.latitude ?? r.lat), lng = parseFloat(r.longitude ?? r.lng ?? r.lon);
      if (!date || !isFinite(lat) || !isFinite(lng)) return;
      const best = r.best ?? r.killed;
      const prec = +r.where_prec;
      out.push({
        id: `ucdp-${r.id || i}`,
        date,
        title: r.dyad_name || `${r.side_a || ""} vs ${r.side_b || ""}`.trim() || "Imported event",
        place: r.where_description || r.where_coordinates || r.adm_2 || "",
        department: (r.adm_1 || "").replace(/ department$/i, ""),
        lat, lng,
        precision: prec ? (prec === 1 ? "exact" : prec <= 3 ? "town" : "area") : "town",
        sides: [a, b].filter(Boolean),
        type: r.type === undefined ? "battle" : r.type,
        killed: best === undefined || best === "" ? null : +best,
        casualties: best !== undefined && best !== "" ? `UCDP best estimate: ${best} deaths (low ${r.low ?? "?"}, high ${r.high ?? "?"}).` : "",
        description: r.source_headline || r.description || "",
        source: r.source_article ? "UCDP GED" : (r.source || "Imported")
      });
    });
    return out;
  }

  function onImport(ev) {
    const file = ev.target.files[0];
    if (!file) return;
    const status = $("import-status");
    const reader = new FileReader();
    reader.onload = () => {
      try {
        let added;
        if (/\.json$/i.test(file.name)) {
          const data = JSON.parse(reader.result);
          added = (Array.isArray(data) ? data : data.events || []).map((e) => ({
            ...e,
            sides: e.sides || [e.side_a, e.side_b].filter(Boolean).map((s) => (ACTORS[s] ? s : actorKey(s, +String(e.date).slice(0, 4))))
          }));
        } else {
          added = fromUcdp(parseCsv(reader.result));
        }
        const existing = new Set(events.map((e) => e.id));
        const fresh = added.map((e, i) => normalise(e, events.length + i)).filter((e) => !existing.has(e.id) && e.year);
        events = events.concat(fresh);
        status.textContent = `Imported ${fresh.length} event${fresh.length === 1 ? "" : "s"} from ${file.name}.`;
        render();
      } catch (err) {
        status.textContent = `Could not read ${file.name}: ${err.message}`;
      }
      ev.target.value = "";
    };
    reader.readAsText(file);
  }

  function safeUrl(u) {
    return /^https?:\/\//i.test(String(u || "")) ? esc(u) : "#";
  }

  function esc(s) {
    return String(s ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  }

  // ───────── boot ─────────
  buildControls();
  syncChips();
  setupHistogramEvents();
  render();
})();
