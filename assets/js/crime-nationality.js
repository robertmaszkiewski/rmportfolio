/* Part two of the UK Crime page: conviction occasions by recorded nationality (window.CRIME_NAT, Chart.js v4).
   crime-dashboard.js calls window.setCrimeNatLang('en'|'pl') whenever the page language changes. */
(function () {
  var D = window.CRIME_NAT;
  if (!D) { console.error("CRIME_NAT data not loaded"); return; }

  var BLUE = "#2f6db0", RED = "#c0392b", AMBER = "#b7780e", INDIGO = "#3b4ea0", GREEN = "#1f8a5b",
      SLATE = "#b4bccb", GRID = "rgba(20,35,63,.07)", SOFT = "#8a93a7";

  var STR = {
    en: {
      foreign: "Foreign nationality recorded", unknown: "Nationality unknown", share: "% of conviction occasions", occ: "conviction occasions",
      g: { violence: "Violence against the person", sexual: "Sexual offences", robbery: "Robbery", theft: "Theft", damage: "Criminal damage and arson", drugs: "Drug offences", weapons: "Possession of weapons" },
      six: "Six groups without violence", foreignShare: "foreign nationals, % of conviction occasions",
      hidden: "+ {n} hidden cells (usually 1–9 each)", hidden1: "+ 1 hidden cell (usually 1–9)", at: "at least",
      rest: "All other violence offences", emerg: "Assault of an emergency worker", restrain: "Breach of a restraining order", people: "people in prison",
      code: { "39": "Theft from the person", "92A.10": "Class B drugs: production, supply", "20A.2": "Sexual assault on a female", "58D": "Criminal damage", "49": "Other theft",
        "92A.09": "Class A drugs: production, supply", "92D.01": "Class A drugs: possession", "92D.02": "Class B drugs (not cannabis): possession", "10D": "Carrying a blade or point", "34": "Robbery",
        "10C.2": "Other weapons: possession", "92E.01": "Cannabis: possession", "28.2": "Burglary of a home", "46": "Shoplifting", "8.Q": "Stalking", "5A": "Wounding with intent", "30A.2": "Burglary, not a home",
        "8.21": "Controlling or coercive behaviour", "8F": "Wounding without intent", "88A": "Sexual grooming", "8.01": "Assault with actual bodily harm" },
      brit: { wb: "White British", ukb: "Minorities, born in the UK", nat: "Minorities, born abroad", bornUk: "Born in the UK", bornAb: "Born abroad, UK passport", about: "about",
        rows: { expected: "Expected from age and sex, 2021", courts2021: "Courts, 2021", courts2025: "Courts, 2025", prison2026: "Prisons, Sept 2026" }, allWhite: "White, all groups", splitAxis: "% of British people convicted or in prison",
        eth: { Asian: "Asian", Mixed: "Mixed", Black: "Black", "White other": "White, other than White British", Other: "Other" }, mil: "million residents, all ages", schoolAxis: "% cautioned or sentenced by about age 21", grants: "grants of citizenship, 2001–2025", of: "of",
        school: {} },
      nat: {}, adj: { Albanian: "Albania", Irish: "Ireland", Polish: "Poland", Romanian: "Romania", Indian: "India", Jamaican: "Jamaica", Afghan: "Afghanistan", Iranian: "Iran", Pakistani: "Pakistan", Iraqi: "Iraq", Portuguese: "Portugal", Somalian: "Somalia" }
    },
    pl: {
      foreign: "Zapisana narodowość obca", unknown: "Narodowość nieznana", share: "% skazań", occ: "skazań",
      g: { violence: "Przemoc wobec osoby", sexual: "Przestępstwa seksualne", robbery: "Rozbój", theft: "Kradzież", damage: "Zniszczenie mienia i podpalenie", drugs: "Przestępstwa narkotykowe", weapons: "Posiadanie broni" },
      six: "Sześć grup bez przemocy", foreignShare: "cudzoziemcy, % skazań",
      hidden: "+ ukryte komórki: {n} (zwykle po 1–9)", hidden1: "+ 1 ukryta komórka (zwykle 1–9)", at: "co najmniej",
      rest: "Pozostałe przestępstwa z użyciem przemocy", emerg: "Napaść na pracownika służb ratunkowych", restrain: "Złamanie zakazu zbliżania się", people: "osób w więzieniu",
      code: { "39": "Kradzież przy osobie, np. kieszonkowa", "92A.10": "Narkotyki klasy B: produkcja, handel", "20A.2": "Napaść seksualna na kobietę", "58D": "Zniszczenie mienia", "49": "Inna kradzież",
        "92A.09": "Narkotyki klasy A: produkcja, handel", "92D.01": "Narkotyki klasy A: posiadanie", "92D.02": "Narkotyki klasy B (bez marihuany): posiadanie", "10D": "Noszenie noża lub ostrza", "34": "Rozbój",
        "10C.2": "Inna broń: posiadanie", "92E.01": "Marihuana: posiadanie", "28.2": "Włamanie do domu", "46": "Kradzież w sklepie", "8.Q": "Stalking", "5A": "Zranienie z zamiarem", "30A.2": "Włamanie poza domem",
        "8.21": "Kontrola i przymus w związku", "8F": "Zranienie bez zamiaru", "88A": "Uwodzenie nieletnich", "8.01": "Pobicie z uszczerbkiem na zdrowiu" },
      brit: { wb: "Biali Brytyjczycy", ukb: "Mniejszości urodzone w UK", nat: "Mniejszości urodzone za granicą", bornUk: "Urodzeni w UK", bornAb: "Urodzeni za granicą, brytyjski paszport", about: "około",
        rows: { expected: "Oczekiwane z wieku i płci, 2021", courts2021: "Sądy, 2021", courts2025: "Sądy, 2025", prison2026: "Więzienia, wrzesień 2026" }, allWhite: "Biali, wszystkie grupy", splitAxis: "% Brytyjczyków skazanych lub w więzieniu",
        eth: { Asian: "Azjaci", Mixed: "Pochodzenie mieszane", Black: "Czarni", "White other": "Biali inni niż White British", Other: "Inni" }, mil: "mln mieszkańców, każdy wiek", schoolAxis: "% z upomnieniem lub wyrokiem do ok. 21. roku życia", grants: "nadania obywatelstwa, 2001–2025", of: "z",
        school: { Bangladeshi: "Bangladeszczycy", Indian: "Hindusi", Pakistani: "Pakistańczycy", "Any other Asian background": "Inni Azjaci", "Black African": "Czarni, pochodzenie afrykańskie", "Black Caribbean": "Czarni, pochodzenie karaibskie", "Any other black background": "Inni czarni", Chinese: "Chińczycy",
          "White and Asian": "Mieszane: białe i azjatyckie", "White and black African": "Mieszane: białe i czarne afrykańskie", "White and black Caribbean": "Mieszane: białe i czarne karaibskie", "Any other mixed background": "Inne mieszane", "Gypsy / Roma": "Romowie", Irish: "Irlandczycy",
          "Traveller of Irish heritage": "Irlandzcy Travellersi", "White British": "Biali Brytyjczycy", "Any other white background": "Inni biali", "Any other ethnic group": "Inna grupa etniczna" } },
      nat: { "South Africa": "RPA", Philippines: "Filipiny", "Sri Lanka": "Sri Lanka", Zimbabwe: "Zimbabwe", Ghana: "Ghana", Afghanistan: "Afganistan", Albania: "Albania", Algeria: "Algieria", Bangladesh: "Bangladesz", Bulgaria: "Bułgaria", "Czech Republic": "Czechy", Eritrea: "Erytrea", Georgia: "Gruzja", India: "Indie", Iran: "Iran", Iraq: "Irak",
        Ireland: "Irlandia", Italy: "Włochy", Jamaica: "Jamajka", Latvia: "Łotwa", Lithuania: "Litwa", Morocco: "Maroko", Nigeria: "Nigeria", Pakistan: "Pakistan", Poland: "Polska", Portugal: "Portugalia", Romania: "Rumunia",
        Slovakia: "Słowacja", Somalia: "Somalia", Sudan: "Sudan", Syria: "Syria", Turkey: "Turcja", Vietnam: "Wietnam" }
    }
  };

  var LANG = "en", T = STR.en, charts = {}, group = "all", LAST = D.years.length - 1;

  function num(v, d) {
    v = Number(v.toFixed(d || 0));
    return v.toLocaleString(LANG === "pl" ? "pl-PL" : "en-GB", { minimumFractionDigits: d || 0, maximumFractionDigits: d || 0 });
  }
  function nat(n) { return T.nat[n] || n; }
  function pct(a, b) { return 100 * a / b; }
  function mk(id, cfg) {
    var el = document.getElementById(id);
    if (!el) return;
    if (charts[id]) charts[id].destroy();
    cfg.options = Object.assign({ responsive: true, maintainAspectRatio: false }, cfg.options);
    charts[id] = new Chart(el, cfg);
  }
  function legend() { return { display: true, position: "top", labels: { usePointStyle: true, boxWidth: 8, padding: 12 } }; }
  function title(t) { return { display: true, text: t, color: SOFT }; }
  function wrap(s, n) {   // long offence names on two lines
    if (s.length <= n) return s;
    var i = s.lastIndexOf(" ", n);
    return i < 1 ? s : [s.slice(0, i), s.slice(i + 1)];
  }
  function shareBars(id, rows, name, width) {
    mk(id, { type: "bar", data: { labels: rows.map(name), datasets: [
      { label: T.foreign, data: rows.map(function (r) { return pct(r.foreign, r.total); }), backgroundColor: BLUE, borderRadius: 2 },
      { label: T.unknown, data: rows.map(function (r) { return pct(r.unknown, r.total); }), backgroundColor: SLATE, borderRadius: 2 }] },
      options: { indexAxis: "y", plugins: { legend: legend(), tooltip: { callbacks: {
        title: function (it) { return name(rows[it[0].dataIndex]); },
        label: function (c) { var r = rows[c.dataIndex], n = c.datasetIndex ? r.unknown : r.foreign; return c.dataset.label + ": " + num(c.parsed.x, 1) + "% (" + num(n) + " / " + num(r.total) + ")"; } } } },
        scales: { x: { stacked: true, beginAtZero: true, grid: { color: GRID }, title: title(T.share), ticks: { callback: function (v) { return num(v) + "%"; } } },
          y: { stacked: true, grid: { display: false }, ticks: { autoSkip: false, font: { size: 11 },
            callback: function (v) { return wrap(this.getLabelForValue(v), this.chart.width < 500 ? 22 : width); } } } } } });
  }

  function buildTop() {
    var gi = D.groups.indexOf(group), rows = Object.keys(D.nationalities).filter(function (n) { return n !== "United Kingdom"; }).map(function (n) {
      var r = D.nationalities[n]; return { n: n, v: gi < 0 ? r.by_year[LAST] : r.g2025[gi], h: gi < 0 ? r.hidden_by_year[LAST] : 0 }; });
    if (gi < 0) rows = rows.filter(function (r) { return D.top_2025.indexOf(r.n) >= 0; });   // the page data hold complete totals only for these
    rows = rows.filter(function (r) { return r.v; }).sort(function (a, b) { return b.v - a.v; }).slice(0, 15);
    mk("natTop", { type: "bar", data: { labels: rows.map(function (r) { return nat(r.n); }), datasets: [{ data: rows.map(function (r) { return r.v; }), backgroundColor: BLUE, borderRadius: 3 }] },
      options: { indexAxis: "y", plugins: { legend: { display: false }, tooltip: { callbacks: {
        label: function (c) { var h = rows[c.dataIndex].h; return (h ? T.at + " " : "") + num(c.parsed.x) + " " + T.occ; },
        footer: function (it) { var h = rows[it[0].dataIndex].h; return h ? (h === 1 ? T.hidden1 : T.hidden.replace("{n}", h)) : ""; } } } },
        scales: { x: { beginAtZero: true, grid: { color: GRID }, title: title(T.occ + ", 2025"), ticks: { maxTicksLimit: 7, precision: 0 } }, y: { grid: { display: false }, ticks: { autoSkip: false } } } } });
    ["all"].concat(D.groups).forEach(function (k) { var b = document.getElementById("natBtn-" + k); if (b) b.classList.toggle("active", k === group); });
  }

  function render() {
    if (!window.Chart) return;
    Chart.defaults.locale = LANG === "pl" ? "pl-PL" : "en-GB";

    var G = D.by_group, byGroup = D.groups.map(function (k) { return { k: k, total: G[k].total[LAST], foreign: G[k].foreign[LAST], unknown: G[k].unknown[LAST] }; });
    byGroup.sort(function (a, b) { return b.foreign / b.total - a.foreign / a.total; });
    shareBars("natShare", byGroup, function (r) { return T.g[r.k]; }, 24);
    shareBars("natCodes", D.codes_2025, function (r) { return T.code[r.code.split(" ")[0]] || r.code; }, 60);

    var lines = [["drugs", GREEN, G.drugs, [2, 3]], ["sexual", INDIGO, G.sexual, [7, 3]], ["six", BLUE, D.six_groups, []], ["theft", AMBER, G.theft, [4, 2]]];
    mk("natTrend", { type: "line", data: { labels: D.years.map(String), datasets: lines.map(function (l) {
      return { label: l[0] === "six" ? T.six : T.g[l[0]], data: l[2].foreign.map(function (v, i) { return pct(v, l[2].total[i]); }), n: l[2],
        borderColor: l[1], backgroundColor: l[1], borderDash: l[3], borderWidth: l[0] === "six" ? 3.2 : 2, pointRadius: 3, tension: 0 }; }) },
      options: { interaction: { mode: "index", intersect: false }, plugins: { legend: legend(), tooltip: { callbacks: { label: function (c) {
        var n = c.dataset.n, i = c.dataIndex; return c.dataset.label + ": " + num(c.parsed.y, 1) + "% (" + num(n.foreign[i]) + " / " + num(n.total[i]) + ")"; } } } },
        scales: { x: { grid: { display: false } }, y: { beginAtZero: true, suggestedMax: 18, grid: { color: GRID }, title: title(T.foreignShare), ticks: { callback: function (v) { return num(v) + "%"; } } } } } });

    var B = D.violence_break, keys = Object.keys(B), em = B[keys[0].indexOf("8.22") === 0 ? keys[0] : keys[1]], ro = B[keys[0].indexOf("8.10") === 0 ? keys[0] : keys[1]];
    mk("natBreak", { type: "bar", data: { labels: D.years.map(String), datasets: [
      { label: T.rest, data: G.violence.total.map(function (v, i) { return v - em[i] - ro[i]; }), backgroundColor: BLUE },
      { label: T.emerg, data: em, backgroundColor: RED }, { label: T.restrain, data: ro, backgroundColor: AMBER }] },
      options: { plugins: { legend: legend(), tooltip: { callbacks: { label: function (c) { return c.dataset.label + ": " + num(c.parsed.y); } } } },
        scales: { x: { stacked: true, grid: { display: false } }, y: { stacked: true, grid: { color: GRID }, title: title(T.occ) } } } });

    var P = D.prison.top;
    mk("natPrison", { type: "bar", data: { labels: P.map(function (r) { return nat(STR.en.adj[r[0]] || r[0]); }), datasets: [{ data: P.map(function (r) { return r[1]; }), backgroundColor: INDIGO, borderRadius: 3 }] },
      options: { indexAxis: "y", plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { return num(c.parsed.x) + " " + T.people; } } } },
        scales: { x: { beginAtZero: true, grid: { color: GRID }, title: title(T.people) }, y: { grid: { display: false }, ticks: { autoSkip: false } } } } });
    buildTop();
    buildBritish();
  }

  // "Who is behind British?": the split is an estimate, the other three charts show published figures
  function buildBritish() {
    var B = window.CRIME_BRIT, S = T.brit;
    if (!B) { console.error("CRIME_BRIT data not loaded"); return; }
    var keys = ["expected", "courts2021", "courts2025", "prison2026"], parts = [[S.wb, SLATE], [S.ukb, INDIGO], [S.nat, AMBER]];
    var yWrap = function (n) { return function (v) { return wrap(this.getLabelForValue(v), this.chart.width < 500 ? 16 : n); }; };
    mk("britSplit", { type: "bar", data: { labels: keys.map(function (k) { return S.rows[k]; }), datasets: parts.map(function (p, i) {
      return { label: p[0], data: keys.map(function (k) { return B.split[k][i]; }), backgroundColor: p[1], borderRadius: 2 }; }) },
      options: { indexAxis: "y", plugins: { legend: legend(), tooltip: { callbacks: { label: function (c) {
        var white = c.datasetIndex === 0 && keys[c.dataIndex] === "prison2026"; return (white ? S.allWhite : c.dataset.label) + ": " + S.about + " " + num(c.parsed.x) + "%"; } } } },
        scales: { x: { stacked: true, min: 0, max: 100, grid: { color: GRID }, title: title(S.splitAxis), ticks: { callback: function (v) { return num(v) + "%"; } } },
          y: { stacked: true, grid: { display: false }, ticks: { autoSkip: false, callback: yWrap(16) } } } } });

    var eth = Object.keys(B.born);
    mk("britBorn", { type: "bar", data: { labels: eth.map(function (k) { return S.eth[k]; }), datasets: [[S.bornUk, INDIGO], [S.bornAb, AMBER]].map(function (p, i) {
      return { label: p[0], data: eth.map(function (k) { return B.born[k][i] / 1e6; }), backgroundColor: p[1], borderRadius: 2 }; }) },
      options: { indexAxis: "y", plugins: { legend: legend(), tooltip: { callbacks: { label: function (c) {
        var v = B.born[eth[c.dataIndex]]; return c.dataset.label + ": " + num(v[c.datasetIndex]) + " (" + num(pct(v[c.datasetIndex], v[0] + v[1])) + "%)"; } } } },
        scales: { x: { stacked: true, beginAtZero: true, grid: { color: GRID }, title: title(S.mil) }, y: { stacked: true, grid: { display: false }, ticks: { autoSkip: false, callback: yWrap(16) } } } } });

    mk("britSchool", { type: "bar", data: { labels: B.school.map(function (r) { return S.school[r[0]] || r[0]; }), datasets: [{ data: B.school.map(function (r) { return pct(r[2], r[1]); }),
      backgroundColor: B.school.map(function (r) { return r[0] === "White British" ? GREEN : BLUE; }), borderRadius: 3 }] },
      options: { indexAxis: "y", plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { var r = B.school[c.dataIndex]; return num(c.parsed.x, 1) + "% (" + num(r[2]) + " " + S.of + " " + num(r[1]) + ")"; } } } },
        scales: { x: { beginAtZero: true, grid: { color: GRID }, title: title(S.schoolAxis), ticks: { callback: function (v) { return num(v) + "%"; } } }, y: { grid: { display: false }, ticks: { autoSkip: false, font: { size: 11 }, callback: yWrap(40) } } } } });

    mk("britGrants", { type: "bar", data: { labels: B.grants.map(function (r) { return nat(r[0]); }), datasets: [{ data: B.grants.map(function (r) { return r[1]; }), backgroundColor: BLUE, borderRadius: 3 }] },
      options: { indexAxis: "y", plugins: { legend: { display: false }, tooltip: { callbacks: { label: function (c) { return num(c.parsed.x) + " (" + num(pct(c.parsed.x, B.grants_total), 1) + "%)"; } } } },
        scales: { x: { beginAtZero: true, grid: { color: GRID }, title: title(S.grants), ticks: { maxTicksLimit: 6 } }, y: { grid: { display: false }, ticks: { autoSkip: false } } } } });
  }

  window.setNatGroup = function (k) { group = k; buildTop(); };
  window.setCrimeNatLang = function (l) { LANG = l === "pl" ? "pl" : "en"; T = STR[LANG]; render(); };
  window.setCrimeNatLang(document.body && document.body.classList.contains("lang-pl") ? "pl" : "en");
})();
