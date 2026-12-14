/*
 * Press-reported events, gathered from news articles, NGO/think-tank reports and
 * Wikipedia chronologies (December 2026).
 *
 * These carry `verification: "reported"`: they have been reported in the media
 * but figures are often preliminary, disputed, or come from a single side
 * (usually the government or the Army). Every event lists the articles it is
 * based on in `sources`. Treat death tolls as "as reported", not as fact.
 *
 * Same shape as data/events.js. Dates with only a year or year-month are
 * events whose exact day was not given in the reports.
 */

window.REPORTED_EVENTS = [
  // ───────────────────────────── 2000s ─────────────────────────────
  {
    id: "r-roncesvalles-2000", date: "2000-07-14", title: "FARC takeover of Roncesvalles",
    place: "Roncesvalles", department: "Tolima", lat: 4.01, lng: -75.61, precision: "town",
    sides: ["farc", "state"], type: "assault", killed: 14,
    casualties: "Reported: 13 police officers and one resident killed.",
    description: "Around a hundred FARC fighters attacked and destroyed the police station.",
    sources: [
      { label: "Wikipedia ES – Cronología 2000–2019", url: "https://es.wikipedia.org/wiki/Anexo:Cronolog%C3%ADa_del_Conflicto_armado_interno_de_colombia_entre_2000_y_2019" },
      { label: "Dejusticia – La guerra en movimiento: tomas guerrilleras", url: "https://www.dejusticia.org/wp-content/uploads/2021/09/La-guerra-en-movimiento-Tomas-Guerrilleras.pdf" }
    ]
  },
  {
    id: "r-granada-2000", date: "2000-12-07", title: "FARC takeover of Granada",
    place: "Granada", department: "Antioquia", lat: 6.14, lng: -75.18, precision: "town",
    sides: ["farc", "state"], type: "assault", killed: null,
    casualties: "Toll not given in the sources found; the town centre was largely destroyed by a car bomb.",
    description: "FARC Fronts 34 and 47 attacked the town in eastern Antioquia.",
    sources: [
      { label: "Wikipedia ES – Cronología FARC-EP 1990–2002", url: "https://es.wikipedia.org/wiki/Anexo:Cronolog%C3%ADa_de_las_FARC-EP_entre_1990-2002" }
    ]
  },
  {
    id: "r-paramillo-2001", date: "2001-02", title: "FARC attack on AUC base at Nudo de Paramillo",
    place: "Nudo de Paramillo", department: "Córdoba", lat: 7.42, lng: -75.88, precision: "area",
    sides: ["farc", "auc"], type: "battle", killed: 33,
    casualties: "Reported: 33 paramilitaries killed.",
    description: "Renewed FARC offensive against the AUC's mountain stronghold.",
    sources: [
      { label: "Wikipedia ES – Colombia en 2001", url: "https://es.wikipedia.org/wiki/Anexo:Colombia_en_2001" }
    ]
  },
  {
    id: "r-puertolibertador-2001", date: "2001-04", title: "FARC–AUC fighting in southern Córdoba",
    place: "Puerto Libertador / Montelíbano", department: "Córdoba", lat: 7.89, lng: -75.67, precision: "area",
    sides: ["farc", "auc", "state"], type: "battle", killed: 60,
    casualties: "Reported: about 60 guerrillas killed in clashes with the AUC and then the Army.",
    description: "FARC's Northwestern Bloc fought paramilitaries, after which the Army joined the fighting.",
    sources: [
      { label: "Wikipedia ES – Colombia en 2001", url: "https://es.wikipedia.org/wiki/Anexo:Colombia_en_2001" }
    ]
  },
  {
    id: "r-coreguaje-2001", date: "2001-06", title: "Attempted takeover of Coreguaje base",
    place: "Puerto Leguízamo", department: "Putumayo", lat: -0.19, lng: -74.78, precision: "area",
    sides: ["farc", "state"], type: "assault", killed: 56,
    casualties: "Reported: 30 soldiers and 26 guerrillas killed.",
    description: "FARC assault on a military base on the Putumayo/Caquetá rivers. A single chronology reports it, so treat it as unconfirmed.",
    sources: [
      { label: "Wikipedia ES – Colombia en 2001", url: "https://es.wikipedia.org/wiki/Anexo:Colombia_en_2001" }
    ]
  },
  {
    id: "r-guaviare-2001", date: "2001-06", title: "FARC vs. self-defence groups in Guaviare",
    place: "Guaviare (rural)", department: "Guaviare", lat: 2.57, lng: -72.64, precision: "area",
    sides: ["farc", "auc"], type: "battle", killed: 10,
    casualties: "Reported: 10 dead.",
    description: "Clashes between FARC and paramilitary self-defence groups contesting the coca region.",
    sources: [
      { label: "Wikipedia ES – Colombia en 2001", url: "https://es.wikipedia.org/wiki/Anexo:Colombia_en_2001" }
    ]
  },
  {
    id: "r-segovia-2002", date: "2002-08", title: "Army vs. AUC Bloque Metro in Segovia",
    place: "Segovia", department: "Antioquia", lat: 7.08, lng: -74.70, precision: "town",
    sides: ["state", "auc"], type: "battle", killed: 24,
    casualties: "Reported: 24 paramilitaries killed.",
    description: "A rare large clash between the Army and an AUC unit, the dissident Bloque Metro.",
    sources: [
      { label: "Wikipedia ES – Hechos de violencia 2002–2018", url: "https://es.wikipedia.org/wiki/Anexo:Hechos_de_violencia_del_Conflicto_armado_interno_de_Colombia_entre_2002-2018" }
    ]
  },
  {
    id: "r-montelibano-2006", date: "2006-10-31", title: "Two FARC attacks on police in Montelíbano",
    place: "Montelíbano", department: "Córdoba", lat: 7.98, lng: -75.42, precision: "area",
    sides: ["farc", "state"], type: "ambush", killed: 16,
    casualties: "Reported: at least 16 police killed, most in an ambush.",
    description: "Attributed by local authorities to a FARC front operating in southern Córdoba.",
    sources: [
      { label: "Infobae (EFE), 1 Nov 2006", url: "https://www.infobae.com/2006/11/01/284236-dos-ataques-las-farc-dejan-16-policias-muertos/" }
    ]
  },
  {
    id: "r-abrego-2006", date: "2006-12-01", title: "Pozo Hondo ambush",
    place: "Pozo Hondo, Ábrego", department: "Norte de Santander", lat: 8.08, lng: -73.22, precision: "area",
    sides: ["farc", "state"], type: "ambush", killed: 17,
    casualties: "Reported: 2 NCOs and 15 soldiers killed.",
    description: "FARC ambush on an Army patrol. Press at the time called it one of the year's heaviest blows.",
    sources: [
      { label: "La Nueva (Télam), 2 Dec 2006", url: "https://www.lanueva.com/nota/2006-12-2-9-0-0-cruenta-emboscada" }
    ]
  },
  {
    id: "r-landazuri-2007", date: "2007-05-08", title: "Landázuri bombing of eradication escort",
    place: "Landázuri", department: "Santander", lat: 6.22, lng: -73.81, precision: "area",
    sides: ["farc", "state"], type: "bombing", killed: 9,
    casualties: "Reported: at least 9 police killed.",
    description: "An explosive charge hit a truck carrying police who were protecting manual coca eradicators.",
    sources: [
      { label: "Emol, 9 May 2007", url: "https://www.emol.com/noticias/internacional/2007/05/09/255288/nueve-policias-mueren-en-emboscada-de-las-farc-en-colombia.html" }
    ]
  },
  {
    id: "r-corinto-2009", date: "2009", title: "FARC attack in Corinto: worst blow of 2009",
    place: "Corinto", department: "Cauca", lat: 3.17, lng: -76.26, precision: "area",
    sides: ["farc", "state"], type: "assault", killed: 9,
    casualties: "Reported: 9 soldiers killed. 6 more had been killed in Toribío and Corinto in February.",
    description: "El Tiempo called this the heaviest blow against the security forces that year.",
    sources: [
      { label: "El Tiempo archive", url: "https://www.eltiempo.com/archivo/documento/CMS-6557808" },
      { label: "El Tiempo – El peor golpe al Ejército en 2009", url: "https://www.eltiempo.com/amp/archivo/documento/MAM-3710179" }
    ]
  },
  {
    id: "r-toribio-2009", date: "2009-10-07", title: "20-hour siege of Toribío",
    place: "Toribío", department: "Cauca", lat: 2.95, lng: -76.27, precision: "town",
    sides: ["farc", "state"], type: "assault", killed: null,
    casualties: "14 police held the station for about 20 hours; casualties not given in the sources found.",
    description: "One of dozens of FARC attacks on Toribío, one of the most-attacked towns in Colombia, between 1997 and 2016.",
    sources: [
      { label: "El Tiempo – 'Nos iban a quemar vivos'", url: "https://www.eltiempo.com/archivo/documento/MAM-1312709" },
      { label: "Comisión de la Verdad – Tomas en Toribío y Caldono", url: "https://www.comisiondelaverdad.co/sites/default/files/2022-08/Caso%20Ataques%20y%20tomas%20guerrilleras.pdf" }
    ]
  },

  // ───────────────────────────── 2020s ─────────────────────────────
  {
    id: "r-argelia-2021", date: "2021-05", title: "Dissidents vs. ELN in Argelia",
    place: "Argelia", department: "Cauca", lat: 2.26, lng: -77.25, precision: "area",
    sides: ["dissidents", "eln"], type: "campaign", killed: 16,
    casualties: "Reported: one clash left 10 guerrillas dead, another 6 (May 2021).",
    description: "Gentil Duarte's dissidents (Carlos Patiño Front) fought the ELN for the coca-rich Micay canyon. The Army also reported killing 14 dissidents in a separate clash here.",
    sources: [
      { label: "Wikipedia ES – Cronología desde 2020", url: "https://es.wikipedia.org/wiki/Anexo:Cronolog%C3%ADa_del_conflicto_armado_interno_de_Colombia_desde_2020" },
      { label: "Semana – Radiografía de la lucha armada en el Cauca", url: "https://www.semana.com/nacion/articulo/violencia-en-el-cauca-radiografia-de-la-lucha-armada-en-esa-region/673451/" }
    ]
  },
  {
    id: "r-robertopayan-2021", date: "2021-07", title: "Clash with dissidents in Roberto Payán",
    place: "Roberto Payán", department: "Nariño", lat: 1.70, lng: -78.25, precision: "area",
    sides: ["state", "dissidents"], type: "battle", killed: 3,
    casualties: "Reported: 3 soldiers killed, 5 wounded.",
    description: "Hercules Task Force troops fought FARC dissidents on the Pacific coast.",
    sources: [
      { label: "El Espectador", url: "https://www.elespectador.com/judicial/tres-militares-muertos-y-cinco-heridos-dejan-combates-en-narino-contra-disidencias/" }
    ]
  },
  {
    id: "r-huila-2022", date: "2022-09-02", title: "San Luis police ambush",
    place: "Corozal, San Luis (near Neiva)", department: "Huila", lat: 2.80, lng: -75.20, precision: "area",
    sides: ["dissidents", "state"], type: "ambush", killed: 7,
    casualties: "Reported: 7 police killed (early reports said 8).",
    description: "A bomb hit a police vehicle, followed by gunfire. Attributed to the Ismael Ruiz Front (EMC); the first major blow to Petro's 'Total Peace'.",
    sources: [
      { label: "Wikipedia – 2022 Huila attack", url: "https://en.wikipedia.org/wiki/2022_Huila_attack" },
      { label: "El Tiempo", url: "https://www.eltiempo.com/justicia/conflicto-y-narcotrafico/policias-asesinados-en-huila-investigacion-a-punta-a-disidencias-699570" }
    ]
  },
  {
    id: "r-buenosaires-2022", date: "2022-12-05", title: "EMC attack on soldiers in Buenos Aires",
    place: "Buenos Aires", department: "Cauca", lat: 3.02, lng: -76.64, precision: "area",
    sides: ["dissidents", "state"], type: "assault", killed: 6,
    casualties: "Reported: 5–6 soldiers killed and 7 missing.",
    description: "Attack by an Estado Mayor Central front, announced by President Petro.",
    sources: [
      { label: "Infobae, 6 Dec 2022", url: "https://www.infobae.com/america/agencias/2022/12/06/ataque-de-disidencias-deja-5-soldados-muertos-y-7-desaparecidos-en-colombia/" },
      { label: "Publimetro", url: "https://www.publimetro.co/noticias/2022/12/06/aumentan-a-seis-los-soldados-muertos-tras-violento-ataque-de-disidencias/" }
    ]
  },
  {
    id: "r-elcarmen-2023", date: "2023-03-29", title: "ELN attack on Army post in El Carmen",
    place: "Villanueva, El Carmen", department: "Norte de Santander", lat: 8.51, lng: -73.45, precision: "area",
    sides: ["eln", "state"], type: "assault", killed: 9,
    casualties: "9 soldiers killed and 9 wounded.",
    description: "A 3 a.m. explosives attack on troops guarding energy infrastructure. The ELN claimed it during peace talks.",
    sources: [
      { label: "Vanguardia", url: "https://www.vanguardia.com/colombia/2023/03/29/con-tatucos-asi-fue-el-ataque-del-eln-que-dejo-nueve-militares-muertos-en-el-catatumbo/" },
      { label: "Infobae – ELN claims attack", url: "https://www.infobae.com/colombia/2023/04/03/el-eln-se-atribuyo-oficialmente-la-masacre-de-militares-en-el-catatumbo-seguimos-firmemente-en-pie-de-lucha/" }
    ]
  },
  {
    id: "r-balboa-2023", date: "2023-10-29", title: "Election-day ambush in Balboa",
    place: "Balboa", department: "Cauca", lat: 2.04, lng: -77.22, precision: "area",
    sides: ["dissidents", "state"], type: "ambush", killed: 1,
    casualties: "Reported: 1 soldier killed.",
    description: "Troops heading to a polling station were ambushed. Attributed to the Carlos Patiño Front (EMC) during a ceasefire.",
    sources: [
      { label: "El Colombiano", url: "https://www.elcolombiano.com/colombia/ataque-de-las-disidencias-deja-un-soldado-muerto-y-viola-el-cese-de-operaciones-ofensivas-LF22639471" }
    ]
  },
  {
    id: "r-llorochoco-2024", date: "2024-03-12", title: "ELN vs. Clan del Golfo in Lloró",
    place: "Lloró", department: "Chocó", lat: 5.50, lng: -76.54, precision: "area",
    sides: ["eln", "clan"], type: "battle", killed: 3,
    casualties: "Reported: 3 dead.",
    description: "Part of the territorial war between the two groups across Chocó.",
    sources: [
      { label: "Infobae, 13 Mar 2024", url: "https://www.infobae.com/colombia/2024/03/13/masacre-en-choco-guerra-entre-clan-del-golfo-y-eln-dejo-tres-muertos/" }
    ]
  },
  {
    id: "r-morales-2024", date: "2024-05-20", title: "Double attack on Morales and Jamundí",
    place: "Morales", department: "Cauca", lat: 2.75, lng: -76.63, precision: "town",
    sides: ["dissidents", "state"], type: "assault", killed: 2,
    casualties: "Reported: 2 police killed, 8 wounded in total.",
    description: "Ground assault and rifle fire on the Morales police station, plus a motorbike bomb in Jamundí. Attributed to FARC dissidents.",
    sources: [
      { label: "El Espectador", url: "https://www.elespectador.com/judicial/atentados-en-jamundi-y-morales-dejan-al-menos-5-personas-heridas/" }
    ]
  },
  {
    id: "r-remedios-2024", date: "2024-05-24", title: "ELN vs. Clan del Golfo in Remedios",
    place: "Remedios", department: "Antioquia", lat: 7.03, lng: -74.69, precision: "area",
    sides: ["eln", "clan"], type: "battle", killed: 11,
    casualties: "Reported: 11 deaths verified (Clan del Golfo armbands); local reports spoke of about 21.",
    description: "Clash in the gold-mining Nordeste of Antioquia. The year is inferred from the article.",
    sources: [
      { label: "El Tiempo", url: "https://www.eltiempo.com/justicia/conflicto-y-narcotrafico/autoridades-verifican-muertos-tras-combates-del-eln-y-el-clan-del-golfo-se-habla-de-mas-de-20-bajas-3346132" }
    ]
  },
  {
    id: "r-taraza-2024", date: "2024-08-26", title: "ELN minefield kills Clan del Golfo members",
    place: "Tarazá", department: "Antioquia", lat: 7.58, lng: -75.40, precision: "area",
    sides: ["eln", "clan"], type: "battle", killed: 4,
    casualties: "Reported: 4 Clan del Golfo members killed.",
    description: "Members stepped into a minefield reportedly laid by the ELN in Bajo Cauca.",
    sources: [
      { label: "Infobae, 27 Aug 2024", url: "https://www.infobae.com/colombia/2024/08/27/cuatro-integrantes-del-clan-del-golfo-murieron-luego-de-pisar-un-campo-minado-puesto-por-el-eln-en-antioquia/" }
    ]
  },
  {
    id: "r-teorama-2025", date: "2025-01-25", title: "Teorama clash (Catatumbo war)",
    place: "Teorama", department: "Norte de Santander", lat: 8.44, lng: -73.29, precision: "area",
    sides: ["eln", "dissidents"], type: "battle", killed: 17,
    casualties: "Ombudsman: 17 killed in one episode, some reportedly recruited teenagers.",
    description: "One episode in the ELN offensive against Frente 33. Overall tolls in the first weeks were put at 60–80.",
    sources: [
      { label: "Infobae (EFE), 26 Jan 2025", url: "https://www.infobae.com/america/agencias/2025/01/26/al-menos-17-muertos-en-combates-entre-el-eln-y-disidentes-de-las-farc-en-colombia/" },
      { label: "Infobae – 60 dead", url: "https://www.infobae.com/america/agencias/2025/01/19/ya-son-60-los-muertos-por-enfrentamientos-entre-eln-y-disidencias-de-las-farc-en-el-norte-de-colombia/" }
    ]
  },
  {
    id: "r-plateado-2025", date: "2025-03-06", title: "28 soldiers and a police officer abducted in El Plateado",
    place: "El Plateado, Argelia", department: "Cauca", lat: 2.25, lng: -77.10, precision: "town",
    sides: ["dissidents", "state"], type: "assault", killed: 0,
    casualties: "No deaths reported; 28 soldiers and 1 police officer held.",
    description: "Troops were surrounded and seized in an action attributed to FARC dissidents, in the area of Operation Perseo.",
    sources: [
      { label: "Wikipedia – 2025 in Colombia", url: "https://en.wikipedia.org/wiki/2025_in_Colombia" }
    ]
  },
  {
    id: "r-guaviare-ambush-2025", date: "2025-04-27", title: "Charras ambush",
    place: "Charras, San José del Guaviare", department: "Guaviare", lat: 2.32, lng: -72.35, precision: "area",
    sides: ["dissidents", "state"], type: "ambush", killed: 7,
    casualties: "Reported: 6–9 soldiers killed (most sources say 7) and 5–6 briefly abducted.",
    description: "The John Linares structure of Calarcá's faction (EMBF) ambushed a platoon guarding a former FARC reintegration camp. The group claimed 'self-defence'.",
    sources: [
      { label: "Wikipedia ES – Emboscada de San José del Guaviare", url: "https://es.wikipedia.org/wiki/Emboscada_de_San_Jos%C3%A9_del_Guaviare" },
      { label: "El Heraldo, 27 Apr 2025", url: "https://www.elheraldo.co/colombia/2025/04/27/emboscada-de-las-disidencias-al-ejercito-deja-soldados-muertos-y-secuestrados-en-guaviare/" },
      { label: "Infobae – dissidents claim attack", url: "https://www.infobae.com/colombia/2025/04/28/disidencias-de-las-farc-se-adjudicaron-ataque-contra-el-ejercito-en-guaviare-alegaron-legitima-defensa/" }
    ]
  },
  {
    id: "r-cauca-wave-2025", date: "2025-06-10", title: "Wave of bomb attacks in Cauca and Valle",
    place: "Cali / Jamundí / Cauca", department: "Valle del Cauca / Cauca", lat: 3.26, lng: -76.54, precision: "area",
    sides: ["dissidents", "state"], type: "bombing", killed: 8,
    casualties: "Reported: 7–8 dead, incl. 2 police; 17–19 attacks.",
    description: "Coordinated car-bomb, motorbike-bomb and armed attacks on police posts, attributed to EMC dissidents.",
    sources: [
      { label: "Anadolu Agency", url: "https://www.aa.com.tr/en/americas/2-police-officers-among-7-killed-as-bomb-attacks-rock-colombia-amid-rising-violence/3593520" },
      { label: "Newsroom Panama", url: "https://newsroompanama.com/2025/06/10/in-the-southwest-of-colombia-there-have-been-19-attacks/" }
    ]
  },
  {
    id: "r-timba-2025", date: "2025-08-06", title: "Roadside bomb on Army convoy near Timba",
    place: "Timba, Buenos Aires", department: "Cauca", lat: 3.12, lng: -76.60, precision: "area",
    sides: ["dissidents", "state"], type: "bombing", killed: 10,
    casualties: "Reported by a private security assessment: 8 soldiers and 2 police killed. Not confirmed by other sources found.",
    description: "IED attack attributed to the EMC. Treat as unconfirmed.",
    sources: [
      { label: "Hozint – Colombia assessment Aug 2025", url: "https://www.hozint.com/2025/08/colombia-terrorism-and-insurgent-assessment-august-2025/" }
    ]
  },
  {
    id: "r-cali-2025", date: "2025-08-21", title: "Truck bomb near Cali air base",
    place: "Marco Fidel Suárez Air School, Cali", department: "Valle del Cauca", lat: 3.46, lng: -76.50, precision: "exact",
    sides: ["dissidents", "state"], type: "bombing", killed: 6,
    casualties: "Reported: 6 killed, more than 60 wounded.",
    description: "Attributed to the Jaime Martínez Front (EMC), possibly in retaliation for operations in the Micay canyon. It happened the same day as the Amalfi helicopter attack.",
    sources: [
      { label: "Al Jazeera", url: "https://www.aljazeera.com/news/2025/8/22/at-least-18-killed-in-colombia-in-drone-attack-on-helicopter-car-bombing" },
      { label: "France 24", url: "https://www.france24.com/en/americas/20250822-police-officer-death-colombia-guerilla-attack" }
    ]
  },
  {
    id: "r-elretorno-2025", date: "2025-08-24", title: "Operation against Bloque Martín Villa; 34 soldiers held",
    place: "Nueva York, El Retorno", department: "Guaviare", lat: 2.25, lng: -72.55, precision: "area",
    sides: ["state", "dissidents"], type: "battle", killed: 11,
    casualties: "Reported: about 10–11 dissidents killed, incl. commander 'Dumar'. 34 soldiers were then held for 3 days by about 500 residents.",
    description: "The government called it a kidnapping orchestrated by Mordisco's EMC; the local mayor disputed that.",
    sources: [
      { label: "Infobae, 26 Aug 2025", url: "https://www.infobae.com/colombia/2025/08/26/ocho-disidentes-muertos-el-secuestro-de-34-soldados-y-la-caida-de-alias-dumar-la-escalada-de-violencia-que-sacude-guaviare/" },
      { label: "Infobae – soldiers freed", url: "https://www.infobae.com/america/agencias/2025/08/29/liberados-los-34-militares-secuestrados-tras-un-operativo-contra-las-farc-en-guaviare-colombia/" }
    ]
  },
  {
    id: "r-catatumbo-oct-2025", date: "2025-10-22", title: "ELN vs. Frente 33 clash",
    place: "Catatumbo", department: "Norte de Santander", lat: 8.60, lng: -72.85, precision: "area",
    sides: ["eln", "dissidents"], type: "battle", killed: 10,
    casualties: "Reported: about 10 dead, incl. an ELN commander.",
    description: "Continued fighting for Catatumbo's coca areas.",
    sources: [
      { label: "Infobae, 28 Nov 2025 (background)", url: "https://www.infobae.com/colombia/2025/11/28/combates-entre-eln-y-disidencias-de-las-farc-dejan-siete-muertos-agravando-crisis-en-el-catatumbo/" }
    ]
  },
  {
    id: "r-filogringo-2025", date: "2025-11-27", title: "Filogringo clashes",
    place: "Filogringo, El Tarra", department: "Norte de Santander", lat: 8.65, lng: -73.05, precision: "area",
    sides: ["eln", "dissidents"], type: "battle", killed: 7,
    casualties: "Preliminary community reports: 7 dead.",
    description: "ELN vs. Frente 33 fighting over coca crops.",
    sources: [
      { label: "Infobae, 28 Nov 2025", url: "https://www.infobae.com/colombia/2025/11/28/combates-entre-eln-y-disidencias-de-las-farc-dejan-siete-muertos-agravando-crisis-en-el-catatumbo/" },
      { label: "La Jornada", url: "https://www.jornada.com.mx/noticia/2025/11/28/mundo/combates-entre-el-eln-y-disidencias-de-las-farc-dejan-al-menos-siete-muertos" }
    ]
  },

  // ───────────────────────────── 2026 ─────────────────────────────
  {
    id: "r-elretorno-2026", date: "2026-01-15", title: "Calarcá's EMBF attacks Mordisco's EMC",
    place: "El Retorno", department: "Guaviare", lat: 2.33, lng: -72.63, precision: "area",
    sides: ["dissidents", "dissidents"], type: "battle", killed: 26,
    casualties: "Reported: 26 EMC members killed, several of them minors.",
    description: "Escalation of the war between the two main FARC dissident factions.",
    sources: [
      { label: "Vanguardia (background)", url: "https://www.vanguardia.com/colombia/2026/05/29/asi-fue-la-recuperacion-de-48-cuerpos-tras-enfrentamientos-en-disidencias-de-alias-ivan-mordisco-y-calarca/" },
      { label: "La Opinión", url: "https://laopinion.co/colombia/psicopata-el-duro-mensaje-de-calarca-contra-ivan-mordisco-tras-guerra-en-guaviare" }
    ]
  },
  {
    id: "r-urrao-2026", date: "2026-01-15", title: "Army vs. Clan del Golfo in Urrao",
    place: "La Ana, Urrao", department: "Antioquia", lat: 6.32, lng: -76.13, precision: "area",
    sides: ["state", "clan"], type: "battle", killed: 6,
    casualties: "Reported: 2 Clan del Golfo members killed in January; a separate clash left 2 soldiers and 4 members dead.",
    description: "Fighting on the Antioquia–Chocó border, where the AGC also fights the ELN.",
    sources: [
      { label: "El Universal, 16 Jan 2026", url: "https://www.eluniversal.com.co/colombia/2026/01/16/mueren-dos-integrantes-del-clan-del-golfo-en-combates-en-antioquia/" },
      { label: "Semana", url: "https://www.semana.com/amp/nacion/articulo/combates-entre-el-ejercito-y-el-clan-del-golfo-en-antioquia-dejan-dos-soldados-muertos-estas-son-sus-identidades/202600/" }
    ]
  },
  {
    id: "r-chaira-2026", date: "2026-03-04", title: "Ambush on troops setting up polling stations",
    place: "Cartagena del Chairá", department: "Caquetá", lat: 1.33, lng: -74.84, precision: "area",
    sides: ["dissidents", "state"], type: "ambush", killed: 3,
    casualties: "Reported: 3 soldiers killed.",
    description: "Attributed to the Carolina Ramírez Front (Mordisco's EMC) ahead of the March 2026 legislative elections.",
    sources: [
      { label: "Infobae, 4 Mar 2026", url: "https://www.infobae.com/america/agencias/2026/03/04/mueren-tres-militares-en-un-emboscada-atribuida-a-las-disidencias-de-ivan-mordisco-en-el-sur-de-colombia/" },
      { label: "El Colombiano", url: "https://www.elcolombiano.com/colombia/militares-muertos-emboscada-disidencias-farc-caqueta-ME34213935" }
    ]
  },
  {
    id: "r-cajibio-2026", date: "2026-04-25", title: "Pan-American Highway bombing, Cajibío",
    place: "Cajibío", department: "Cauca", lat: 2.62, lng: -76.57, precision: "area",
    sides: ["dissidents", "state"], type: "bombing", killed: 20,
    casualties: "Reported: 19–20 killed, dozens wounded (mostly civilians). More than 30 attacks that weekend killed 21 in total.",
    description: "Part of a wave of attacks in Cauca and Valle blamed on FARC dissidents in the run-up to the presidential election.",
    sources: [
      { label: "France 24", url: "https://www.france24.com/en/americas/20260426-several-killed-in-colombia-highway-bomb-attack-ahead-of-presidential-election" },
      { label: "UPI", url: "https://www.upi.com/Top_News/World-News/2026/04/28/latam-cololmbia-political-violence-presidential-election/7021777401259/" },
      { label: "Wikipedia – 2026 Cauca bombing", url: "https://en.wikipedia.org/wiki/2026_Cauca_bombing" }
    ]
  },
  {
    id: "r-suarez-drone-2026", date: "2026-05-19", title: "Drone attack on troops in Suárez",
    place: "Suárez", department: "Cauca", lat: 2.95, lng: -76.69, precision: "area",
    sides: ["dissidents", "state"], type: "bombing", killed: 1,
    casualties: "Reported: 1 second lieutenant killed, 6 soldiers wounded.",
    description: "Explosive-laden drones used against an Army operation. Preliminarily attributed to FARC dissidents.",
    sources: [
      { label: "Colombia One, 20 May 2026", url: "https://colombiaone.com/2026/05/20/colombia-political-violence-surges-after-three-new-attacks/" }
    ]
  },
  {
    id: "r-sipi-2026", date: "2026-05-23", title: "Army operation in Sipí",
    place: "Sipí", department: "Chocó", lat: 4.65, lng: -76.64, precision: "area",
    sides: ["state", "clan"], type: "battle", killed: 5,
    casualties: "Reported: 5 alleged Clan del Golfo members killed.",
    description: "Military operation in rural Chocó.",
    sources: [
      { label: "Vanguardia, 24 May 2026", url: "https://www.vanguardia.com/colombia/2026/05/24/cinco-integrantes-del-clan-del-golfo-fueron-abatidos-por-el-ejercito-en-choco/" }
    ]
  },
  {
    id: "r-lasiberia-2026", date: "2026-05-26", title: "La Siberia: the deadliest dissident infighting",
    place: "La Siberia, Charras–Boquerón", department: "Guaviare", lat: 2.28, lng: -72.30, precision: "area",
    sides: ["dissidents", "dissidents"], type: "battle", killed: 51,
    casualties: "Reported: 48 EMC (Mordisco) and 3 EMBF (Calarcá) fighters killed; 48 bodies recovered.",
    description: "Two days of fighting between the rival dissident factions caused a humanitarian crisis in Guaviare.",
    sources: [
      { label: "Vanguardia, 29 May 2026", url: "https://www.vanguardia.com/colombia/2026/05/29/asi-fue-la-recuperacion-de-48-cuerpos-tras-enfrentamientos-en-disidencias-de-alias-ivan-mordisco-y-calarca/" },
      { label: "Arcoiris", url: "https://arcoiris.com.co/2026/06/guaviare-crisis-humanitaria-en-confrontacion-entre-alias-calarca-y-mordisco/" }
    ]
  },
  {
    id: "r-sjguaviare-bomb-2026", date: "2026-06-03", title: "Air strike on Mordisco faction",
    place: "Rural San José del Guaviare", department: "Guaviare", lat: 2.45, lng: -72.50, precision: "area",
    sides: ["state", "dissidents"], type: "operation", killed: 3,
    casualties: "Reported: 3 combatants killed.",
    description: "Bombing under the Petro government, confirmed by Defence Minister Pedro Sánchez.",
    sources: [
      { label: "Infobae, 4 Jun 2026", url: "https://www.infobae.com/america/agencias/2026/06/04/mueren-tres-combatientes-de-las-disidencias-de-mordisco-en-nuevos-bombardeos-de-colombia-en-guaviare/" }
    ]
  },
  {
    id: "r-catatumbo-bomb-2026", date: "2026-08-10", title: "First air strike of the De la Espriella government",
    place: "Tibú / San Calixto", department: "Norte de Santander", lat: 8.50, lng: -73.05, precision: "area",
    sides: ["state", "eln"], type: "operation", killed: 8,
    casualties: "Disputed: officially 2 ELN killed; unofficial reports said 8, incl. a 16-year-old. The Ombudsman reported 3 civilians wounded.",
    description: "Night strike on the ELN days after the new president took office on 7 August 2026.",
    sources: [
      { label: "El Tiempo – minor killed", url: "https://www.eltiempo.com/justicia/conflicto-y-narcotrafico/un-menor-de-edad-murio-en-el-primer-bombardeo-del-gobierno-de-de-la-espriella-contra-el-eln-en-catatumbo-3582392" },
      { label: "Infobae, 12 Aug 2026", url: "https://www.infobae.com/colombia/2026/08/12/primer-bombardeo-en-el-catatumbo-bajo-el-mando-de-abelardo-de-la-espriella-la-defensoria-del-pueblo-denuncio-afectacion-a-civiles/" },
      { label: "360 Radio", url: "https://360radio.com.co/primer-bombardeo-del-gobierno-de-la-espriella-sobre-grupos-armados-ilegales/230266/" }
    ]
  },
  {
    id: "r-cucuta-2026", date: "2026-08", title: "Explosion outside Cúcuta police station",
    place: "Cúcuta", department: "Norte de Santander", lat: 7.90, lng: -72.50, precision: "town",
    sides: ["eln", "state"], type: "bombing", killed: 0,
    casualties: "Reported: 11 police wounded, a police dog killed.",
    description: "Officials blamed the ELN.",
    sources: [
      { label: "Washington Post, 5 Sep 2026", url: "https://www.washingtonpost.com/world/2026/09/05/colombia-drone-attack-army-eln/56bdccf2-a93a-11f1-9e38-f705d048bd5a_story.html" }
    ]
  },
  {
    id: "r-azarias-2026", date: "2026-08-30", title: "Operation Azarías",
    place: "Guaviare (rural)", department: "Guaviare", lat: 1.95, lng: -72.40, precision: "area",
    sides: ["state", "dissidents"], type: "operation", killed: 20,
    casualties: "Official: 20 killed, 5 captured, 2 minors recovered.",
    description: "Air strike on the Carolina Ramírez structure (Mordisco's EMC). Reports questioned the presence of recruited minors.",
    sources: [
      { label: "Colombia.com", url: "https://www.colombia.com/actualidad/nacionales/sube-a-20-la-cifra-de-muertos-en-bombardeo-contra-disidencias-de-mordisco-598503" },
      { label: "La Nación (CR)", url: "https://www.nacion.com/el-mundo/bombardeo-en-colombia-deja-20-guerrilleros-muertos/6I474UHOIZCE5ESBSYMJ4J5EMA/story/" }
    ]
  },
  {
    id: "r-ocana-2026", date: "2026-09-05", title: "Drone attack inside military compound",
    place: "Ocaña", department: "Norte de Santander", lat: 8.24, lng: -73.36, precision: "town",
    sides: ["eln", "state"], type: "bombing", killed: 3,
    casualties: "Reported: at least 3 soldiers killed, 4 wounded.",
    description: "Drone attack followed by a clash. Officials blamed the ELN.",
    sources: [
      { label: "Washington Post, 5 Sep 2026", url: "https://www.washingtonpost.com/world/2026/09/05/colombia-drone-attack-army-eln/56bdccf2-a93a-11f1-9e38-f705d048bd5a_story.html" }
    ]
  },
  {
    id: "r-catatumbo-f33-bomb-2026", date: "2026-10-11", title: "Air strike on Frente 33 leadership",
    place: "Catatumbo", department: "Norte de Santander", lat: 8.70, lng: -72.80, precision: "area",
    sides: ["state", "dissidents"], type: "operation", killed: null,
    casualties: "Toll not given in the sources found.",
    description: "Bombing aimed at Frente 33 commanders. A 'seventh bombing' in Catatumbo was reported in November.",
    sources: [
      { label: "Radio Hoy, 9 Nov 2026", url: "https://www.radiohoy.com/2026/11/09/septimo-bombardeo-de-las-fuerzas-militares-se-ejecuto-en-el-catatumbo-este-es-el-objetivo-de-las-tropas/831668/" }
    ]
  },
  {
    id: "r-barcolasilla-2026", date: "2026-11-11", title: "Drone attack on troops at Barco La Silla",
    place: "Barco La Silla, Tibú", department: "Norte de Santander", lat: 8.78, lng: -72.62, precision: "area",
    sides: ["eln", "state"], type: "battle", killed: 4,
    casualties: "Reported: 3–4 soldiers killed, 5–8 wounded. A similar attack on 10 Nov had killed 1.",
    description: "Drones detonated during combat near the Venezuelan border, presumably with the ELN.",
    sources: [
      { label: "La Nación (Neiva)", url: "https://www.lanacion.com.co/ataque-con-drones-en-el-catatumbo-dejo-cuatro-militares-muertos/" },
      { label: "Prensa Latina, 12 Nov 2026", url: "https://www.prensa-latina.cu/2026/11/12/ataque-con-drones-dejo-tres-soldados-muertos-en-catatumbo-colombia/" }
    ]
  },
  {
    id: "r-ninfa-2026", date: "2026-11-21", title: "Operation Ninfa",
    place: "Mapiripán", department: "Meta", lat: 2.89, lng: -72.13, precision: "area",
    sides: ["state", "dissidents"], type: "operation", killed: 5,
    casualties: "Preliminary: 5 killed.",
    description: "Air strike on Structure 44 'Antonio Ricaurte' (Mordisco's EMC) — the 11th bombing since 7 August.",
    sources: [
      { label: "Cambio", url: "https://cambiocolombia.com/conflicto-armado-en-colombia/articulo/2026/11/gobierno-de-la-espriella-bombardea-a-las-disidencias-de-mordisco-en-meta-reporta-cinco-muertos" },
      { label: "La Tercera", url: "https://www.latercera.com/mundo/noticia/colombia-ejecuta-nuevo-bombardeo-contra-disidencias-de-las-farc-operacion-deja-cinco-muertos/" }
    ]
  },
  {
    id: "r-condoto-2026", date: "2026-11-26", title: "Drone bomb on Condoto police station",
    place: "Condoto", department: "Chocó", lat: 5.10, lng: -76.65, precision: "town",
    sides: ["other", "state"], type: "bombing", killed: 1,
    casualties: "Reported: one 19-year-old auxiliary officer killed.",
    description: "The station's third armed attack of 2026. No group named in the sources found; ELN and Clan del Golfo both operate here.",
    sources: [
      { label: "Latin Times", url: "https://www.latintimes.com/third-attack-2026-drone-bomb-kills-colombian-officer-condoto-police-station-601920" }
    ]
  },
  {
    id: "r-suarez-2026", date: "2026-12-01", title: "Attack in Suárez main square",
    place: "Suárez", department: "Cauca", lat: 2.955, lng: -76.695, precision: "town",
    sides: ["dissidents", "state"], type: "assault", killed: 1,
    casualties: "Reported: 1 soldier killed.",
    description: "Initially linked to the Jaime Martínez Front.",
    sources: [
      { label: "Colombia One, 2 Dec 2026", url: "https://colombiaone.com/2026/12/02/colombia-attacks-military-and-media-escalating/" }
    ]
  },
  {
    id: "r-jamundi-2026", date: "2026-12-08", title: "Foiled truck-bomb attack in Jamundí",
    place: "Jamundí", department: "Valle del Cauca", lat: 3.26, lng: -76.54, precision: "town",
    sides: ["state", "dissidents"], type: "battle", killed: 2,
    casualties: "Reported: 2 suspected dissidents killed. About 420 kg of explosives seized.",
    description: "Police intercepted a truck heading for the police station. Part of a wave of 13 explosive attacks during the government offensive.",
    sources: [
      { label: "Infobae, 8 Dec 2026", url: "https://infobae.com/colombia/2026/12/08/frustran-atentado-de-las-disidencias-con-420-kilos-de-explosivos-en-estacion-de-jamundi-valle-del-cauca-dos-presuntos-integrantes-fueron-abatidos" },
      { label: "Herqles, 9 Dec 2026", url: "https://herqles.com/2026/12/09/ataques-explosivos-colombia-cinco-muertos-diciembre/" }
    ]
  },
  {
    id: "r-eltarra-2026", date: "2026-12-09", title: "Drone attack on El Tarra town centre",
    place: "El Tarra", department: "Norte de Santander", lat: 8.58, lng: -73.09, precision: "town",
    sides: ["dissidents", "state"], type: "bombing", killed: 3,
    casualties: "Reported: at least 3 dead, 19 wounded.",
    description: "Preliminarily attributed to Frente 33, which has fought the ELN in Catatumbo since January 2025.",
    sources: [
      { label: "H13N", url: "https://h13n.com/atentado-catatumbo-tres-muertos-disidencias-detras-ataque/" }
    ]
  },
  {
    id: "r-dunkerque-2026", date: "2026-12-09", title: "Operation Dunkerque",
    place: "Valdivia / Yarumal", department: "Antioquia", lat: 7.16, lng: -75.44, precision: "area",
    sides: ["state", "dissidents", "clan"], type: "operation", killed: 20,
    casualties: "Official: 20 killed, 2 captured, 2 surrendered. The governor first said 10–12; the toll may rise.",
    description: "Air strike on the Julio César Vargas structure (Calarcá's EMBF), allied with the Clan del Golfo and targeting 'Mayk'. The president called it the most forceful bombing of his term (the 12th).",
    sources: [
      { label: "El Heraldo, 11 Dec 2026", url: "https://www.elheraldo.co/colombia/2026/12/11/bombardeo-aereo-al-norte-de-antioquia-deja-20-muertos-de-disidencias-de-las-farc-aliadas-al-clan-del-golfo/" },
      { label: "Vanguardia, 10 Dec 2026", url: "https://www.vanguardia.com/colombia/2026/12/10/suben-a-20-los-muertos-en-un-bombardeo-del-ejercito-a-disidentes-de-las-farc-en-antioquia/" },
      { label: "The Defense Post", url: "https://thedefensepost.com/2026/12/10/colombia-airstrike-clan-members/" }
    ]
  },
  {
    id: "r-padilla-2026", date: "2026-11-25", title: "Police patrol ambushed in Padilla",
    place: "Padilla", department: "Cauca", lat: 3.22, lng: -76.31, precision: "town",
    sides: ["dissidents", "state"], type: "ambush", killed: 2,
    casualties: "Reported: 2 police patrolmen killed, 2–4 wounded.",
    description: "Ambush on a police patrol in northern Cauca. Attributed to FARC dissident structures of the Estado Mayor Central (EMC).",
    sources: [
      { label: "El Nuevo Siglo", url: "https://www.elnuevosiglo.com.co/nacion/emboscada-armada-deja-dos-policias-muertos-y-dos-heridos-en-el-cauca" },
      { label: "El Colombiano", url: "https://www.elcolombiano.com/colombia/video-emboscada-armada-policia-cauca-deja-al-menos-dos-uniformados-muertos-cuatro-heridos-AG44063542" }
    ]
  },
  {
    id: "r-pasto-2026", date: "2026-12-09", title: "Drone attack near presidential helicopter in Pasto",
    place: "El Bosque, Pasto", department: "Nariño", lat: 1.21, lng: -77.28, precision: "town",
    sides: ["dissidents", "state"], type: "bombing", killed: 2,
    casualties: "Reported: 2 civilians killed (a woman and her 87-year-old father), about 15 wounded.",
    description: "A drone exploded a few blocks from the helipad as President De la Espriella arrived for a security council. Authorities blamed the EMC's Jacobo Arenas Western Bloc (Mordisco's faction), and four people were arrested. Former president Petro disputed that the president was the target.",
    sources: [
      { label: "elDiario.es", url: "https://www.eldiario.es/internacional/personas-mueren-colombia-ataque-dron-espriella-denuncia_1_13725894.html" },
      { label: "Diario Libre, 10 Dec 2026", url: "https://www.diariolibre.com/mundo/america-latina/2026/12/10/ataque-con-dron-en-colombia-deja-dos-muertos/3745370" },
      { label: "Pulzo – Petro questions official version", url: "https://pulzo.com/nacion/ataque-con-dron-en-pasto-gustavo-petro-cuestiona-version-sobre-objetivo-de-abelardo-de-la-espriella-PP5378820A" }
    ]
  },
  {
    id: "r-abrego-2026", date: "2026-12-13", title: "Drone attack kills six soldiers in Ábrego",
    place: "Ábrego", department: "Norte de Santander", lat: 8.08, lng: -73.22, precision: "area",
    sides: ["dissidents", "state"], type: "bombing", killed: 6,
    casualties: "Reported: 6 soldiers killed and 4–9 wounded (AP counts two separate drone attacks that day).",
    description: "Explosive-laden drones struck an Army platoon in Catatumbo near the Venezuelan border. Attribution is disputed: Al Jazeera says authorities blamed a FARC dissident group, while AFP says no group was named, and the ELN also operates here. AFP reports drone attacks are up 140% since August.",
    sources: [
      { label: "Al Jazeera, 13 Dec 2026", url: "https://www.aljazeera.com/news/2026/12/13/six-colombian-soldiers-killed-in-attack-near-venezuelan-border" },
      { label: "France 24 (AFP)", url: "https://www.france24.com/en/live-news/20261213-six-soldiers-killed-in-drone-attack-in-colombia-army" },
      { label: "ABC News (AP)", url: "https://abcnews.com/International/wireStory/separate-drone-attacks-colombia-kill-6-soldiers-wound-138886804" }
    ]
  }
];

