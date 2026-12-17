# Colombia Conflict Map

> Also in this repository: **[Job Radar](jobs/)**, a daily-refreshed board of political risk, think tank and policy jobs ([site](https://cameronbcohen-bot.github.io/Colombia-battle-mapping/jobs/)).

**Live site:** https://cameronbcohen-bot.github.io/Colombia-battle-mapping/ (after GitHub Pages is enabled, see below)

An interactive map of battles and armed confrontations in Colombia from 1960 to today:
state forces vs. FARC-EP, FARC dissidents (EMC, EMBF / Frente 33, Segunda Marquetalia),
ELN, AUC and other paramilitaries, Clan del Golfo, M-19 and EPL, plus fighting *between*
those groups.

## Run it

It is a static site with no build step. Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000   # then open http://localhost:8000
```

To publish it, enable **GitHub Pages** for the branch (Settings → Pages → deploy from branch, root folder).

## Features

- **Three views** (tabs at the top, also reachable at `#brief` and `#timeline`):
  - **Map**: the interactive map described below.
  - **Brief**: a situation summary of the latest fighting. It has key figures for the last 7, 30 or 90 days or 12 months, events by department and by actor, and cards for each new battle or attack (marked NEW if within 14 days of the data update). Edit `SITUATION_BRIEF` and `DATA_UPDATED` in `data/reported-events.js` when you add events.
  - **Timeline**: a vertical, scrollable chronology grouped by year with milestones, decade jump buttons and an oldest/newest toggle. It follows the sidebar filters. Click any event to jump to it on the map.

- Map markers coloured by the sides involved and sized by estimated deaths. A dashed outline means
  the location is approximate or the event is a prolonged war.
- Year range sliders, period presets and a **Play** button that animates the war over time.
- Actor filter, with modes "involves any selected" and "only fights between selected actors".
- **Match-up** selector, such as ELN vs. FARC dissidents or State vs. Clan del Golfo.
- Event-type filter and full-text search (place, commander, unit such as "Frente 33").
- A timeline histogram with key milestones (peace processes, group foundings). Click a year to focus on it.
- **Import** extra data as JSON in this app's format, or as a CSV from the
  [UCDP Georeferenced Event Dataset](https://ucdp.uu.se/downloads/). Actor names are mapped
  automatically, and one-sided violence against civilians is skipped.
- **Export** the filtered events as JSON or CSV.

## Data

There are two layers, and you can toggle each one under **Verification** in the app:

- `data/events.js` holds well-documented historical events.
- `data/reported-events.js` holds **press-reported** events gathered from news articles,
  NGO reports and Wikipedia chronologies (2000–Dec 2026). Each one lists its source links,
  shown in the popup. Figures are as reported and are often preliminary, disputed or official-only.

`data/events.js` holds a curated set of notable, well-documented events. It is a starting
point, not a complete record. Coordinates are approximate (each event has a `precision` field),
and casualty figures vary between sources. For systematic coverage, import UCDP GED data or
consult the CNMH *Observatorio de Memoria y Conflicto* and ACLED.

Event shape:

```js
{
  id: "elbillar-1998", date: "1998-03-03", title: "Battle of El Billar",
  place: "El Billar, Cartagena del Chairá", department: "Caquetá",
  lat: 1.20, lng: -74.70, precision: "area",        // exact | town | area
  sides: ["farc", "state"],                         // keys from ACTORS
  type: "battle",                                   // battle | assault | ambush | operation | bombing | campaign
  killed: 62, casualties: "…", description: "…"
}
```

Map tiles: © OpenStreetMap contributors © CARTO. Leaflet 1.9.4 (BSD-2) is included in `vendor/`.
