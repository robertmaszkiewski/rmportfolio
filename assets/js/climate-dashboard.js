/* Renders part one of the climate case study from window.CLIMATE (Chart.js v4).
   Bilingual: window.setClimateLang('en'|'pl') rebuilds every chart in that language.
   Figures in the page text are <span data-n="key"> tags filled from CLIMATE.numbers. */
(function () {
  var D = window.CLIMATE;
  if (!D) { console.error("CLIMATE data not loaded"); return; }

  /* same order as on the part-two page, checked there for colour-blind separation */
  var RED = "#c0392b", BLUE = "#2f6db0", AMBER = "#b7780e", INDIGO = "#3b4ea0", GREEN = "#1f8a5b",
      SLATE = "#8a93a7", GRID = "rgba(20,35,63,.07)";

  if (window.Chart) {
    Chart.defaults.font.family = "Inter, sans-serif";
    Chart.defaults.color = "#4b5874";
    Chart.defaults.plugins.legend.display = false;
  }

  /* ---------- i18n ---------- */
  var STR = {
    en: {
      anom: "°C vs 1850–1900", world: "World", band: "95% range, without the error of the 1850–1900 mean", paris: "1.5 °C above 1850–1900",
      nh: "Northern Hemisphere", sh: "Southern Hemisphere", anom8110: "°C vs 1981–2010",
      src: { HadCRUT5: "HadCRUT5 (UK)", GISTEMP: "GISTEMP (NASA)", NOAA: "NOAAGlobalTemp (US)", Berkeley: "Berkeley Earth", UAH: "UAH satellite, lower atmosphere" },
      perDec: "°C per decade", startYear: "start year", trendTo: "Trend from that year to 2025", se2: "± 2 standard errors",
      decade: "s", partial: "2020–2025 only", decMean: "decade mean",
      degC: "°C", annual: "Each year", mean30: "30-year mean", t50: "trend over the 50 years ending in", endYear: "last year of the 50",
      monthDiff: "°C, 1996–2025 minus 1659–1900", months: ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
      day: "Daily maximum", night: "Daily minimum", ten: "°C vs 1878–1907, 10-year mean",
      cAnom: "°C vs 1991–2020", trend60: "Trend 1960–2025", cMonth: "°C, 1996–2025 minus 1951–1980", was: "was", is: "is now",
      fastest: "Ten fastest", slowest: "Ten slowest", lat: "latitude", countries: "countries", mean: "mean", range: "range", s: "S", n: "N",
      obs: "Observed", fromCo2: "Expected from CO₂ alone", fromLine: "Straight line continued", fitTo: "both fitted on 1850–1990 only",
      sunY: "Sunspots, 11-year mean", sun: "Sunspot number", t11: "World temperature, 11-year mean",
      raw: "Raw values", detr: "Trend removed", diff: "Year-to-year change", rAxis: "correlation with world temperature",
      who: { co2: ["CO₂", "in the air"], sun: ["Sunspots"], enso: ["El Niño /", "La Niña"], placebo: ["Wood", "panels", "(control)"] },
      ensoX: "El Niño index in the preceding winter (°C)", ensoY: "°C above or below the trend line", perDecShort: "°C per decade"
    },
    pl: {
      anom: "°C wzgl. 1850–1900", world: "Świat", band: "przedział 95%, bez błędu średniej 1850–1900", paris: "1,5 °C powyżej 1850–1900",
      nh: "Półkula północna", sh: "Półkula południowa", anom8110: "°C wzgl. 1981–2010",
      src: { HadCRUT5: "HadCRUT5 (Wielka Brytania)", GISTEMP: "GISTEMP (NASA)", NOAA: "NOAAGlobalTemp (USA)", Berkeley: "Berkeley Earth", UAH: "Satelita UAH, dolna atmosfera" },
      perDec: "°C na dekadę", startYear: "rok startowy", trendTo: "Trend od tego roku do 2025", se2: "± 2 błędy standardowe",
      decade: "", partial: "tylko 2020–2025", decMean: "średnia dekady",
      degC: "°C", annual: "Każdy rok", mean30: "Średnia 30-letnia", t50: "trend z 50 lat kończących się w", endYear: "ostatni rok z 50",
      monthDiff: "°C, 1996–2025 minus 1659–1900", months: ["Sty", "Lut", "Mar", "Kwi", "Maj", "Cze", "Lip", "Sie", "Wrz", "Paź", "Lis", "Gru"],
      day: "Maksimum dobowe", night: "Minimum dobowe", ten: "°C wzgl. 1878–1907, średnia 10-letnia",
      cAnom: "°C wzgl. 1991–2020", trend60: "Trend 1960–2025", cMonth: "°C, 1996–2025 minus 1951–1980", was: "było", is: "jest",
      fastest: "Dziesięć najszybszych", slowest: "Dziesięć najwolniejszych", lat: "szerokość geograficzna", countries: "krajów", mean: "średnia", range: "zakres", s: "S", n: "N",
      obs: "Pomiar", fromCo2: "Oczekiwane z samego CO₂", fromLine: "Przedłużona linia prosta", fitTo: "obie dopasowane tylko do lat 1850–1990",
      sunY: "Plamy słoneczne, średnia 11-letnia", sun: "Liczba plam słonecznych", t11: "Temperatura świata, średnia 11-letnia",
      raw: "Surowe wartości", detr: "Po usunięciu trendu", diff: "Zmiana z roku na rok", rAxis: "korelacja z temperaturą świata",
      who: { co2: ["CO₂", "w powietrzu"], sun: ["Plamy", "słoneczne"], enso: ["El Niño /", "La Niña"], placebo: ["Płyty", "drewniane", "(kontrola)"] },
      ensoX: "wskaźnik El Niño w poprzedzającej zimie (°C)", ensoY: "°C powyżej lub poniżej linii trendu", perDecShort: "°C na dekadę"
    }
  };

  var LANG = "en", T = STR.en, charts = {}, country = "POL";

  function fmt(v, d, lang, sign) {
    v = Number(Number(v).toFixed(d));   // toFixed first, so both languages show the same digits
    var s = Math.abs(v).toLocaleString(lang === "pl" ? "pl-PL" : "en-GB", { minimumFractionDigits: d, maximumFractionDigits: d });
    return (v < 0 ? "−" : sign && v > 0 ? "+" : "") + s;
  }
  function f(v, d, sign) { return fmt(v, d, LANG, sign); }
  /* years are plain labels: data-y keeps "1737" from becoming "1,737" */
  function fillNumbers() {
    var els = document.querySelectorAll("[data-n]");
    for (var i = 0; i < els.length; i++) {
      var el = els[i], key = el.getAttribute("data-n"), v = D.numbers[key];
      if (v === undefined || v === null) { console.error("no number for " + key); el.textContent = "?"; continue; }
      el.textContent = el.hasAttribute("data-y") ? String(v)
        : fmt(v, Number(el.getAttribute("data-d") || 0), el.closest(".lang-pl:not(body)") ? "pl" : "en", el.hasAttribute("data-s"));
    }
  }
  function cname(code) {
    var c = D.countries[code], name = c.name;
    if (LANG === "pl") { try { name = new Intl.DisplayNames(["pl"], { type: "region" }).of(c.iso2) || c.name; } catch (e) { name = c.name; } }
    return name + (c.note ? c.note[LANG] : "");   // "Norway (with Svalbard)"
  }

  function mk(id, cfg) {
    var el = document.getElementById(id);
    if (!el) return;
    if (charts[id]) charts[id].destroy();
    cfg.options = Object.assign({ responsive: true, maintainAspectRatio: false }, cfg.options);
    charts[id] = new Chart(el, cfg);
  }
  function xy(a) { return a.map(function (p) { return { x: p[0], y: p[1] }; }); }
  function line(data, color, extra) {
    return Object.assign({ type: "line", data: data, borderColor: color, backgroundColor: color, borderWidth: 2, pointRadius: 0, pointHitRadius: 8, tension: 0 }, extra || {});
  }
  function bandSets(rows, lo, hi, color, label) {   // two invisible lines with the area between them filled
    return [
      line(rows.map(function (r) { return { x: r[0], y: r[lo] }; }), "transparent", { borderWidth: 0, pointHitRadius: 0, silent: true, order: 9 }),
      line(rows.map(function (r) { return { x: r[0], y: r[hi] }; }), "transparent", { borderWidth: 0, pointHitRadius: 0, backgroundColor: color, fill: "-1", label: label, bandLegend: color, order: 9 })
    ];
  }
  function legend() {
    return { display: true, position: "top", labels: { usePointStyle: true, boxWidth: 8, padding: 12,
      filter: function (it, data) { var d = data.datasets[it.datasetIndex]; if (d.bandLegend) it.fillStyle = d.bandLegend; return !d.silent; } } };
  }
  function yearX(min, max, title) {
    return { type: "linear", min: min, max: max, grid: { display: false }, title: title ? { display: true, text: title, color: SLATE } : undefined,
      ticks: { maxTicksLimit: 9, includeBounds: false, maxRotation: 0, callback: function (v) { return Math.round(v) === v ? String(v) : ""; } } };
  }
  function yAx(title, extra) {
    return Object.assign({ grid: { color: function (c) { return c.tick && c.tick.value === 0 ? "rgba(21,35,63,.45)" : GRID; } },
      title: { display: true, text: title, color: SLATE } }, extra || {});
  }
  function tip(unit, d, sign) {
    return { filter: function (i) { return !i.dataset.silent && !i.dataset.bandLegend; }, callbacks: {
      title: function (it) { return it.length ? String(it[0].parsed.x) : ""; },
      label: function (c) { return c.dataset.label + ": " + f(c.parsed.y, d, sign) + " " + unit; } } };
  }
  var near = { mode: "index", intersect: false };

  /* ---------- 2 · the global record ---------- */
  function buildGlobal() {
    var W = D.world, last = W[W.length - 1][0];
    mk("cGlobal", { data: { datasets: bandSets(W, 2, 3, "rgba(192,57,43,.18)", T.band).concat([
      line(W.map(function (r) { return { x: r[0], y: r[1], lo: r[2], hi: r[3] }; }), RED, { label: T.world }),
      line([{ x: 1850, y: 1.5 }, { x: last, y: 1.5 }], SLATE, { label: T.paris, borderWidth: 1.2, borderDash: [5, 5], pointHitRadius: 0 })]) },
      options: { interaction: { mode: "nearest", axis: "x", intersect: false }, plugins: { legend: legend(), tooltip: Object.assign(tip(T.degC, 2, true), {
        filter: function (i) { return i.dataset.label === T.world; },
        callbacks: { title: function (it) { return it.length ? String(it[0].parsed.x) : ""; },
          label: function (c) { return f(c.parsed.y, 2, true) + " °C (" + T.band + ": " + f(c.raw.lo, 2, true) + " … " + f(c.raw.hi, 2, true) + ")"; } } }) },
        scales: { x: yearX(1850, last), y: yAx(T.anom) } } });

    var col = { HadCRUT5: RED, GISTEMP: BLUE, NOAA: AMBER, Berkeley: INDIGO, UAH: GREEN }, dash = { NOAA: [7, 3], Berkeley: [2, 3] };
    mk("cSources", { data: { datasets: Object.keys(col).map(function (k) {
      return line(xy(D.sources[k].series.filter(function (p) { return p[0] >= 1950; })), col[k], { label: T.src[k], borderDash: dash[k] || [], borderWidth: k === "UAH" ? 2.4 : 1.6 }); }) },
      options: { interaction: { mode: "x", intersect: false }, plugins: { legend: legend(), tooltip: tip(T.degC, 2, true) }, scales: { x: yearX(1950, last), y: yAx(T.anom8110) } } });

    mk("cHemi", { data: { datasets: [line(xy(D.nh), AMBER, { label: T.nh }), line(xy(D.sh), BLUE, { label: T.sh })] },
      options: { interaction: near, plugins: { legend: legend(), tooltip: tip(T.degC, 2, true) }, scales: { x: yearX(1850, last), y: yAx(T.anom) } } });

    mk("cStart", { data: { datasets: bandSets(D.starts, 2, 3, "rgba(47,109,176,.20)", T.se2).concat([
      line(D.starts.map(function (r) { return { x: r[0], y: r[1], lo: r[2], hi: r[3] }; }), BLUE, { label: T.trendTo })]) },
      options: { interaction: { mode: "nearest", axis: "x", intersect: false }, plugins: { legend: legend(), tooltip: { filter: function (i) { return i.dataset.label === T.trendTo; }, callbacks: {
        title: function (it) { return it.length ? it[0].parsed.x + "–2025" : ""; },
        label: function (c) { return f(c.parsed.y, 2, true) + " " + T.perDec + " (" + f(c.raw.lo, 2, true) + " … " + f(c.raw.hi, 2, true) + ")"; } } } },
        scales: { x: yearX(1850, D.starts[D.starts.length - 1][0], T.startYear), y: yAx(T.perDec, { min: -0.1, max: 0.6 }) } } });

    mk("cDecades", { type: "bar", data: { labels: D.decades.map(function (d) { return d[0] + T.decade; }),
      datasets: [{ data: D.decades.map(function (d) { return d[1]; }), backgroundColor: D.decades.map(function (d) { return d[1] < 0 ? BLUE : RED; }), borderRadius: 3 }] },
      options: { plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) {
        return T.decMean + ": " + f(c.parsed.y, 2, true) + " °C" + (D.decades[c.dataIndex][2] < 10 ? " (" + T.partial + ")" : ""); } } } },
        scales: { x: { grid: { display: false }, ticks: { autoSkip: true, maxRotation: 60 } }, y: yAx(T.anom) } } });
  }

  /* ---------- 3 · the longest thermometer ---------- */
  function buildCet() {
    var C = D.cet;
    mk("cCet", { data: { datasets: [line(xy(C.mean30), RED, { label: T.mean30, borderWidth: 2.8, order: 1 }),
      line(xy(C.annual), "rgba(138,147,167,.75)", { label: T.annual, borderWidth: 1, order: 2 })] },
      options: { interaction: { mode: "x", intersect: false }, plugins: { legend: legend(), tooltip: tip("°C", 1) }, scales: { x: yearX(1659, 2025), y: yAx(T.degC) } } });

    mk("cCet50", { data: { datasets: [line(xy(C.trend50), BLUE, { label: T.t50, fill: { target: "origin", above: "rgba(192,57,43,.16)", below: "rgba(47,109,176,.16)" } })] },
      options: { interaction: { mode: "nearest", axis: "x", intersect: false }, plugins: { legend: { display: false }, tooltip: { callbacks: {
        title: function (it) { return it.length ? (it[0].parsed.x - 49) + "–" + it[0].parsed.x : ""; },
        label: function (c) { return f(c.parsed.y, 2, true) + " " + T.perDec; } } } },
        scales: { x: yearX(1708, 2025, T.endYear), y: yAx(T.perDec) } } });

    mk("cCetMonths", { type: "bar", data: { labels: T.months, datasets: [{ data: C.month_change, backgroundColor: RED, borderRadius: 3 }] },
      options: { plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { return f(c.parsed.y, 1, true) + " °C"; } } } },
        scales: { x: { grid: { display: false } }, y: yAx(T.monthDiff, { beginAtZero: true }) } } });

    mk("cDayNight", { data: { datasets: [line(xy(C.day), AMBER, { label: T.day }), line(xy(C.night), INDIGO, { label: T.night, borderDash: [2, 3] })] },
      options: { interaction: near, plugins: { legend: legend(), tooltip: tip("°C", 1, true) }, scales: { x: yearX(1887, 2025), y: yAx(T.ten) } } });
  }

  /* ---------- 4 · country by country ---------- */
  function buildCountry() {
    var c = D.countries[country], xs = [], sx = 0, sy = 0, n = 0;
    c.a.forEach(function (v, i) { if (v !== null) xs.push({ x: 1940 + i, y: v }); });
    xs.forEach(function (p) { if (p.x >= 1960) { sx += p.x; sy += p.y; n++; } });
    var mx = sx / n, my = sy / n, tl = [1960, 2025].map(function (x) { return { x: x, y: my + c.trend / 10 * (x - mx) }; });
    mk("cCountry", { data: { datasets: [line(xs, "rgba(138,147,167,.9)", { label: T.annual, borderWidth: 1.6, order: 2 }),
      line(tl, RED, { label: T.trend60 + ": " + f(c.trend, 2, true) + " ± " + f(c.se, 2) + " " + T.perDec, borderWidth: 2.4, pointHitRadius: 0, order: 1 })] },
      options: { interaction: { mode: "nearest", axis: "x", intersect: false }, plugins: { legend: legend(), tooltip: Object.assign(tip("°C", 2, true), { filter: function (i) { return i.dataset.label === T.annual; } }) },
        scales: { x: yearX(1940, 2025), y: yAx(T.cAnom) } } });
    mk("cCountryMonths", { type: "bar", data: { labels: T.months, datasets: [{ data: c.dm, backgroundColor: c.dm.map(function (v) { return v < 0 ? BLUE : RED; }), borderRadius: 3 }] },
      options: { plugins: { legend: { display: false }, tooltip: { callbacks: {
        label: function (x) { return f(x.parsed.y, 1, true) + " °C"; },
        footer: function (it) { var i = it[0].dataIndex; return T.was + " " + f(c.early[i], 1) + " °C, " + T.is + " " + f(c.recent[i], 1) + " °C"; } } } },
        scales: { x: { grid: { display: false } }, y: yAx(T.cMonth, { beginAtZero: true }) } } });
  }
  function fillPicker() {
    var sel = document.getElementById("countryPick");
    if (!sel) return;
    var codes = Object.keys(D.countries).map(function (k) { return [k, cname(k)]; });
    codes.sort(function (a, b) { return a[1].localeCompare(b[1], LANG); });
    sel.innerHTML = "";
    codes.forEach(function (c) { var o = document.createElement("option"); o.value = c[0]; o.textContent = c[1]; sel.appendChild(o); });
    sel.value = country;
    sel.onchange = function () { country = sel.value; buildCountry(); };
  }
  function buildWhere() {
    var top = D.order.slice(0, 10), low = D.order.slice(-10), all = top.concat(low);
    mk("cRank", { type: "bar", data: { labels: all.map(cname), datasets: [{ data: all.map(function (k) { return D.countries[k].trend; }),
      backgroundColor: all.map(function (k, i) { return i < 10 ? RED : BLUE; }), borderRadius: 3 }] },
      options: { indexAxis: "y", plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) {
        return f(c.parsed.x, 2, true) + " ± " + f(D.countries[all[c.dataIndex]].se, 2) + " " + T.perDec; } } } },
        scales: { x: { grid: { color: GRID }, beginAtZero: true, title: { display: true, text: T.perDec, color: SLATE } }, y: { grid: { display: false }, ticks: { autoSkip: false, font: { size: 11 } } } } } });

    var P = Object.keys(D.countries).filter(function (k) { return D.countries[k].lat !== null; }).map(function (k) { var c = D.countries[k]; return { x: c.lat, y: c.trend, k: k }; });
    function latLab(v) { return v === 0 ? "0°" : Math.abs(v) + "°" + (v < 0 ? T.s : T.n); }
    mk("cLat", { type: "scatter", data: { datasets: [{ data: P, backgroundColor: "rgba(47,109,176,.65)", borderColor: "#fff", borderWidth: 1, pointRadius: 5, pointHoverRadius: 7 }] },
      options: { plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { return cname(c.raw.k) + " (" + latLab(Math.round(c.raw.x)) + "): " + f(c.raw.y, 2, true) + " " + T.perDec; } } } },
        scales: { x: { type: "linear", min: -60, max: 80, grid: { color: GRID }, title: { display: true, text: T.lat, color: SLATE }, ticks: { stepSize: 20, callback: latLab } }, y: yAx(T.perDec, { beginAtZero: true }) } } });

    function bandLab(b) { return b[0] < 0 ? (-b[1]) + "–" + (-b[0]) + "°" + T.s : b[0] + "–" + b[1] + "°" + T.n; }
    mk("cBands", { type: "bar", data: { labels: D.bands.map(bandLab), datasets: [{ data: D.bands.map(function (b) { return b[2]; }), backgroundColor: BLUE, borderRadius: 3 }] },
      options: { plugins: { legend: { display: false }, tooltip: { callbacks: {
        label: function (c) { return T.mean + ": " + f(c.parsed.y, 2, true) + " " + T.perDec; },
        footer: function (it) { var b = D.bands[it[0].dataIndex]; return T.range + ": " + f(b[3], 2) + "–" + f(b[4], 2) + ", " + b[5] + " " + T.countries; } } } },
        scales: { x: { grid: { display: false } }, y: yAx(T.perDec, { beginAtZero: true }) } } });
  }

  /* ---------- 5 · what moves with it ---------- */
  function buildWhy() {
    var fixed = function (s) { s.width = 62; };   // same axis width, so the two stacked panels line up
    mk("cSunT", { data: { datasets: [line(xy(D.t11), RED, { label: T.t11 })] },
      options: { interaction: near, plugins: { legend: legend(), tooltip: tip("°C", 2, true) }, scales: { x: yearX(1850, 2025), y: yAx("°C", { afterFit: fixed }) } } });
    mk("cSunS", { data: { datasets: [line(xy(D.sun), AMBER, { label: T.sunY })] },
      options: { interaction: near, plugins: { legend: legend(), tooltip: tip("", 0) }, scales: { x: yearX(1850, 2025), y: yAx(T.sun, { beginAtZero: true, afterFit: fixed }) } } });

    var O = D.co2, a = [], b = [], n = 0, sx = 0, sy = 0, sxx = 0, sxy = 0;
    O.forEach(function (r) { a.push({ x: r[0], y: D.fit.icept + D.fit.slope * Math.log(r[1]) });
      if (r[0] <= D.numbers.fit_to) { n++; sx += r[0]; sy += r[2]; sxx += r[0] * r[0]; sxy += r[0] * r[2]; } });
    var m = (n * sxy - sx * sy) / (n * sxx - sx * sx), q = (sy - m * sx) / n;
    b = [O[0][0], O[O.length - 1][0]].map(function (x) { return { x: x, y: m * x + q }; });
    mk("cCo2", { data: { datasets: [line(O.map(function (r) { return { x: r[0], y: r[2] }; }), "rgba(192,57,43,.85)", { label: T.obs, borderWidth: 1.6, order: 3 }),
      line(a, BLUE, { label: T.fromCo2, borderWidth: 2.6, order: 1 }), line(b, SLATE, { label: T.fromLine, borderDash: [6, 4], order: 2 })] },
      options: { interaction: { mode: "x", intersect: false }, plugins: { legend: legend(), tooltip: tip("°C", 2, true), subtitle: { display: true, text: T.fitTo, color: SLATE, padding: { bottom: 6 } } },
        scales: { x: yearX(1850, 2025), y: yAx(T.anom) } } });

    var keys = ["co2", "sun", "enso", "placebo"];
    mk("cCorr", { type: "bar", data: { labels: keys.map(function (k) { return T.who[k]; }), datasets: [[T.raw, SLATE], [T.detr, BLUE], [T.diff, AMBER]].map(function (s, i) {
      return { label: s[0], data: keys.map(function (k) { return D.corr[k][i]; }), backgroundColor: s[1], borderRadius: 3 }; }) },
      options: { plugins: { legend: legend(), tooltip: { callbacks: { title: function (it) { return T.who[keys[it[0].dataIndex]].join(" "); }, label: function (c) { return c.dataset.label + ": r = " + f(c.parsed.y, 2); } } } },
        scales: { x: { grid: { display: false }, ticks: { maxRotation: 0, autoSkip: false, font: { size: 10.5 } } }, y: yAx(T.rAxis, { min: -0.2, max: 1 }) } } });

    mk("cEnso", { type: "scatter", data: { datasets: [{ data: D.enso.map(function (r) { return { x: r[1], y: r[2], yr: r[0] }; }),
      backgroundColor: D.enso.map(function (r) { return r[1] >= 0.5 ? RED : r[1] <= -0.5 ? BLUE : SLATE; }), borderColor: "#fff", borderWidth: 1, pointRadius: 5.5, pointHoverRadius: 7.5 }] },
      options: { plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { return c.raw.yr + ": " + f(c.raw.y, 2, true) + " °C, " + "El Niño " + f(c.raw.x, 1, true); } } } },
        scales: { x: { grid: { color: GRID }, title: { display: true, text: T.ensoX, color: SLATE } }, y: yAx(T.ensoY) } } });
  }

  function render() {
    if (!window.Chart) return;   // chart-guard.js tells the reader
    Chart.defaults.locale = LANG === "pl" ? "pl-PL" : "en-GB";
    buildGlobal(); buildCet(); buildCountry(); buildWhere(); buildWhy();
  }
  window.setClimateLang = function (l) {
    LANG = l === "pl" ? "pl" : "en"; T = STR[LANG];
    fillNumbers(); fillPicker(); render();
  };

  var pl = document.body && document.body.classList.contains("lang-pl");
  window.setClimateLang(pl ? "pl" : "en");
})();