/*
 * Situation brief shown in the "Brief" view. Written from the press reports above;
 * update `asOf` and the points whenever new events are added.
 */
window.DATA_UPDATED = "2026-12-14";
window.SITUATION_BRIEF = {
  asOf: "2026-12-14",
  headline: "Drone attacks and government air strikes drive a sharp escalation",
  points: [
    "Since President Abelardo de la Espriella took office on 7 August 2026, the armed forces have carried out at least 12 air strikes on armed groups. The deadliest, Operation Dunkerque in Valdivia/Yarumal (Antioquia) on 9 December, killed 20 members of Calarcá's EMBF dissidents and their Clan del Golfo allies, according to official figures.",
    "Armed groups are answering with explosive drones. AFP reports drone attacks are up 140% since August. In the past week drones killed 6 soldiers in Ábrego (13 Dec), 3 people in El Tarra (9 Dec), and 2 civilians in Pasto near the president's helicopter (9 Dec).",
    "Catatumbo (Norte de Santander) is still the most active front: the ELN and the FARC dissident Frente 33 have fought there since January 2025, and both now attack troops with drones.",
    "In Cauca and southern Valle, Mordisco's EMC fronts (Jaime Martínez, Carlos Patiño, Dagoberto Ramos) keep ambushing police and soldiers. A 420 kg truck bomb was stopped in Jamundí on 8 December.",
    "The dissident split is now open war: Mordisco's EMC and Calarcá's EMBF have fought repeatedly in Guaviare, including La Siberia in May 2026, where 51 deaths were reported.",
    "ACLED data cited in the press call August 2026 the deadliest month for clashes between security forces and armed groups since its Colombia coverage began in 2018."
  ],
  sources: [
    { label: "France 24 (AFP) – Ábrego drone attack", url: "https://www.france24.com/en/live-news/20261213-six-soldiers-killed-in-drone-attack-in-colombia-army" },
    { label: "El Heraldo – Operation Dunkerque", url: "https://www.elheraldo.co/colombia/2026/12/11/bombardeo-aereo-al-norte-de-antioquia-deja-20-muertos-de-disidencias-de-las-farc-aliadas-al-clan-del-golfo/" },
    { label: "Colombia One – attacks escalating", url: "https://colombiaone.com/2026/12/02/colombia-attacks-military-and-media-escalating/" },
    { label: "The Defense Post", url: "https://thedefensepost.com/2026/12/10/colombia-airstrike-clan-members/" }
  ]
};
