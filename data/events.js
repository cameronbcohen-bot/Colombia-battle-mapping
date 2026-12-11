/*
 * Curated dataset of notable battles, assaults, ambushes and confrontations in
 * the Colombian armed conflict, 1960 – 2025.
 *
 * IMPORTANT
 *  - Coordinates are approximate. `precision` says how close they are:
 *      "exact"  – a specific site (building, base, town centre)
 *      "town"   – the municipality / town centre nearest the fighting
 *      "area"   – a rural zone or region; the marker is only indicative
 *  - Casualty figures differ between sources (Army, NGOs, CNMH, press).
 *    `killed` is a rough best estimate used only to size markers; read `casualties`.
 *  - `type` is one of: battle, assault, ambush, operation, bombing, campaign.
 *  - `sides` holds actor keys from ACTORS below. The first is the side that
 *    initiated the action where that is known.
 *
 * Add your own events by appending objects with the same shape, or load a
 * JSON / UCDP-GED CSV file from inside the app ("Import data").
 */

window.ACTORS = {
  state:      { name: "State forces",               color: "#3b82f6", desc: "National Army, Police, Navy / Marines and Air Force." },
  farc:       { name: "FARC-EP (1964–2016)",        color: "#dc2626", desc: "Revolutionary Armed Forces of Colombia, demobilised under the 2016 peace agreement." },
  dissidents: { name: "FARC dissidents",            color: "#f97316", desc: "Post-2016 groups: Estado Mayor Central (EMC), its 2024 splinter EMBF (incl. Frente 33 in Catatumbo), Segunda Marquetalia, Frente Oliver Sinisterra." },
  eln:        { name: "ELN",                        color: "#16a34a", desc: "National Liberation Army, founded 1964." },
  auc:        { name: "AUC & paramilitaries",       color: "#ca8a04", desc: "United Self-Defence Forces of Colombia (1997–2006) and predecessor groups (ACCU etc.)." },
  clan:       { name: "Clan del Golfo (AGC/EGC)",   color: "#9333ea", desc: "Gaitanista Army / Autodefensas Gaitanistas, a.k.a. Urabeños; largest post-paramilitary organisation." },
  m19:        { name: "M-19",                       color: "#0891b2", desc: "19th of April Movement, urban guerrilla, demobilised 1990." },
  epl:        { name: "EPL",                        color: "#db2777", desc: "Popular Liberation Army; main body demobilised 1991, remnant 'Los Pelusos' in Catatumbo." },
  other:      { name: "Other armed groups",         color: "#64748b", desc: "Peasant self-defence groups, Quintín Lame, local criminal structures, etc." }
};

window.EVENT_TYPES = {
  battle:    "Battle / armed clash",
  assault:   "Assault on base or town",
  ambush:    "Ambush",
  operation: "Military operation / airstrike",
  bombing:   "Explosive attack on forces",
  campaign:  "Prolonged inter-group war"
};

window.MILESTONES = [
  { year: 1964, label: "Marquetalia; FARC founded (formally 1966)" },
  { year: 1965, label: "ELN's first action at Simacota" },
  { year: 1967, label: "EPL founded" },
  { year: 1974, label: "M-19 founded" },
  { year: 1984, label: "La Uribe ceasefire with FARC" },
  { year: 1990, label: "M-19 peace agreement" },
  { year: 1991, label: "EPL demobilises; new Constitution" },
  { year: 1997, label: "AUC federation formed" },
  { year: 1998, label: "Caguán demilitarised zone (to 2002)" },
  { year: 2002, label: "Caguán talks collapse; Democratic Security" },
  { year: 2003, label: "AUC demobilisation (2003–2006)" },
  { year: 2012, label: "Havana talks with FARC begin" },
  { year: 2016, label: "Final peace agreement with FARC" },
  { year: 2019, label: "Segunda Marquetalia announced" },
  { year: 2022, label: "'Total Peace' policy" },
  { year: 2024, label: "EMC splits (Mordisco vs. Calarcá)" },
  { year: 2025, label: "Catatumbo crisis; ELN talks suspended" },
  { year: 2026, label: "De la Espriella takes office (Aug); air strikes escalate" }
];

