/* Renders the climate research extension from window.RESEARCH (Chart.js v4).
   Bilingual: window.setResearchLang('en'|'pl') rebuilds every chart in that language.
   Every chart has one y-axis: series with different units sit in stacked panels that
   share the time axis, never on a second scale. */
(function () {
  var D = window.RESEARCH;
  if (!D) { console.error("RESEARCH data not loaded"); return; }

  /* categorical order checked for colour-blind separation: red, blue, amber, indigo, green */
  var RED = "#c0392b", BLUE = "#2f6db0", AMBER = "#b7780e", INDIGO = "#3b4ea0", GREEN = "#1f8a5b",
      SLATE = "#8a93a7", INK = "#15233f", GRID = "rgba(20,35,63,.07)";
  /* amber is close to red and indigo is close to blue, so on charts where lines cross these two are also dashed */
  function dash(c) { return c === AMBER ? [7, 3] : c === INDIGO ? [2, 3] : []; }

  if (window.Chart) {
    Chart.defaults.font.family = "Inter, sans-serif";
    Chart.defaults.color = "#4b5874";
    Chart.defaults.plugins.legend.display = false;
  }

  /* ---------- i18n ---------- */
  var STR = {
    en: {
      noData: "no measurements before {y}", perYear: "a year",
      tempUnit: "°C vs 1850–1900", ppm: "ppm", gtc: "GtC a year", mm: "mm", mkm2: "million km²", gt: "Gt since 2002",
      mha: "million ha", mhaYr: "million ha a year",
      temp: "Global temperature", iceCore: "Air trapped in Antarctic ice", mlo: "Mauna Loa observatory",
      fossil: "Fossil fuels and cement (reported)", luc: "Land-use change (modelled)",
      ports: "Six harbours, tide gauges", sat: "Satellites, global mean",
      arcticSept: "Arctic, September", antFeb: "Antarctic, February", greenland: "Greenland", antarctica: "Antarctica",
      forestArea: "Forest area (FAO)", treeLoss: "Tree-cover loss (satellite)",
      wSeries: "Series", wRecord: "Record", wSince: "since", wWhole: "whole record",
      wNote: { ice_before_1959: "ice cores before 1959" },
      win: {
        temp: ["Global temperature", "°C", 2], co2: ["CO₂ in the air", "ppm", 0], fossil: ["Fossil CO₂ emissions", "GtC a year", 1],
        arctic_sept: ["Arctic sea ice, September", "million km²", 2], antarctic_feb: ["Antarctic sea ice, February", "million km²", 2],
        sea_level_sat: ["Sea level, satellites", "mm", 0], tree_loss: ["Tree-cover loss", "million ha a year", 1],
        greenland: ["Greenland ice sheet", "Gt", 0], antarctica: ["Antarctic ice sheet", "Gt", 0], forest_area: ["Forest area, FAO", "million ha", 0]
      },
      stayed: "Stayed in the air (measured)", absorbed: "Taken up by land and ocean (remainder)", emitted: "Emitted",
      ofWhich: "of which fossil", yearly: "Each year", decadeMean: "Decade mean", pctEmitted: "% of emitted carbon",
      perMeg: "O₂/N₂ change, per meg",
      st: { alt: "Alert, Canada 82°N", ljo: "La Jolla, California 33°N", mlo: "Mauna Loa, Hawaii 20°N", cgo: "Cape Grim, Tasmania 41°S", spo: "South Pole 90°S" },
      regions: { "Africa": "Africa", "Asia": "Asia", "Europe": "Europe (with Russia)", "North and Central America": "North and Central America", "Oceania": "Oceania", "South America": "South America" },
      index1990: "forest area, 1990 = 100", natural: "Natural forest", planted: "Planted forest", since1990: "change since 1990, million ha",
      drv: { fire: "Wildfire", logging: "Logging", agri: "Permanent agriculture", shifting: "Shifting cultivation", other: "Other",
        permanent: "Permanent clearing", natural: "Other natural" },
      early: "2001–2010", late: "2016–2025", newForest: "New forest", deforested: "Deforestation", netChange: "Net change",
      townsMha: "forest cleared for towns and roads 2001–2025, million ha",
      netYr: "net change 2015–2025, million ha a year", losing: "Losing forest", gaining: "Gaining forest",
      lossMha: "tree-cover loss 2001–2025, million ha", ofCover: "of the tree cover it had in 2000",
      xForest: "forest area change 1990–2025, %", yWarm: "warming 1990–2025, °C per decade",
      latT: "Tropics (0–23.5°)", latM: "Mid-latitudes (23.5–50°)", latH: "High latitudes (50°+)", lat: "latitude",
      day: "Daytime", night: "Night", daily: "Daily mean", kelvin: "K: cleared land minus forest",
      bands: [["north of", "50°N"], "20–50°N", ["20°S–20°N", "(tropics)"], "20–50°S"], cells: "grid cells",
      cityWhat: { "surface day": ["Ground", "day"], "surface night": ["Ground", "night"], "air day": ["Air", "day"], "air night": ["Air", "night"] },
      cityDiff: "°C against open land", heightDiff: "°C against 4–6 m buildings", builtShare: "share of ground covered by buildings", buildHeight: "average building height", to95: "95% interval", meanWord: "mean",
      woodFuel: "Burned as fuel", woodInd: "Industrial wood", mm3: "million m³ a year", pctFuel: "% of harvested wood burned as fuel",
      cont: { Africa: "Africa", Asia: "Asia", Americas: "Americas", Europe: "Europe", Oceania: "Oceania" },
      scale: { fossil: "Fossil CO₂ emissions", absorbed: "Taken up by land and ocean", all_wood: "Carbon in all harvested wood", long_lived: "Into sawnwood and panels" },
      mean8110: "1981–2010 mean", trendTo: "trend from that year to 2026", band2se: "± 2 standard errors", perDecade: "million km² per decade", startYear: "start year",
      ant: "Antarctica", grn: "Greenland", gtYr: "Gt a year", gauges: "tide gauges", mmYr: "mm a year", orLess: "or less,", orMore: "or more,",
      rLevels: "Raw levels", rDetr: "Trend removed", rDiff: "Year-to-year change", rAxis: "correlation r",
      tg: { arctic_ice_sept: "Arctic sea ice, September", antarctic_ice_annual: "Antarctic sea ice, annual", greenland_mass_gt: "Greenland ice mass",
            antarctica_mass_gt: "Antarctic ice mass", sea_level_mm: "Sea level", temp_global_c: "Global temperature" },
      grp: { world: "World", in_law: "Target in law", in_policy_document: "Target in a policy document", pledge: "Pledge only", proposed: "Proposed", no_target: "No target" },
      idx2015: "fossil CO₂, 2015 = 100", sincePeak: "change since own peak, %", peakEarly: "Peaked 1971–1988", peakLate: "Peaked 1996–2008", peak: "peak",
      produced: "Produced inside the country", consumed: "Consumed (imports counted)", since1990pct: "change since 1990, %",
      countries: {}
    },
    pl: {
      noData: "brak pomiarów przed {y}", perYear: "rocznie",
      tempUnit: "°C wzgl. 1850–1900", ppm: "ppm", gtc: "GtC rocznie", mm: "mm", mkm2: "mln km²", gt: "Gt od 2002",
      mha: "mln ha", mhaYr: "mln ha rocznie",
      temp: "Temperatura globalna", iceCore: "Powietrze uwięzione w lodzie Antarktydy", mlo: "Obserwatorium Mauna Loa",
      fossil: "Paliwa kopalne i cement (raportowane)", luc: "Zmiana użytkowania ziemi (model)",
      ports: "Sześć portów, mareografy", sat: "Satelity, średnia globalna",
      arcticSept: "Arktyka, wrzesień", antFeb: "Antarktyka, luty", greenland: "Grenlandia", antarctica: "Antarktyda",
      forestArea: "Powierzchnia lasów (FAO)", treeLoss: "Utrata koron drzew (satelita)",
      wSeries: "Seria", wRecord: "Zapis", wSince: "od", wWhole: "cały zapis",
      wNote: { ice_before_1959: "przed 1959 rdzenie lodowe" },
      win: {
        temp: ["Temperatura globalna", "°C", 2], co2: ["CO₂ w powietrzu", "ppm", 0], fossil: ["Emisje CO₂ z paliw kopalnych", "GtC rocznie", 1],
        arctic_sept: ["Lód morski Arktyki, wrzesień", "mln km²", 2], antarctic_feb: ["Lód morski Antarktyki, luty", "mln km²", 2],
        sea_level_sat: ["Poziom mórz, satelity", "mm", 0], tree_loss: ["Utrata koron drzew", "mln ha rocznie", 1],
        greenland: ["Lądolód Grenlandii", "Gt", 0], antarctica: ["Lądolód Antarktydy", "Gt", 0], forest_area: ["Powierzchnia lasów, FAO", "mln ha", 0]
      },
      stayed: "Zostało w powietrzu (pomiar)", absorbed: "Pochłonięte przez lądy i oceany (reszta)", emitted: "Wyemitowano",
      ofWhich: "w tym paliwa kopalne", yearly: "Każdy rok", decadeMean: "Średnia dekady", pctEmitted: "% wyemitowanego węgla",
      perMeg: "zmiana O₂/N₂, per meg",
      st: { alt: "Alert, Kanada 82°N", ljo: "La Jolla, Kalifornia 33°N", mlo: "Mauna Loa, Hawaje 20°N", cgo: "Cape Grim, Tasmania 41°S", spo: "Biegun Południowy 90°S" },
      regions: { "Africa": "Afryka", "Asia": "Azja", "Europe": "Europa (z Rosją)", "North and Central America": "Ameryka Płn. i Środkowa", "Oceania": "Oceania", "South America": "Ameryka Południowa" },
      index1990: "powierzchnia lasów, 1990 = 100", natural: "Las naturalny", planted: "Las sadzony", since1990: "zmiana od 1990, mln ha",
      drv: { fire: "Pożary", logging: "Pozyskanie drewna", agri: "Trwałe rolnictwo", shifting: "Rolnictwo żarowe", other: "Inne",
        permanent: "Trwałe wylesianie", natural: "Inne naturalne" },
      early: "2001–2010", late: "2016–2025", newForest: "Nowy las", deforested: "Wylesianie", netChange: "Bilans",
      townsMha: "las wycięty pod miasta i drogi 2001–2025, mln ha",
      netYr: "zmiana netto 2015–2025, mln ha rocznie", losing: "Tracą las", gaining: "Zyskują las",
      lossMha: "utrata koron drzew 2001–2025, mln ha", ofCover: "pokrywy drzew z roku 2000",
      xForest: "zmiana powierzchni lasów 1990–2025, %", yWarm: "ocieplenie 1990–2025, °C na dekadę",
      latT: "Tropiki (0–23,5°)", latM: "Średnie szerokości (23,5–50°)", latH: "Wysokie szerokości (50°+)", lat: "szerokość",
      day: "Dzień", night: "Noc", daily: "Średnia dobowa", kelvin: "K: teren wycięty minus las",
      bands: [["na północ", "od 50°N"], "20–50°N", ["20°S–20°N", "(tropiki)"], "20–50°S"], cells: "komórek siatki",
      cityWhat: { "surface day": ["Grunt", "dzień"], "surface night": ["Grunt", "noc"], "air day": ["Powietrze", "dzień"], "air night": ["Powietrze", "noc"] },
      cityDiff: "°C wobec otwartego terenu", heightDiff: "°C wobec budynków 4–6 m", builtShare: "ile gruntu zajmują budynki", buildHeight: "średnia wysokość budynków", to95: "przedział 95%", meanWord: "średnia",
      woodFuel: "Spalone jako opał", woodInd: "Drewno przemysłowe", mm3: "mln m³ rocznie", pctFuel: "% ściętego drewna spalanego jako opał",
      cont: { Africa: "Afryka", Asia: "Azja", Americas: "Ameryki", Europe: "Europa", Oceania: "Oceania" },
      scale: { fossil: "Emisje CO₂ z paliw kopalnych", absorbed: "Pochłonięte przez lądy i oceany", all_wood: "Węgiel w całym ściętym drewnie", long_lived: "Do tarcicy i płyt" },
      mean8110: "średnia 1981–2010", trendTo: "trend od danego roku do 2026", band2se: "± 2 błędy standardowe", perDecade: "mln km² na dekadę", startYear: "rok startowy",
      ant: "Antarktyda", grn: "Grenlandia", gtYr: "Gt rocznie", gauges: "mareografów", mmYr: "mm rocznie", orLess: "i mniej,", orMore: "i więcej,",
      rLevels: "Surowe poziomy", rDetr: "Po usunięciu trendu", rDiff: "Zmiany rok do roku", rAxis: "korelacja r",
      tg: { arctic_ice_sept: "Lód morski Arktyki, wrzesień", antarctic_ice_annual: "Lód morski Antarktyki, rocznie", greenland_mass_gt: "Masa lodu Grenlandii",
            antarctica_mass_gt: "Masa lodu Antarktydy", sea_level_mm: "Poziom mórz", temp_global_c: "Temperatura globalna" },
      grp: { world: "Świat", in_law: "Cel w prawie", in_policy_document: "Cel w dokumencie rządowym", pledge: "Tylko deklaracja", proposed: "Propozycja", no_target: "Brak celu" },
      idx2015: "CO₂ z paliw kopalnych, 2015 = 100", sincePeak: "zmiana od własnego szczytu, %", peakEarly: "Szczyt 1971–1988", peakLate: "Szczyt 1996–2008", peak: "szczyt",
      produced: "Wyprodukowane w kraju", consumed: "Skonsumowane (z importem)", since1990pct: "zmiana od 1990, %",
      countries: {
        "Brazil": "Brazylia", "Angola": "Angola", "United Republic of Tanzania": "Tanzania", "Myanmar": "Mjanma",
        "Democratic Republic of the Congo": "DR Konga", "Mozambique": "Mozambik", "Cambodia": "Kambodża", "Peru": "Peru",
        "Bolivia (Plurinational State of)": "Boliwia", "Bolivia": "Boliwia", "Paraguay": "Paragwaj", "China": "Chiny",
        "Russian Federation": "Rosja", "Russia": "Rosja", "India": "Indie", "Türkiye": "Turcja", "Australia": "Australia",
        "France": "Francja", "Indonesia": "Indonezja", "South Africa": "RPA", "Canada": "Kanada", "Viet Nam": "Wietnam",
        "United States": "Stany Zjednoczone", "Malaysia": "Malezja", "Ukraine": "Ukraina", "Romania": "Rumunia",
        "North Korea": "Korea Północna", "Bulgaria": "Bułgaria", "Denmark": "Dania", "Czechia": "Czechy", "Syria": "Syria",
        "Finland": "Finlandia", "Hungary": "Węgry", "Sweden": "Szwecja", "Greece": "Grecja", "United Kingdom": "Wielka Brytania",
        "Belarus": "Białoruś", "Slovakia": "Słowacja", "Germany": "Niemcy", "Poland": "Polska", "Japan": "Japonia",
        "European Union (27)": "Unia Europejska (27)"
      }
    }
  };
  /* shorter English names for the long official ones */
  var SHORT = { "United Republic of Tanzania": "Tanzania", "Democratic Republic of the Congo": "DR Congo",
    "Bolivia (Plurinational State of)": "Bolivia", "Russian Federation": "Russia", "Viet Nam": "Vietnam" };

  var LANG = "en", T = STR.en;
  var charts = {};
  var tlStart = 1850, TL_END = 2027;
  var TL_IDS = ["tlTemp", "tlCo2", "tlEmis", "tlSea", "tlIce", "tlSheets", "tlForest", "tlLoss"];

  /* ---------- helpers ---------- */
  function fmt(v, d, lang, sign) {
    var o = (d == null) ? { maximumFractionDigits: 2 } : { minimumFractionDigits: d, maximumFractionDigits: d };
    var s = Math.abs(v).toLocaleString(lang === "pl" ? "pl-PL" : "en-GB", o);
    return (v < 0 ? "−" : (sign ? "+" : "")) + s;
  }
  function f(v, d, sign) { return fmt(v, d, LANG, sign); }
  function country(name) { return (LANG === "pl" && T.countries[name]) || SHORT[name] || name; }

  /* numbers in the text come from the same file as the charts */
  function fillNumbers() {
    var els = document.querySelectorAll("[data-n]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i], key = el.getAttribute("data-n"), v = D.numbers[key];
      if (typeof v !== "number") { el.textContent = "⚠"; console.error("unknown number in text: " + key); continue; }
      if (el.hasAttribute("data-y")) { el.textContent = String(v); continue; }      /* a year: no thousands separator */
      if (el.hasAttribute("data-a")) v = Math.abs(v);
      var d = el.getAttribute("data-d");
      /* the paragraph or span the number sits in decides; <body> carries lang-pl too in the Polish view, so it must not count */
      el.textContent = fmt(v, d === null ? null : +d, el.closest(".lang-pl:not(body)") ? "pl" : "en", el.hasAttribute("data-s"));
    }
  }

  function mk(id, cfg) {
    var el = document.getElementById(id);
    if (!el) { console.error("canvas missing: " + id); return; }
    charts[id] = new Chart(el, cfg);
  }
  function destroy(ids) {
    ids.forEach(function (k) { if (charts[k]) { charts[k].destroy(); delete charts[k]; } });
  }
  function line(data, color, extra) {
    return Object.assign({ data: data, borderColor: color, backgroundColor: color,
      borderWidth: 2, pointRadius: 0, pointHoverRadius: 4, tension: 0 }, extra || {});
  }
  function xy(arr) { return arr.map(function (p) { return { x: p[0], y: p[1] }; }); }
  function legendTop() {
    return { display: true, position: "top", labels: { usePointStyle: true, boxWidth: 8, padding: 14,
      filter: function (it, data) { return data.datasets[it.datasetIndex].inLegend !== false; } } };
  }
  function yearAxis(min, max, extra) {
    return Object.assign({ type: "linear", min: min, max: max, grid: { display: false },
      ticks: { maxTicksLimit: 9, includeBounds: false, callback: function (v) { return Math.round(v) === v ? String(v) : ""; } } }, extra || {});
  }
  function yAxis(title, extra) {
    return Object.assign({ grid: { color: GRID }, title: title ? { display: true, text: title, color: SLATE } : undefined }, extra || {});
  }
  function zeroGrid() {
    return { color: function (c) { return c.tick && c.tick.value === 0 ? "rgba(21,35,63,.45)" : GRID; } };
  }
  function tipXY(unit, d) {
    return { callbacks: {
      title: function (items) { return items.length ? String(Math.floor(items[0].parsed.x)) : ""; },
      label: function (c) { return (c.dataset.tip || c.dataset.label) + ": " + f(c.parsed.y, d) + (unit ? " " + unit : ""); } } };
  }
  function tipCat(unit, d, sign) {
    return { callbacks: { label: function (c) {
      var v = c.chart.options.indexAxis === "y" ? c.parsed.x : c.parsed.y;
      return (c.dataset.label ? c.dataset.label + ": " : "") + f(v, d, sign) + (unit ? " " + unit : ""); } } };
  }
  var NEAR = { mode: "nearest", axis: "x", intersect: false }, INDEX = { mode: "index", intersect: false };

  /* grey block over the years a record does not cover */
  var noData = {
    id: "noData",
    beforeDatasetsDraw: function (chart, args, opts) {
      if (!opts || !opts.first || opts.first <= chart.scales.x.min) return;
      var a = chart.chartArea, x1 = chart.scales.x.getPixelForValue(opts.first), ctx = chart.ctx;
      ctx.save();
      ctx.fillStyle = "rgba(138,147,167,.12)";
      ctx.fillRect(a.left, a.top, x1 - a.left, a.bottom - a.top);
      ctx.strokeStyle = "rgba(138,147,167,.7)"; ctx.setLineDash([3, 3]);
      ctx.beginPath(); ctx.moveTo(x1, a.top); ctx.lineTo(x1, a.bottom); ctx.stroke();
      if (x1 - a.left > 170) {
        ctx.fillStyle = "#5d6a82"; ctx.font = "600 12px Inter, sans-serif";
        ctx.textAlign = "center"; ctx.textBaseline = "middle";
        ctx.fillText(opts.text, (a.left + x1) / 2, (a.top + a.bottom) / 2);
      }
      ctx.restore();
    }
  };

  /* ---------- 1. everything on one time axis ---------- */
  function clip(arr) { return arr.filter(function (p) { return p[0] >= tlStart; }); }
  function tlChart(id, datasets, unit, first, d) {
    mk(id, { type: "line", data: { datasets: datasets }, plugins: [noData],
      options: { responsive: true, maintainAspectRatio: false, animation: false, parsing: false, interaction: NEAR,
        plugins: { legend: datasets.length > 1 ? legendTop() : { display: false },
          noData: { first: first, text: T.noData.replace("{y}", first) }, tooltip: tipXY(unit, d) },
        scales: { x: yearAxis(tlStart, TL_END),
          y: yAxis(unit, { afterFit: function (s) { s.width = 66; } }) } } });   /* same width, so the panels line up */
  }
  function buildTimeline() {
    var L = D.timeline;
    tlChart("tlTemp", [line(xy(clip(L.temp)), RED, { label: T.temp })], T.tempUnit, 1850, 2);
    tlChart("tlCo2", [
      { label: T.iceCore, data: xy(clip(L.co2_ice)), showLine: false, pointRadius: 2.6, pointHoverRadius: 5,
        borderColor: INDIGO, backgroundColor: "#fff", borderWidth: 1.3 },
      line(xy(clip(L.co2_mlo)), BLUE, { label: T.mlo, borderWidth: 2.4 })
    ], T.ppm, 1850, 1);
    tlChart("tlEmis", [
      line(xy(clip(L.fossil)), RED, { label: T.fossil }),
      line(xy(clip(L.luc)), BLUE, { label: T.luc, borderDash: [5, 4], borderWidth: 1.6 })
    ], T.gtc, 1850, 2);
    var sea = Object.keys(L.gauges).map(function (name, i) {
      return line(xy(clip(L.gauges[name])), "rgba(110,120,142,.75)", { label: T.ports, tip: name, borderWidth: 1, inLegend: i === 0 });
    });
    sea.push(line(xy(clip(L.sea_level_sat)), BLUE, { label: T.sat, borderWidth: 2.8 }));
    tlChart("tlSea", sea, T.mm, null, 0);                         /* harbours reach back before 1850 */
    tlChart("tlIce", [
      line(xy(clip(L.arctic_sept)), BLUE, { label: T.arcticSept }),
      line(xy(clip(L.antarctic_feb)), AMBER, { label: T.antFeb })
    ], T.mkm2, 1979, 2);
    tlChart("tlSheets", [
      line(xy(clip(L.greenland)), BLUE, { label: T.greenland, borderWidth: 1.6 }),
      line(xy(clip(L.antarctica)), AMBER, { label: T.antarctica, borderWidth: 1.6 })
    ], T.gt, 2002, 0);
    tlChart("tlForest", [line(xy(clip(L.forest_area)), GREEN, { label: T.forestArea, pointRadius: 3.5 })], T.mha, 1990, 0);
    tlChart("tlLoss", [line(xy(clip(L.tree_loss)), AMBER, { label: T.treeLoss, pointRadius: 2.5 })], T.mhaYr, 2001, 1);
    ["1850", "1959", "1979", "2000"].forEach(function (y) {
      var b = document.getElementById("tlBtn-" + y);
      if (b) b.classList.toggle("active", +y === tlStart);
    });
  }

  function windowsTable() {
    var el = document.getElementById("winTable");
    if (!el) return;
    var W = D.windows, h = "<thead><tr><th>" + T.wSeries + "</th><th>" + T.wRecord + "</th>";
    W.starts.forEach(function (y) { h += "<th>" + T.wSince + " " + y + "</th>"; });
    h += "</tr></thead><tbody>";
    W.rows.forEach(function (r) {
      var m = T.win[r.key];
      h += "<tr><th scope='row'>" + m[0] + "<span>" + m[1] + "</span></th><td>" + r.first + "–" + r.last +
        (r.whole_record != null ? "<span>" + T.wWhole + ": " + f(r.whole_record, m[2], true) + "</span>" : "") +
        (r.note ? "<span>" + T.wNote[r.note] + "</span>" : "") + "</td>";
      r.change.forEach(function (c) { h += c === null ? "<td class='na'>—</td>" : "<td>" + f(c, m[2], true) + "</td>"; });
      h += "</tr>";
    });
    el.innerHTML = h + "</tbody>";
  }

  /* ---------- 2. carbon ---------- */
  function buildCarbon() {
    var C = D.carbon;
    mk("cBudget", { type: "bar",
      data: { labels: C.year, datasets: [
        { label: T.stayed, data: C.air, backgroundColor: RED, borderColor: "#fff", borderWidth: { top: 1 } },
        { label: T.absorbed, data: C.absorbed, backgroundColor: BLUE }
      ] },
      options: { responsive: true, maintainAspectRatio: false, interaction: INDEX,
        plugins: { legend: legendTop(), tooltip: { callbacks: {
          label: function (c) { return c.dataset.label + ": " + f(c.parsed.y, 1) + " GtC"; },
          footer: function (items) { var i = items[0].dataIndex;
            return T.emitted + ": " + f(C.fossil[i] + C.luc[i], 1) + " GtC (" + T.ofWhich + " " + f(C.fossil[i], 1) + ")"; } } } },
        scales: { x: { stacked: true, grid: { display: false }, ticks: { maxTicksLimit: 9 } }, y: yAxis(T.gtc, { stacked: true }) } } });

    var dec = C.year.map(function (y) { var k = Math.floor(y / 10) * 10; var v = C.by_period[k + "-" + (k + 9)]; return v == null ? null : v; });
    mk("cAirborne", { type: "line",
      data: { labels: C.year, datasets: [
        line(C.airborne, "rgba(138,147,167,.9)", { label: T.yearly, borderWidth: 1.2, pointRadius: 1.5 }),
        line(dec, RED, { label: T.decadeMean, stepped: "middle", borderWidth: 2.6 })
      ] },
      options: { responsive: true, maintainAspectRatio: false, interaction: INDEX,
        plugins: { legend: legendTop(), tooltip: tipCat("%", 0) },
        scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 9 } }, y: yAxis(T.pctEmitted, { min: 0, max: 100 }) } } });

    var cols = { alt: RED, ljo: BLUE, mlo: AMBER, cgo: INDIGO, spo: GREEN };
    mk("cO2", { type: "line",
      data: { datasets: Object.keys(cols).map(function (k) { return line(xy(D.o2[k]), cols[k], { label: T.st[k], borderWidth: 1.8, borderDash: dash(cols[k]) }); }) },
      options: { responsive: true, maintainAspectRatio: false, parsing: false, interaction: NEAR,
        plugins: { legend: legendTop(), tooltip: tipXY("per meg", 0) },
        scales: { x: yearAxis(1988, 2026), y: yAxis(T.perMeg) } } });
  }

  /* ---------- 3. forests ---------- */
  function buildForests() {
    var F = D.forests;
    /* colour order red, blue, amber, indigo, green: the order in which every neighbouring pair passed the colour-blind check */
    var rc = { "Africa": RED, "South America": BLUE, "Asia": AMBER, "Europe": INDIGO, "North and Central America": GREEN, "Oceania": SLATE };
    mk("cRegions", { type: "line",
      data: { datasets: Object.keys(rc).map(function (r) {
        var a = F.regions[r];
        return line(F.years.map(function (y, i) { return { x: y, y: Math.round(1000 * a[i] / a[0]) / 10, mha: a[i] }; }), rc[r],
          { label: T.regions[r], pointRadius: 3, borderDash: dash(rc[r]) });
      }) },
      options: { responsive: true, maintainAspectRatio: false, parsing: false, interaction: NEAR,
        plugins: { legend: legendTop(), tooltip: { callbacks: {
          title: function (items) { return String(items[0].parsed.x); },
          label: function (c) { return c.dataset.label + ": " + f(c.parsed.y, 1) + " (" + f(c.raw.mha, 0) + " " + T.mha + ")"; } } } },
        scales: { x: yearAxis(1988, 2027), y: yAxis(T.index1990) } } });

    mk("cNatPlanted", { type: "bar",
      data: { labels: F.years, datasets: [
        { label: T.natural, data: F.natural.map(function (v) { return v - F.natural[0]; }), backgroundColor: RED, borderRadius: 3 },
        { label: T.planted, data: F.planted.map(function (v) { return v - F.planted[0]; }), backgroundColor: BLUE, borderRadius: 3 }
      ] },
      options: { responsive: true, maintainAspectRatio: false, interaction: INDEX,
        plugins: { legend: legendTop(), tooltip: tipCat(T.mha, 0, true) },
        scales: { x: { grid: { display: false } }, y: yAxis(T.since1990, { grid: zeroGrid() }) } } });

    var dr = F.drivers, n = F.loss_years.length;
    var other = F.loss_years.map(function (y, i) {
      return Math.round(100 * (dr["Hard commodities"][i] + dr["Other natural disturbances"][i] + dr["Settlements & Infrastructure"][i])) / 100; });
    mk("cDrivers", { type: "bar",
      data: { labels: F.loss_years, datasets: [
        { label: T.drv.fire, data: dr["Wildfire"], backgroundColor: RED },
        { label: T.drv.logging, data: dr["Logging"], backgroundColor: BLUE },
        { label: T.drv.agri, data: dr["Permanent agriculture"], backgroundColor: AMBER },
        { label: T.drv.shifting, data: dr["Shifting cultivation"], backgroundColor: INDIGO },
        { label: T.drv.other, data: other, backgroundColor: SLATE }
      ].map(function (d) { d.borderColor = "#fff"; d.borderWidth = { top: 1 }; return d; }) },
      options: { responsive: true, maintainAspectRatio: false, interaction: INDEX,
        plugins: { legend: legendTop(), tooltip: tipCat(T.mha, 1) },
        scales: { x: { stacked: true, grid: { display: false }, ticks: { maxTicksLimit: n } }, y: yAxis(T.mhaYr, { stacked: true }) } } });

    var perm = F.loss_years.map(function (y, i) {
      return Math.round(100 * (dr["Permanent agriculture"][i] + dr["Hard commodities"][i] + dr["Settlements & Infrastructure"][i])) / 100; });
    function byYear(a) { return a.map(function (v, i) { return { x: F.loss_years[i], y: v }; }); }
    mk("cFireClear", { type: "line",
      data: { datasets: [
        line(byYear(dr["Wildfire"]), RED, { label: T.drv.fire, pointRadius: 3 }),
        line(byYear(perm), BLUE, { label: T.drv.permanent, pointRadius: 3 })
      ] },
      options: { responsive: true, maintainAspectRatio: false, parsing: false, interaction: NEAR,
        plugins: { legend: legendTop(), tooltip: tipXY(T.mha, 1) },
        scales: { x: yearAxis(2000, 2026), y: yAxis(T.mhaYr, { min: 0 }) } } });

    mk("cFaoFlow", { type: "bar",
      data: { labels: F.fao_periods.map(function (r) { return r[0]; }), datasets: [
        { label: T.deforested, data: F.fao_periods.map(function (r) { return r[1]; }), backgroundColor: RED, borderRadius: 3 },
        { label: T.newForest, data: F.fao_periods.map(function (r) { return r[2]; }), backgroundColor: BLUE, borderRadius: 3 },
        { label: T.netChange, data: F.fao_periods.map(function (r) { return r[3]; }), backgroundColor: SLATE, borderRadius: 3 }
      ] },
      options: { responsive: true, maintainAspectRatio: false, interaction: INDEX,
        plugins: { legend: legendTop(), tooltip: tipCat(T.mhaYr, 1, true) },
        scales: { x: { grid: { display: false } }, y: yAxis(T.mhaYr, { grid: zeroGrid() }) } } });

    mk("cTowns", { type: "bar",
      data: { labels: F.towns_top.map(function (r) { return country(r[0]); }),
        datasets: [{ data: F.towns_top.map(function (r) { return r[1]; }), backgroundColor: AMBER, borderRadius: 3 }] },
      options: { indexAxis: "y", responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: tipCat(T.mha, 2) },
        scales: { x: yAxis(T.townsMha), y: { grid: { display: false }, ticks: { autoSkip: false } } } } });

    mk("cLossRise", { type: "bar",
      data: { labels: F.rise.map(function (r) { return T.drv[r[0] === "other" ? "natural" : r[0]]; }), datasets: [
        { label: T.early, data: F.rise.map(function (r) { return r[1]; }), backgroundColor: SLATE, borderRadius: 3 },
        { label: T.late, data: F.rise.map(function (r) { return r[2]; }), backgroundColor: RED, borderRadius: 3 }
      ] },
      options: { indexAxis: "y", responsive: true, maintainAspectRatio: false, interaction: { mode: "index", axis: "y", intersect: false },
        plugins: { legend: legendTop(), tooltip: { callbacks: { label: function (c) { return c.dataset.label + ": " + f(c.parsed.x, 1) + " " + T.mhaYr; } } } },
        scales: { x: yAxis(T.mhaYr, { min: 0 }), y: { grid: { display: false }, ticks: { autoSkip: false } } } } });

    var rows = F.gainers.concat(F.losers.slice().reverse());
    mk("cNetChange", { type: "bar",
      data: { labels: rows.map(function (r) { return country(r[0]); }),
        datasets: [{ data: rows.map(function (r) { return r[1]; }),
          backgroundColor: rows.map(function (r) { return r[1] < 0 ? RED : BLUE; }), borderRadius: 3 }] },
      options: { indexAxis: "y", responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: tipCat(T.mhaYr, 2, true) },
        scales: { x: yAxis(T.netYr, { grid: zeroGrid() }), y: { grid: { display: false }, ticks: { autoSkip: false } } } } });

    mk("cSatTop", { type: "bar",
      data: { labels: F.sat_top.map(function (r) { return country(r[0]); }),
        datasets: [{ data: F.sat_top.map(function (r) { return r[1]; }), backgroundColor: AMBER, borderRadius: 3 }] },
      options: { indexAxis: "y", responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) {
          return f(c.parsed.x, 1) + " " + T.mha + " = " + f(F.sat_top[c.dataIndex][2], 1) + "% " + T.ofCover; } } } },
        scales: { x: yAxis(T.lossMha), y: { grid: { display: false }, ticks: { autoSkip: false } } } } });
  }

  /* ---------- 4. forest and temperature ---------- */
  function buildLocal() {
    /* amber, blue, green is the three-colour set with no failing pair; the shapes carry the same split for colour-blind readers */
    var groups = [[T.latT, AMBER, 0, 23.5, "circle"], [T.latM, BLUE, 23.5, 50, "triangle"], [T.latH, GREEN, 50, 91, "rect"]];
    mk("cScatter", { type: "scatter",
      data: { datasets: groups.map(function (g) {
        return { label: g[0], backgroundColor: g[1], borderColor: "#fff", borderWidth: 1, pointRadius: 5, pointHoverRadius: 7, pointStyle: g[4],
          data: D.scatter.filter(function (r) { return r[3] >= g[2] && r[3] < g[3]; })
            .map(function (r) { return { x: r[1], y: r[2], name: r[0], lat: r[3] }; }) };
      }) },
      options: { responsive: true, maintainAspectRatio: false,
        plugins: { legend: legendTop(), tooltip: { callbacks: { label: function (c) {
          var p = c.raw; return p.name + ": " + f(p.x, 1, true) + "%, " + f(p.y, 2, true) + " °C, " + T.lat + " " + f(p.lat, 0) + "°"; } } } },
        scales: { x: yAxis(T.xForest, { type: "linear", grid: zeroGrid() }), y: yAxis(T.yWarm, { min: 0 }) } } });

    var R = D.lst.ranges;
    function rng(key) { return R[key].map(function (r) { return r[2] >= 20 ? [r[0], r[1]] : null; }); }
    function bar(label, key, color) { return { label: label, data: rng(key), cells: R[key], backgroundColor: color, borderRadius: 3, minBarLength: 4 }; }
    mk("cLst", { type: "bar",
      data: { labels: T.bands, datasets: [bar(T.day, "day", AMBER), bar(T.night, "night", INDIGO), bar(T.daily, "daily_mean", GREEN)] },
      options: { responsive: true, maintainAspectRatio: false,
        plugins: { legend: legendTop(), tooltip: { callbacks: { label: function (c) {
          var r = c.dataset.cells[c.dataIndex];
          return c.dataset.label + ": " + f(r[0], 2, true) + " … " + f(r[1], 2, true) + " K (" + f(r[2], 0) + " " + T.cells + ")"; } } } },
        scales: { x: { grid: { display: false }, ticks: { maxRotation: 0, autoSkip: false } }, y: yAxis(T.kelvin, { grid: zeroGrid() }) } } });

    var P = D.lst.profile;
    function lab(a, b) { return a < 0 ? (-a) + "–" + (-b) + "°S" : a + "–" + b + "°N"; }
    mk("cProfile", { type: "line",
      data: { labels: P.map(function (r) { return lab(r[0], r[1]); }), datasets: [
        line(P.map(function (r) { return r[2]; }), AMBER, { label: T.day, pointRadius: 3, borderDash: dash(AMBER) }),
        line(P.map(function (r) { return r[3]; }), INDIGO, { label: T.night, pointRadius: 3, borderDash: dash(INDIGO) }),
        line(P.map(function (r) { return r[4]; }), GREEN, { label: T.daily, pointRadius: 3 })
      ] },
      options: { responsive: true, maintainAspectRatio: false, interaction: INDEX,
        plugins: { legend: legendTop(), tooltip: tipCat("K", 2, true) },
        scales: { x: { grid: { display: false } }, y: yAxis(T.kelvin, { grid: zeroGrid() }) } } });
  }

  /* ---------- 4b. city and countryside ---------- */
  function buildCities() {
    var C = D.cities;
    mk("cCityTwo", { type: "bar",
      data: { labels: C.two.map(function (r) { return T.cityWhat[r[0] + " " + r[1]]; }), datasets: [
        { type: "line", showLine: false, data: C.two.map(function (r) { return r[2]; }), pointStyle: "rectRot", pointRadius: 7, pointHoverRadius: 8,
          backgroundColor: INK, borderColor: "#fff", borderWidth: 1.5 },
        { data: C.two.map(function (r) { return [r[3], r[4]]; }), backgroundColor: C.two.map(function (r) { return r[1] === "day" ? AMBER : INDIGO; }),
          borderRadius: 3, borderSkipped: false, maxBarThickness: 90 }
      ] },
      options: { responsive: true, maintainAspectRatio: false, interaction: INDEX,
        plugins: { legend: { display: false }, tooltip: { filter: function (it) { return it.datasetIndex === 0; }, callbacks: {
          title: function (items) { return [].concat(T.cityWhat[C.two[items[0].dataIndex][0] + " " + C.two[items[0].dataIndex][1]]).join(" "); },
          label: function (c) { var r = C.two[c.dataIndex]; return T.meanWord + " " + f(r[2], 2, true) + " °C, " + T.to95 + " " + f(r[3], 2, true) + " … " + f(r[4], 2, true); } } } },
        scales: { x: { grid: { display: false }, ticks: { maxRotation: 0, autoSkip: false } }, y: yAxis(T.cityDiff, { grid: zeroGrid() }) } } });

    mk("cCityList", { type: "bar",
      data: { labels: C.list.map(function (r) { return LANG === "pl" ? r[1] : r[0]; }), datasets: [
        { label: T.day, data: C.list.map(function (r) { return r[2]; }), backgroundColor: AMBER, borderRadius: 3 },
        { label: T.night, data: C.list.map(function (r) { return r[3]; }), backgroundColor: INDIGO, borderRadius: 3 }
      ] },
      options: { indexAxis: "y", responsive: true, maintainAspectRatio: false, interaction: { mode: "index", axis: "y", intersect: false },
        plugins: { legend: legendTop(), tooltip: tipCat("°C", 1, true) },
        scales: { x: yAxis(T.cityDiff, { grid: zeroGrid() }), y: { grid: { display: false }, ticks: { autoSkip: false } } } } });

    function steps(id, S, unit, xTitle, yTitle) {
      mk(id, { type: "line",
        data: { labels: S.day.map(function (v, i) { return S.edges[i] + "–" + S.edges[i + 1] + unit; }), datasets: [
          line(S.day, AMBER, { label: T.day, pointRadius: 4 }), line(S.night, INDIGO, { label: T.night, pointRadius: 4, borderDash: dash(INDIGO) })
        ] },
        options: { responsive: true, maintainAspectRatio: false, interaction: INDEX,
          plugins: { legend: legendTop(), tooltip: tipCat("°C", 2, true) },
          scales: { x: { grid: { display: false }, title: { display: true, text: xTitle, color: SLATE } }, y: yAxis(yTitle, { grid: zeroGrid() }) } } });
    }
    steps("cCityBuilt", C.built, "%", T.builtShare, T.cityDiff);
    steps("cCityHeight", C.height, " m", T.buildHeight, T.heightDiff);
  }

  /* ---------- 5. wood ---------- */
  function buildWood() {
    var W = D.wood;
    mk("cWood", { type: "line",
      data: { labels: W.year, datasets: [
        line(W.fuel, AMBER, { label: T.woodFuel, borderWidth: 2.4 }),
        line(W.industrial, BLUE, { label: T.woodInd, borderWidth: 2.4 })
      ] },
      options: { responsive: true, maintainAspectRatio: false, interaction: INDEX,
        plugins: { legend: legendTop(), tooltip: tipCat(T.mm3, 0) },
        scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 9 } }, y: yAxis(T.mm3, { min: 0 }) } } });

    mk("cWoodCont", { type: "bar",
      data: { labels: W.continents.map(function (r) { return T.cont[r[0]]; }),
        datasets: [{ data: W.continents.map(function (r) { return r[1]; }), backgroundColor: AMBER, borderRadius: 4, barPercentage: 0.7 }] },
      options: { responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: tipCat("%", 1) },
        scales: { x: { grid: { display: false } }, y: yAxis(T.pctFuel, { min: 0, max: 100 }) } } });

    mk("cScale", { type: "bar",
      data: { labels: W.scale.map(function (r) { return T.scale[r[0]]; }),
        datasets: [{ data: W.scale.map(function (r) { return r[2]; }),
          backgroundColor: W.scale.map(function (r) { return r[0] === "long_lived" ? RED : BLUE; }), borderRadius: 4, minBarLength: 3 }] },
      options: { indexAxis: "y", responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) {
          var r = W.scale[c.dataIndex];
          return (r[1] === r[2] ? f(r[2], 1) : f(r[1], 2) + " – " + f(r[2], 2)) + " " + T.gtc; } } } },
        scales: { x: yAxis(T.gtc), y: { grid: { display: false } } } } });
  }

  /* ---------- 6. ice and sea ---------- */
  function trendBand(id, rows, color) {
    var hi = rows.map(function (r) { return { x: r[0], y: r[1] + 2 * r[2] }; }),
        lo = rows.map(function (r) { return { x: r[0], y: r[1] - 2 * r[2] }; });
    mk(id, { type: "line",
      data: { datasets: [
        line(rows.map(function (r) { return { x: r[0], y: r[1] }; }), color, { label: T.trendTo, borderWidth: 2.4, pointRadius: 2.5 }),
        { label: T.band2se, data: hi, borderWidth: 0, pointRadius: 0, pointHoverRadius: 0, backgroundColor: "rgba(138,147,167,.28)", fill: "+1" },
        { label: "", data: lo, borderWidth: 0, pointRadius: 0, pointHoverRadius: 0, inLegend: false }
      ] },
      options: { responsive: true, maintainAspectRatio: false, parsing: false, interaction: NEAR,
        plugins: { legend: legendTop(), tooltip: { filter: function (c) { return c.datasetIndex === 0; }, callbacks: {
          title: function (items) { return items.length ? T.startYear + " " + items[0].parsed.x : ""; },
          label: function (c) { var r = rows[c.dataIndex]; return f(r[1], 2, true) + " ± " + f(r[2], 2) + " " + T.perDecade; } } } },
        scales: { x: yearAxis(1978, 2015, { title: { display: true, text: T.startYear, color: SLATE } }),
          y: yAxis(T.perDecade, { grid: zeroGrid() }) } } });
  }
  function buildIce() {
    var S = D.seaice, N = D.numbers;
    function extent(id, pts, color, label, mean) {
      mk(id, { type: "line",
        data: { datasets: [
          line(xy(pts), color, { label: label, pointRadius: 2 }),
          line([{ x: 1979, y: mean }, { x: 2026, y: mean }], SLATE, { label: T.mean8110, borderDash: [5, 4], borderWidth: 1.4 })
        ] },
        options: { responsive: true, maintainAspectRatio: false, parsing: false, interaction: NEAR,
          plugins: { legend: legendTop(), tooltip: tipXY(T.mkm2, 2) },
          scales: { x: yearAxis(1978, 2027), y: yAxis(T.mkm2) } } });
    }
    extent("cArctic", S.arctic_sept, BLUE, T.arcticSept, N.arctic_mean);
    extent("cAntarctic", S.antarctic_feb, AMBER, T.antFeb, N.antarctic_mean);
    trendBand("cStartArctic", S.start_year.arctic_sept, BLUE);
    trendBand("cStartAntarctic", S.start_year.antarctic_feb, AMBER);

    var L = D.timeline, gc = { "Brest": RED, "Cuxhaven": BLUE, "San Francisco": AMBER, "New York": INDIGO, "Fremantle": GREEN, "Stockholm": SLATE };
    var sea = Object.keys(gc).map(function (name) { return line(xy(L.gauges[name]), gc[name], { label: name, borderWidth: 1.2, borderDash: dash(gc[name]) }); });
    sea.push(line(xy(L.sea_level_sat), INK, { label: T.sat, borderWidth: 3 }));
    mk("cSea", { type: "line", data: { datasets: sea },
      options: { responsive: true, maintainAspectRatio: false, parsing: false, interaction: NEAR,
        plugins: { legend: legendTop(), tooltip: tipXY(T.mm, 0) },
        scales: { x: yearAxis(1800, 2030), y: yAxis(T.mm, { grid: zeroGrid() }) } } });

    var H = D.sealevel;
    mk("cHist", { type: "bar",
      data: { labels: H.hist.map(function (v, i) { return f(H.hist_edges[i], 0, H.hist_edges[i] !== 0); }),
        datasets: [{ data: H.hist, backgroundColor: H.hist.map(function (v, i) { return H.hist_edges[i] < 0 ? SLATE : BLUE; }),
          borderRadius: 2, categoryPercentage: 1, barPercentage: 0.94 }] },
      options: { responsive: true, maintainAspectRatio: false,
        plugins: { legend: { display: false }, tooltip: { callbacks: {
          title: function (items) {   /* the end bars also hold what lies beyond the scale */
            var i = items[0].dataIndex, lo = f(H.hist_edges[i], 0, true), hi = f(H.hist_edges[i + 1], 0, true);
            return (i === 0 ? hi + " " + T.orLess : i === H.hist.length - 1 ? lo + " " + T.orMore : lo + " … " + hi) + " " + T.mmYr; },
          label: function (c) { return f(c.parsed.y, 0) + " " + T.gauges; } } } },
        scales: { x: { grid: { display: false }, ticks: { maxRotation: 0 }, title: { display: true, text: T.mmYr, color: SLATE } }, y: yAxis(T.gauges) } } });

    mk("cSheets", { type: "line",
      data: { datasets: [
        line(xy(L.greenland), BLUE, { label: T.greenland, borderWidth: 1.8 }),
        line(xy(L.antarctica), AMBER, { label: T.antarctica, borderWidth: 1.8 })
      ] },
      options: { responsive: true, maintainAspectRatio: false, parsing: false, interaction: NEAR,
        plugins: { legend: legendTop(), tooltip: tipXY("Gt", 0) },
        scales: { x: yearAxis(2002, 2027), y: yAxis(T.gt, { grid: zeroGrid() }) } } });

    var E = D.icesheets;
    mk("cEras", { type: "bar",
      data: { labels: E.eras, datasets: [
        { label: T.greenland, data: E.greenland, backgroundColor: BLUE, borderRadius: 3 },
        { label: T.antarctica, data: E.antarctica, backgroundColor: AMBER, borderRadius: 3 }
      ] },
      options: { responsive: true, maintainAspectRatio: false, interaction: INDEX,
        plugins: { legend: legendTop(), tooltip: tipCat(T.gtYr, 0, true) },
        scales: { x: { grid: { display: false } }, y: yAxis(T.gtYr, { grid: zeroGrid() }) } } });
  }

  /* ---------- 7. correlations ---------- */
  function buildCorr() {
    function one(id, rows) {
      mk(id, { type: "bar",
        data: { labels: rows.map(function (r) { return T.tg[r[0]].split(", "); }), datasets: [      /* two lines, so a phone does not cut the long names */
          { label: T.rLevels, data: rows.map(function (r) { return r[4]; }), backgroundColor: RED, borderRadius: 3 },
          { label: T.rDetr, data: rows.map(function (r) { return r[5]; }), backgroundColor: BLUE, borderRadius: 3 },
          { label: T.rDiff, data: rows.map(function (r) { return r[6]; }), backgroundColor: AMBER, borderRadius: 3 }
        ] },
        options: { indexAxis: "y", responsive: true, maintainAspectRatio: false,
          plugins: { legend: legendTop(), tooltip: { callbacks: {
            label: function (c) { return c.dataset.label + ": r = " + f(c.parsed.x, 2, true); },
            footer: function (items) { var r = rows[items[0].dataIndex]; return r[2] + "–" + r[3] + ", n = " + r[1]; } } } },
          scales: { x: yAxis(T.rAxis, { min: -1, max: 1, grid: zeroGrid() }), y: { grid: { display: false }, ticks: { autoSkip: false } } } } });
    }
    one("cCorrTree", D.corr.tree_cover_loss_mha);
    one("cCorrPlacebo", D.corr.PLACEBO_wood_panels);
  }

  /* ---------- 8. net zero ---------- */
  function buildNetZero() {
    var Z = D.netzero, gc = { in_law: BLUE, in_policy_document: AMBER, pledge: INDIGO, proposed: GREEN, no_target: SLATE };
    var ds = Object.keys(gc).map(function (k) { return line(Z.groups[k], gc[k], { label: T.grp[k], borderDash: dash(gc[k]) }); });
    ds.push(line(Z.groups.world, INK, { label: T.grp.world, borderWidth: 3, borderDash: [6, 4] }));
    mk("cGroups", { type: "line", data: { labels: Z.year, datasets: ds },
      options: { responsive: true, maintainAspectRatio: false, interaction: INDEX,
        plugins: { legend: legendTop(), tooltip: tipCat("", 1) },
        scales: { x: { grid: { display: false }, ticks: { maxTicksLimit: 9 } }, y: yAxis(T.idx2015) } } });

    var Ld = Z.leaders;
    mk("cLeaders", { type: "bar",
      data: { labels: Ld.map(function (r) { return country(r[0]) + " (" + r[1] + ")"; }), datasets: [
        { label: T.peakEarly, data: Ld.map(function (r) { return r[1] < 1990 ? r[2] : null; }), backgroundColor: SLATE, borderRadius: 3 },
        { label: T.peakLate, data: Ld.map(function (r) { return r[1] < 1990 ? null : r[2]; }), backgroundColor: BLUE, borderRadius: 3 }
      ] },
      options: { indexAxis: "y", responsive: true, maintainAspectRatio: false,
        plugins: { legend: legendTop(), tooltip: tipCat("%", 1, true) },
        scales: { x: yAxis(T.sincePeak, { stacked: false, max: 0 }), y: { stacked: true, grid: { display: false }, ticks: { autoSkip: false } } } } });

    var P = Z.produced_vs_consumed.filter(function (r) { return r[0] !== "China" && r[0] !== "India"; });
    mk("cPvc", { type: "bar",
      data: { labels: P.map(function (r) { return country(r[0]); }), datasets: [
        { label: T.produced, data: P.map(function (r) { return r[1]; }), backgroundColor: BLUE, borderRadius: 3 },
        { label: T.consumed, data: P.map(function (r) { return r[2]; }), backgroundColor: AMBER, borderRadius: 3 }
      ] },
      options: { responsive: true, maintainAspectRatio: false, interaction: INDEX,
        plugins: { legend: legendTop(), tooltip: tipCat("%", 1, true) },
        scales: { x: { grid: { display: false } }, y: yAxis(T.since1990pct, { grid: zeroGrid() }) } } });
  }

  function render() {
    destroy(Object.keys(charts));
    T = STR[LANG];
    Chart.defaults.locale = LANG === "pl" ? "pl-PL" : "en-GB";   /* axes that Chart.js formats itself follow the page language, not the browser */
    buildTimeline(); windowsTable(); buildCarbon(); buildForests(); buildLocal(); buildCities(); buildWood(); buildIce(); buildCorr(); buildNetZero();
  }

  /* ---------- public API ---------- */
  window.setResearchLang = function (lang) {
    LANG = (lang === "pl") ? "pl" : "en";
    if (window.Chart) render();
  };
  window.setTimelineStart = function (year) {
    tlStart = year;
    if (!window.Chart) return;
    destroy(TL_IDS);
    buildTimeline();
  };

  // initial paint (respect language already set on <body> by lang.js)
  function start() {
    fillNumbers();
    LANG = (document.body && document.body.classList.contains("lang-pl")) ? "pl" : "en";
    if (window.Chart) render(); else { T = STR[LANG]; windowsTable(); }
    // labels measured before the web font arrives are cut off at the edge, so draw once more when it does
    if (window.Chart && document.fonts && !document.fonts.check("12px Inter"))
      document.fonts.load("12px Inter").then(render, function () { console.warn("Web font not loaded; charts keep the fallback font."); });
  }
  if (document.readyState !== "loading") start();
  else document.addEventListener("DOMContentLoaded", start);
})();