window.CONFLICT_EVENTS = [
  // ───────────────────────────── 1960s ─────────────────────────────
  {
    id: "marquetalia-1964", date: "1964-05-27", title: "Operation Marquetalia",
    place: "Marquetalia, Planadas", department: "Tolima", lat: 3.20, lng: -75.85, precision: "area",
    sides: ["state", "farc"], type: "operation",
    killed: null, casualties: "Low recorded casualties; ~16,000 troops deployed against ~50 armed peasants.",
    description: "Army offensive against the communist peasant enclave led by Manuel Marulanda. The survivors' flight and the later Southern Bloc conferences are treated as the founding of the FARC."
  },
  {
    id: "simacota-1965", date: "1965-01-07", title: "ELN takes Simacota",
    place: "Simacota", department: "Santander", lat: 6.443, lng: -73.337, precision: "town",
    sides: ["eln", "state"], type: "assault",
    killed: 7, casualties: "Several police and soldiers killed.",
    description: "First public armed action of the ELN: the group occupied the town, attacked the police post and read the Simacota Manifesto."
  },
  {
    id: "riochiquito-1965", date: "1965-09-15", title: "Riochiquito operation",
    place: "Riochiquito, Páez", department: "Cauca", lat: 2.78, lng: -75.98, precision: "area",
    sides: ["state", "farc"], type: "operation",
    killed: null, casualties: "Casualties not well documented.",
    description: "Army campaign against the remaining 'independent republics' of peasant self-defence in Tierradentro, continuing the Marquetalia offensive."
  },
  {
    id: "patiocemento-1966", date: "1966-02-15", title: "Patio Cemento – death of Camilo Torres",
    place: "Patio Cemento, El Carmen de Chucurí", department: "Santander", lat: 6.72, lng: -73.52, precision: "area",
    sides: ["eln", "state"], type: "ambush",
    killed: 6, casualties: "Priest-guerrilla Camilo Torres and several others killed.",
    description: "An ELN ambush on an Army patrol turned against the guerrillas; Camilo Torres Restrepo was killed in his first combat, becoming an icon of the left."
  },

  // ───────────────────────────── 1970s ─────────────────────────────
  {
    id: "anori-1973", date: "1973-08-07", title: "Operation Anorí",
    place: "Anorí", department: "Antioquia", lat: 7.074, lng: -75.148, precision: "area",
    sides: ["state", "eln"], type: "operation",
    killed: 100, casualties: "Well over a hundred ELN fighters killed or captured over Aug–Oct 1973, incl. Manuel and Antonio Vásquez Castaño.",
    description: "Army encirclement campaign that nearly destroyed the ELN. Fabio Vásquez Castaño later left for Cuba; the group took a decade to recover."
  },

  // ───────────────────────────── 1980s ─────────────────────────────
  {
    id: "yarumales-1985", date: "1984-12-15", title: "Battle of Yarumales",
    place: "Yarumales, Corinto", department: "Cauca", lat: 3.20, lng: -76.20, precision: "area",
    sides: ["state", "m19"], type: "battle",
    killed: 30, casualties: "Dozens killed on both sides across ~25 days of fighting.",
    description: "Army offensive against the M-19 camp in the Cauca highlands during the ceasefire period, lasting from December 1984 into January 1985."
  },
  {
    id: "palacio-1985", date: "1985-11-06", title: "Palace of Justice siege",
    place: "Palace of Justice, Bogotá", department: "Bogotá D.C.", lat: 4.5981, lng: -74.0758, precision: "exact",
    sides: ["m19", "state"], type: "assault",
    killed: 98, casualties: "Around 98 dead, incl. 11 Supreme Court justices; some 11 people disappeared after the Army retook the building.",
    description: "The M-19 seized the Palace of Justice and took hundreds hostage. The Army's 27-hour counter-assault with tanks and fire destroyed the building."
  },
  {
    id: "caqueta-1987", date: "1987-06-16", title: "FARC ambush in Caquetá",
    place: "Puerto Rico (area)", department: "Caquetá", lat: 1.91, lng: -75.16, precision: "area",
    sides: ["farc", "state"], type: "ambush",
    killed: 27, casualties: "About 27 soldiers killed.",
    description: "An ambush on an Army convoy that badly damaged the 1984 La Uribe truce, which broke down in the following years."
  },

  // ───────────────────────────── 1990s ─────────────────────────────
  {
    id: "casaverde-1990", date: "1990-12-09", title: "Assault on Casa Verde",
    place: "Casa Verde, La Uribe", department: "Meta", lat: 3.27, lng: -74.40, precision: "area",
    sides: ["state", "farc"], type: "operation",
    killed: 40, casualties: "Dozens killed; FARC leadership escaped.",
    description: "On the day of the Constituent Assembly vote the Army attacked the FARC Secretariat's headquarters, ending the La Uribe process and opening a new phase of war."
  },
  {
    id: "puerres-1996", date: "1996-04-15", title: "Puerres ambush",
    place: "Puerres", department: "Nariño", lat: 0.885, lng: -77.503, precision: "area",
    sides: ["farc", "state"], type: "ambush",
    killed: 31, casualties: "About 31 soldiers killed.",
    description: "FARC ambush on an Army patrol in the Andes of Nariño, one of the deadliest of the mid-1990s."
  },
  {
    id: "lasdelicias-1996", date: "1996-08-30", title: "Las Delicias base overrun",
    place: "Las Delicias, Puerto Leguízamo", department: "Putumayo", lat: -0.05, lng: -74.90, precision: "area",
    sides: ["farc", "state"], type: "assault",
    killed: 27, casualties: "27+ soldiers killed and ~60 captured.",
    description: "FARC fronts overran an Army base on the Caquetá river. The captured soldiers were held until 1997 — the start of the large-scale FARC offensives of 1996–1998."
  },
  {
    id: "patascoy-1997", date: "1997-12-21", title: "Patascoy hill attack",
    place: "Cerro Patascoy", department: "Nariño / Putumayo", lat: 1.05, lng: -77.12, precision: "area",
    sides: ["farc", "state"], type: "assault",
    killed: 10, casualties: "10 soldiers killed, 18 captured (some held for over a decade).",
    description: "Attack on an Army communications relay station on Patascoy hill."
  },
  {
    id: "elbillar-1998", date: "1998-03-03", title: "Battle of El Billar",
    place: "El Billar, Cartagena del Chairá", department: "Caquetá", lat: 1.20, lng: -74.70, precision: "area",
    sides: ["farc", "state"], type: "battle",
    killed: 62, casualties: "About 62 soldiers killed and 43 captured from the 52nd Counter-guerrilla Battalion.",
    description: "Worst single defeat of the Colombian Army: FARC's Southern Bloc destroyed an elite mobile battalion in the jungle."
  },
  {
    id: "miraflores-1998", date: "1998-08-03", title: "Assault on Miraflores",
    place: "Miraflores", department: "Guaviare", lat: 1.336, lng: -71.951, precision: "town",
    sides: ["farc", "state"], type: "assault",
    killed: 30, casualties: "Dozens of police and soldiers killed; over 100 captured.",
    description: "FARC attacked the anti-narcotics base and town during the 1998 'August offensive', taking one of the largest groups of prisoners in the war."
  },
  {
    id: "mitu-1998", date: "1998-11-01", title: "Seizure of Mitú",
    place: "Mitú", department: "Vaupés", lat: 1.198, lng: -70.173, precision: "town",
    sides: ["farc", "state"], type: "assault",
    killed: 40, casualties: "Police and civilians killed; ~60 police captured. Dozens of guerrillas killed in the counter-attack.",
    description: "FARC took a departmental capital for three days. The Army retook it using an airstrip in Brazil."
  },
  {
    id: "paramillo-1998", date: "1998-12-21", title: "FARC offensive on Nudo de Paramillo",
    place: "Nudo de Paramillo", department: "Córdoba / Antioquia", lat: 7.35, lng: -75.95, precision: "area",
    sides: ["farc", "auc"], type: "battle",
    killed: 50, casualties: "Dozens of combatants killed (figures disputed).",
    description: "FARC fronts attacked the mountain stronghold of AUC leader Carlos Castaño; the paramilitaries held."
  },
  {
    id: "puertolleras-1999", date: "1999-07-08", title: "Battle of Puerto Lleras",
    place: "Puerto Lleras", department: "Meta", lat: 3.27, lng: -73.37, precision: "town",
    sides: ["farc", "state"], type: "battle",
    killed: 80, casualties: "Many guerrillas killed by air-supported counterattack; police and civilians also killed.",
    description: "Part of a large FARC offensive in July 1999. The response with helicopter gunships and night-flying aircraft is seen as the start of the military's recovery."
  },
  {
    id: "jurado-1999", date: "1999-12-12", title: "Assault on Juradó",
    place: "Juradó", department: "Chocó", lat: 7.104, lng: -77.763, precision: "town",
    sides: ["farc", "state"], type: "assault",
    killed: 30, casualties: "Around 30 marines and police killed.",
    description: "FARC overran the naval infantry post in this Pacific town near the Panamanian border."
  },

  // ───────────────────────────── 2000s ─────────────────────────────
  {
    id: "barranca-2000", date: "2000-12-01", title: "Paramilitary takeover of Barrancabermeja",
    place: "Barrancabermeja", department: "Santander", lat: 7.065, lng: -73.854, precision: "town",
    sides: ["auc", "eln"], type: "campaign",
    killed: 300, casualties: "Hundreds killed (mostly civilians) in 2000–2001.",
    description: "The AUC's Bloque Central Bolívar drove ELN and FARC urban militias out of the oil city's working-class districts."
  },
  {
    id: "sanlucas-2000", date: "2000-03-01", title: "AUC offensive in Sur de Bolívar",
    place: "Serranía de San Lucas", department: "Bolívar", lat: 7.75, lng: -74.35, precision: "area",
    sides: ["auc", "eln"], type: "campaign",
    killed: 200, casualties: "Hundreds of combatants and civilians killed (estimates vary).",
    description: "Paramilitary campaign against the ELN's historic stronghold, also aimed at blocking a planned ELN demilitarised zone."
  },
  {
    id: "dabeiba-2000", date: "2000-10-18", title: "Battle of Dabeiba",
    place: "Dabeiba", department: "Antioquia", lat: 7.00, lng: -76.26, precision: "town",
    sides: ["farc", "state"], type: "battle",
    killed: 25, casualties: "About 22 soldiers killed, incl. the crew and troops of a downed helicopter.",
    description: "FARC attack on the town and the reinforcements sent to it; an Army Black Hawk was shot down."
  },
  {
    id: "gatonegro-2001", date: "2001-02-01", title: "Operation Black Cat (Gato Negro)",
    place: "Barrancominas", department: "Guainía", lat: 3.49, lng: -69.81, precision: "area",
    sides: ["state", "farc"], type: "operation",
    killed: 30, casualties: "Dozens of FARC fighters killed; Brazilian trafficker Fernandinho Beira-Mar captured in April.",
    description: "Army offensive against the FARC 16th Front's cocaine-for-arms hub in the eastern plains."
  },
  {
    id: "tanatos-2002", date: "2002-02-20", title: "Retaking the Caguán zone (Operation Tánatos)",
    place: "San Vicente del Caguán", department: "Caquetá", lat: 2.115, lng: -74.770, precision: "area",
    sides: ["state", "farc"], type: "operation",
    killed: null, casualties: "Air strikes on FARC sites; casualties poorly reported.",
    description: "After the Caguán peace talks collapsed, troops and aircraft moved into the 42,000 km² demilitarised zone."
  },
  {
    id: "bojaya-2002", date: "2002-05-02", title: "Battle of Bojayá",
    place: "Bellavista, Bojayá", department: "Chocó", lat: 6.556, lng: -76.885, precision: "exact",
    sides: ["farc", "auc"], type: "battle",
    killed: 119, casualties: "Around 79–119 civilians killed when a FARC gas-cylinder bomb hit the church where they sheltered.",
    description: "FARC fighters attacking AUC paramilitaries in the town fired improvised mortars; one struck the church. One of the war's worst atrocities."
  },
  {
    id: "orion-2002", date: "2002-10-16", title: "Operation Orión – Comuna 13",
    place: "Comuna 13, Medellín", department: "Antioquia", lat: 6.255, lng: -75.615, precision: "exact",
    sides: ["state", "farc", "eln"], type: "operation",
    killed: 20, casualties: "Several deaths during the operation; dozens of people later disappeared.",
    description: "Army and police offensive against FARC, ELN and CAP urban militias. Paramilitaries of the Bloque Cacique Nutibara moved in afterwards; it is linked to the La Escombrera disappearances."
  },
  {
    id: "metro-2003", date: "2003-05-01", title: "Destruction of the Bloque Metro",
    place: "San Roque (area)", department: "Antioquia", lat: 6.48, lng: -75.02, precision: "area",
    sides: ["auc", "auc"], type: "campaign",
    killed: 100, casualties: "Many fighters killed in 2002–2003.",
    description: "Intra-paramilitary war: the Bloque Metro, which refused to join the AUC's narco-dominated line and talks, was wiped out by Bloque Cacique Nutibara and Bloque Central Bolívar."
  },
  {
    id: "iscuande-2005", date: "2005-02-01", title: "Attack on Iscuandé marine base",
    place: "Santa Bárbara de Iscuandé", department: "Nariño", lat: 2.45, lng: -77.97, precision: "town",
    sides: ["farc", "state"], type: "assault",
    killed: 16, casualties: "16 marines killed.",
    description: "One of a wave of FARC attacks early in 2005 known as the 'Resistance Plan' against the Uribe government's offensive."
  },
  {
    id: "teteye-2005", date: "2005-06-25", title: "Teteyé attack",
    place: "Teteyé, Puerto Asís", department: "Putumayo", lat: 0.30, lng: -76.20, precision: "area",
    sides: ["farc", "state"], type: "assault",
    killed: 22, casualties: "About 22 soldiers killed.",
    description: "FARC 48th Front attacked troops guarding oil infrastructure near the Ecuadorian border."
  },
  {
    id: "vistahermosa-2005", date: "2005-12-27", title: "Vista Hermosa ambush",
    place: "Vista Hermosa", department: "Meta", lat: 3.12, lng: -73.75, precision: "area",
    sides: ["farc", "state"], type: "ambush",
    killed: 29, casualties: "29 soldiers killed.",
    description: "FARC ambushed troops protecting coca eradicators near La Macarena national park."
  },
  {
    id: "arauca-2006", date: "2006-01-01", title: "FARC–ELN war in Arauca",
    place: "Tame / Arauquita / Saravena", department: "Arauca", lat: 6.46, lng: -71.74, precision: "area",
    sides: ["farc", "eln"], type: "campaign",
    killed: 800, casualties: "Hundreds killed (many civilians) between 2006 and ~2010.",
    description: "The two guerrillas fought for control of the oil-rich border department and its population until a 2009–2010 pact."
  },
  {
    id: "solnaciente-2007", date: "2007-09-01", title: "Operation Sol Naciente – death of 'Negro Acacio'",
    place: "Barrancominas region", department: "Guainía / Vichada", lat: 3.40, lng: -69.90, precision: "area",
    sides: ["state", "farc"], type: "operation",
    killed: 10, casualties: "Commander Tomás Medina ('Negro Acacio') and others killed.",
    description: "Air strike on the FARC 16th Front commander, accused of running the group's cocaine exports."
  },
  {
    id: "aromo-2007", date: "2007-10-24", title: "Operation Aromo – death of 'Martín Caballero'",
    place: "Montes de María", department: "Bolívar", lat: 9.70, lng: -75.20, precision: "area",
    sides: ["state", "farc"], type: "operation",
    killed: 20, casualties: "About 20 FARC fighters killed incl. commander Martín Caballero.",
    description: "Bombing and ground assault that dismantled the FARC 37th Front on the Caribbean coast."
  },
  {
    id: "fenix-2008", date: "2008-03-01", title: "Operation Fénix – death of Raúl Reyes",
    place: "Angostura, Sucumbíos (Ecuador)", department: "Putumayo border", lat: 0.29, lng: -76.67, precision: "area",
    sides: ["state", "farc"], type: "operation",
    killed: 25, casualties: "About 25 killed, incl. Secretariat member Raúl Reyes.",
    description: "Air strike and raid on a FARC camp ~1.8 km inside Ecuador — the first killing of a Secretariat member, sparking a regional diplomatic crisis."
  },
  {
    id: "jaque-2008", date: "2008-07-02", title: "Operation Jaque",
    place: "Guaviare (pick-up site)", department: "Guaviare", lat: 2.20, lng: -72.50, precision: "area",
    sides: ["state", "farc"], type: "operation",
    killed: 0, casualties: "No casualties; 15 hostages freed, incl. Íngrid Betancourt and three US contractors.",
    description: "Intelligence deception in which soldiers posing as a humanitarian mission flew the hostages out."
  },

  // ───────────────────────────── 2010s ─────────────────────────────
  {
    id: "sodoma-2010", date: "2010-09-22", title: "Operation Sodoma – death of 'Mono Jojoy'",
    place: "Sierra de La Macarena", department: "Meta", lat: 2.55, lng: -74.00, precision: "area",
    sides: ["state", "farc"], type: "operation",
    killed: 20, casualties: "About 20 killed incl. military commander Jorge Briceño ('Mono Jojoy').",
    description: "Massive bombing of the FARC Eastern Bloc's headquarters."
  },
  {
    id: "odiseo-2011", date: "2011-11-04", title: "Operation Odiseo – death of Alfonso Cano",
    place: "Chirriadero, Suárez", department: "Cauca", lat: 2.90, lng: -76.73, precision: "area",
    sides: ["state", "farc"], type: "operation",
    killed: 5, casualties: "FARC commander-in-chief Alfonso Cano killed.",
    description: "Air and ground operation that killed the FARC's top leader; his successor Timochenko went on to negotiate peace."
  },
  {
    id: "giovanni-2012", date: "2012-01-01", title: "Death of Juan de Dios Úsuga ('Giovanni')",
    place: "Acandí", department: "Chocó", lat: 8.51, lng: -77.28, precision: "area",
    sides: ["state", "clan"], type: "operation",
    killed: 1, casualties: "Co-founder of the Urabeños killed by police.",
    description: "His killing provoked the group's first 'paro armado' (armed strike) across the Caribbean coast in January 2012."
  },
  {
    id: "buenosaires-2015", date: "2015-04-14", title: "La Esperanza attack",
    place: "La Esperanza, Buenos Aires", department: "Cauca", lat: 3.02, lng: -76.64, precision: "area",
    sides: ["farc", "state"], type: "assault",
    killed: 11, casualties: "11 soldiers killed.",
    description: "FARC attack during its unilateral ceasefire; President Santos resumed aerial bombardment in response."
  },
  {
    id: "agamenon-2015", date: "2015-02-01", title: "Operation Agamenón launched",
    place: "Urabá", department: "Antioquia / Chocó", lat: 8.09, lng: -76.73, precision: "area",
    sides: ["state", "clan"], type: "campaign",
    killed: 100, casualties: "Hundreds of members killed or captured over the following years.",
    description: "Long-running joint police-military campaign against the Clan del Golfo leadership in Urabá."
  },
  {
    id: "guapi-2015", date: "2015-05-21", title: "Guapi bombing",
    place: "Guapi", department: "Cauca", lat: 2.57, lng: -77.89, precision: "area",
    sides: ["state", "farc"], type: "operation",
    killed: 26, casualties: "26 FARC fighters killed.",
    description: "Air strike on the 29th Front in retaliation for La Esperanza; FARC then suspended its ceasefire for two months."
  },
  {
    id: "barranquilla-2018", date: "2018-01-27", title: "Barranquilla police station bombing",
    place: "San José station, Barranquilla", department: "Atlántico", lat: 10.96, lng: -74.80, precision: "exact",
    sides: ["eln", "state"], type: "bombing",
    killed: 7, casualties: "5–7 police killed, dozens wounded.",
    description: "ELN bombing during the morning formation, which led the government to suspend talks in Quito."
  },
  {
    id: "catatumbo-2018", date: "2018-03-14", title: "ELN–EPL war in Catatumbo",
    place: "Hacarí / San Calixto / El Tarra", department: "Norte de Santander", lat: 8.32, lng: -73.15, precision: "area",
    sides: ["eln", "epl"], type: "campaign",
    killed: 150, casualties: "Many combatants and civilians killed; tens of thousands displaced (2018–2020).",
    description: "Fight for the coca and border routes vacated by FARC, between the ELN and the EPL remnant ('Los Pelusos')."
  },
  {
    id: "guacho-2018", date: "2018-12-21", title: "Death of 'Guacho'",
    place: "Rural Tumaco", department: "Nariño", lat: 1.55, lng: -78.65, precision: "area",
    sides: ["state", "dissidents"], type: "operation",
    killed: 1, casualties: "Frente Oliver Sinisterra leader Walter Arizala ('Guacho') killed.",
    description: "Commander of the dissident group behind the kidnapping and killing of an Ecuadorian press team earlier in 2018."
  },
  {
    id: "santander-2019", date: "2019-01-17", title: "General Santander Police Academy bombing",
    place: "General Santander school, Bogotá", department: "Bogotá D.C.", lat: 4.59, lng: -74.12, precision: "exact",
    sides: ["eln", "state"], type: "bombing",
    killed: 23, casualties: "22 cadets killed plus the bomber; ~70 wounded.",
    description: "ELN car bomb that ended peace talks with the Duque government."
  },
  {
    id: "aguasclaras-2019", date: "2019-08-29", title: "Aguas Claras bombing",
    place: "Aguas Claras, San Vicente del Caguán", department: "Caquetá", lat: 2.00, lng: -74.50, precision: "area",
    sides: ["state", "dissidents"], type: "operation",
    killed: 18, casualties: "At least 8 minors among those killed; commander 'Gildardo Cucho' killed.",
    description: "Air strike on a FARC dissident camp; revelations about the children killed forced the defence minister to resign."
  },

  // ───────────────────────────── 2020s ─────────────────────────────
  {
    id: "cucuta-2021", date: "2021-06-15", title: "Car bomb at 30th Brigade, Cúcuta",
    place: "30th Brigade, Cúcuta", department: "Norte de Santander", lat: 7.89, lng: -72.50, precision: "exact",
    sides: ["dissidents", "state"], type: "bombing",
    killed: 0, casualties: "36 wounded, incl. US advisers present.",
    description: "Attack attributed to the FARC dissident Frente 33."
  },
  {
    id: "duqueheli-2021", date: "2021-06-25", title: "President's helicopter shot at",
    place: "Near Cúcuta (from Sardinata)", department: "Norte de Santander", lat: 7.98, lng: -72.55, precision: "area",
    sides: ["dissidents", "state"], type: "battle",
    killed: 0, casualties: "Helicopter hit by rifle fire; no injuries.",
    description: "The helicopter carrying President Duque was hit while flying over Catatumbo; authorities blamed the Frente 33."
  },
  {
    id: "osiris-2021", date: "2021-10-23", title: "Operation Osiris – capture of 'Otoniel'",
    place: "Rural Necoclí", department: "Antioquia", lat: 8.42, lng: -76.78, precision: "area",
    sides: ["state", "clan"], type: "operation",
    killed: 1, casualties: "Clan del Golfo leader Dairo Antonio Úsuga captured; one police officer killed.",
    description: "His extradition in May 2022 triggered a Clan del Golfo armed strike across 11 departments."
  },
  {
    id: "arauca-2022", date: "2022-01-02", title: "ELN vs. FARC dissidents in Arauca",
    place: "Tame / Fortul / Saravena", department: "Arauca", lat: 6.95, lng: -71.88, precision: "area",
    sides: ["eln", "dissidents"], type: "campaign",
    killed: 100, casualties: "Dozens killed in the first days of January 2022; fighting continued on both sides of the Venezuelan border.",
    description: "War between the ELN and the dissident 10th and 28th Fronts (EMC) over the border corridor."
  },
  {
    id: "choco-2022", date: "2022-06-01", title: "ELN vs. Clan del Golfo in Chocó",
    place: "Alto Baudó / Medio San Juan", department: "Chocó", lat: 5.30, lng: -76.70, precision: "area",
    sides: ["eln", "clan"], type: "campaign",
    killed: 100, casualties: "Repeated clashes; thousands of Afro-Colombian and indigenous residents confined or displaced (2020–present).",
    description: "Struggle for the San Juan and Baudó river routes to the Pacific."
  },
  {
    id: "surbolivar-2023", date: "2023-07-01", title: "ELN vs. Clan del Golfo in Sur de Bolívar",
    place: "Santa Rosa del Sur / Serranía de San Lucas", department: "Bolívar", lat: 7.96, lng: -74.05, precision: "area",
    sides: ["clan", "eln"], type: "campaign",
    killed: 50, casualties: "Recurring clashes and displacement (2023–2025).",
    description: "Clan del Golfo push into the gold-mining and coca areas held by the ELN."
  },
  {
    id: "puertojordan-2024", date: "2024-09-17", title: "Puerto Jordán base bombing",
    place: "Puerto Jordán, Arauquita", department: "Arauca", lat: 6.80, lng: -71.35, precision: "area",
    sides: ["eln", "state"], type: "bombing",
    killed: 2, casualties: "2 soldiers killed, ~26 wounded.",
    description: "ELN truck bomb on a military post shortly after the end of its ceasefire; the government froze talks."
  },
  {
    id: "perseo-2024", date: "2024-10-12", title: "Operation Perseo – El Plateado",
    place: "El Plateado, Argelia", department: "Cauca", lat: 2.27, lng: -77.07, precision: "town",
    sides: ["state", "dissidents"], type: "operation",
    killed: 20, casualties: "Repeated clashes; soldiers, dissidents and civilians killed over months.",
    description: "Army and police entered the coca hub held by the Carlos Patiño Front (EMBF), long a no-go area for the state."
  },
  {
    id: "catatumbo-2025", date: "2025-01-16", title: "Catatumbo offensive: ELN vs. Frente 33",
    place: "Tibú / Teorama / El Tarra", department: "Norte de Santander", lat: 8.64, lng: -72.74, precision: "area",
    sides: ["eln", "dissidents"], type: "campaign",
    killed: 80, casualties: "80+ killed in the first weeks; over 50,000 displaced — the largest displacement in recent Colombian history.",
    description: "The ELN launched a surprise offensive against the FARC dissident Frente 33 and the social leaders it accused of supporting it. The government declared a state of internal commotion and suspended talks with the ELN."
  },
  {
    id: "guaviare-2025", date: "2025-01-20", title: "Dissident infighting in Guaviare",
    place: "El Retorno / Calamar", department: "Guaviare", lat: 2.33, lng: -72.63, precision: "area",
    sides: ["dissidents", "dissidents"], type: "campaign",
    killed: 20, casualties: "About 20 fighters killed in clashes in January 2025.",
    description: "Fighting between the EMC faction of 'Iván Mordisco' and the EMBF of 'Calarcá' over the Amazon frontier, after the 2024 split."
  },
  {
    id: "amalfi-2025", date: "2025-08-21", title: "Police helicopter downed in Amalfi",
    place: "Amalfi", department: "Antioquia", lat: 6.91, lng: -75.08, precision: "area",
    sides: ["dissidents", "state"], type: "assault",
    killed: 13, casualties: "13 police killed.",
    description: "A police helicopter supporting coca eradication was brought down by a drone attack attributed to the FARC dissident 36th Front; the same day a truck bomb hit an air base in Cali."
  },
  {
    id: "guaviare-bomb-2025", date: "2025-11-10", title: "Air strike on Mordisco faction",
    place: "Guaviare (rural)", department: "Guaviare", lat: 1.96, lng: -72.65, precision: "area",
    sides: ["state", "dissidents"], type: "operation",
    killed: 19, casualties: "About 19 fighters reported killed, minors among them.",
    description: "One of the air strikes ordered after President Petro lifted his suspension of bombings against groups outside peace talks."
  }
];
