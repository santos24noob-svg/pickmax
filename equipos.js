/* PickMax · Sección Equipos + Ficha de Equipo fiel a DashFut (Hero de club, Resumen 10 filas, Estadísticas 5 bloques con Línea Segura 80%, Resultados dark cards, Tabla, Fixture y Resumen PickMax) */
(function () {
  var TZ = 'America/Lima';
  var LEAGUES = {
    PL: { n: 'Premier League', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/23.png', ac: '#7c3aed' },
    PD: { n: 'LaLiga', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/15.png', ac: '#ef4444' },
    SA: { n: 'Serie A', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/12.png', ac: '#008fd7' },
    FL1: { n: 'Ligue 1', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/9.png', ac: '#2563eb' },
    BL1: { n: 'Bundesliga', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/10.png', ac: '#dc2626' },
    PPL: { n: 'Primeira Liga', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/14.png', ac: '#16a34a' },
    BJL: { n: '1A Pro League', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/6.png', ac: '#eab308' },
    AUL: { n: 'A-League', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/1308.png', ac: '#0ea5e9' },
    SCO: { n: 'Scottish Premiership', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/45.png', ac: '#1e3a8a' },
    CL: { n: 'Champions League', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/2.png', ac: '#1d4ed8' },
    EL: { n: 'Europa League', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/2310.png', ac: '#f97316' },
    ECL: { n: 'Conference League', logo: 'https://a.espncdn.com/i/leaguelogos/soccer/500/20296.png', ac: '#10b981' }
  };
  var TABS = ['Resumen', 'Estadísticas', 'Resultados', 'Tabla', 'Fixture'];
  var METRIC_HELP = {
    'Totales xP': 'Promedio de remates totales realizados por el equipo por partido.',
    'Al arco xP': 'Promedio de disparos que van entre los tres palos por partido.',
    'Precisión %': 'Porcentaje de remates totales que terminan yendo al arco.',
    'Línea segura (80%)': 'Valor mínimo alcanzado o superado en al menos el 80% de sus partidos.',
    '% partidos +10 remates': 'Porcentaje de partidos donde el equipo remató 10 o más veces.',
    '% partidos +15 remates': 'Porcentaje de partidos donde el equipo remató 15 o más veces.',
    'A favor xP': 'Promedio de tiros de esquina ganados por el equipo por partido.',
    'En contra xP': 'Promedio de tiros de esquina concedidos al rival por partido.',
    'Total xP': 'Promedio total de córners en el partido (propios + rivales).',
    'Línea segura total (80%)': 'Cantidad mínima de córners totales superada en al menos el 80% de los encuentros.',
    '% partidos +8 totales': 'Porcentaje de encuentros con 8 o más córners totales.',
    '% partidos +10 totales': 'Porcentaje de encuentros con 10 o más córners totales.',
    'Propias xP': 'Promedio de tarjetas recibidas por el propio equipo por partido.',
    '% partidos +2 propias': 'Porcentaje de partidos donde el equipo recibió 2 o más amarillas.',
    '% partidos +3 propias': 'Porcentaje de partidos donde el equipo recibió 3 o más amarillas.',
    'Rivales xP': 'Promedio de tarjetas rojas mostradas a los rivales por partido.',
    '% partidos con roja': 'Porcentaje de partidos del equipo donde hubo al menos una tarjeta roja.',
    'Faltas xP': 'Promedio de infracciones cometidas por el equipo por partido.',
    '% partidos +10 faltas': 'Porcentaje de partidos con 10 o más faltas cometidas.',
    '% partidos +14 faltas': 'Porcentaje de partidos con 14 o más faltas cometidas.'
  };

  var P = null, J = null;
  var st = { lg: 'PL', q: '', sort: 'pos', selected: null, tab: 'Resumen', scope: 'all', openTip: null };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function $(id) { return document.getElementById(id); }
  function fmtShortDate(d) {
    return new Date(d).toLocaleDateString('es-PE', { timeZone: TZ, day: 'numeric', month: 'short', year: 'numeric' });
  }
  function fmtFixDate(d) {
    return new Date(d).toLocaleDateString('es-PE', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
  }
  function fmtFixTime(d) {
    return new Date(d).toLocaleTimeString('es-PE', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: true });
  }

  function clubGradient(teamName, lgCode) {
    var n = String(teamName || '').toLowerCase();
    if (/arsenal|liverpool|man united|manchester united|bayern|sevilla|athletic|benfica|monaco|osaka|nottingham|southampton|brentford|mainz|stuttgart/.test(n)) {
      return 'linear-gradient(135deg,#6f0820 0%,#a61134 100%)';
    }
    if (/chelsea|inter|napoli|man city|manchester city|everton|lazio|marseille|leicester|porto|psg|paris|real sociedad|getafe|hoffenheim|schalke/.test(n)) {
      return 'linear-gradient(135deg,#0c2461 0%,#1d4ed8 100%)';
    }
    if (/barcelona|barca|crystal palace|bologna|basel|levante/.test(n)) {
      return 'linear-gradient(135deg,#181c5a 0%,#8d153a 100%)';
    }
    if (/betis|sporting|celtic|werder|wolfsburg|saint etienne|ferencvaros|panathinaikos/.test(n)) {
      return 'linear-gradient(135deg,#064e3b 0%,#059669 100%)';
    }
    if (/dortmund|villarreal|wolves|wolverhampton|watford|nantes|lens/.test(n)) {
      return 'linear-gradient(135deg,#3d2e04 0%,#856208 100%)';
    }
    if (/milan|atletico|leverkusen|frankfurt|roma|bournemouth|nice|rennes/.test(n)) {
      return 'linear-gradient(135deg,#5a0d18 0%,#18181b 100%)';
    }
    if (/real madrid|juventus|tottenham|newcastle|fulham|valencia|lyon/.test(n)) {
      return 'linear-gradient(135deg,#161b24 0%,#334155 100%)';
    }
    var ac = (LEAGUES[lgCode] && LEAGUES[lgCode].ac) || '#0ea96e';
    return 'linear-gradient(135deg,#0e1318 0%,' + ac + ' 135%)';
  }

  var CSS = [
    '#equipos{display:none;padding:38px 0 68px}#equipos.open{display:block}',
    '.eq-bar{display:flex;gap:8px;flex-wrap:wrap;align-items:center;margin-bottom:16px}',
    '.eq-bar input,.eq-bar select{font:inherit;font-size:.88rem;color:var(--tx);background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 13px}',
    '.eq-bar input{flex:1;min-width:210px}',
    '.eq-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(195px,1fr));gap:12px}',
    '.eq-card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 14px;text-align:center;cursor:pointer;transition:.15s;display:flex;flex-direction:column;align-items:center;gap:8px}',
    '.eq-card:hover{border-color:var(--em);transform:translateY(-2px)}',
    '.eq-card img{width:48px;height:48px;object-fit:contain}',
    '.eq-card strong{font-size:.92rem;line-height:1.25;color:var(--tx)}',
    '.eq-card small{font-size:.74rem;color:var(--mut)}',
    '.eq-meta{display:flex;gap:6px;align-items:center;justify-content:center;font-size:.74rem;color:var(--mut)}',
    '.eq-meta b{color:var(--em)}',

    /* Ficha de Equipo estilo DashFut */
    '.df-col{max-width:780px;margin:0 auto}',
    '.df-hero-wrap{border-radius:18px;overflow:hidden;border:1px solid var(--line);margin-bottom:20px;box-shadow:0 14px 36px rgba(0,0,0,.22)}',
    '.df-hero{padding:30px 28px;display:flex;align-items:center;justify-content:center;gap:28px;color:#fff}',
    '.df-hero-crest{width:100px;height:100px;object-fit:contain;filter:drop-shadow(0 8px 18px rgba(0,0,0,.38));flex-shrink:0}',
    '.df-hero-info{display:flex;flex-direction:column;gap:10px;min-width:0}',
    '.df-hero-info h2{margin:0;font-size:clamp(1.7rem,4vw,2.35rem);line-height:1.08;color:#fff;letter-spacing:-.5px}',
    '.df-form{display:flex;gap:6px;flex-wrap:wrap}',
    '.df-form i{font-style:normal;width:25px;height:25px;line-height:25px;border-radius:6px;text-align:center;font-size:.75rem;font-weight:800;display:inline-block}',
    '.df-form i.g{background:#22c55e;color:#fff}.df-form i.e{background:#eab308;color:#fff}.df-form i.p{background:#ef4444;color:#fff}',
    '.df-lg-pill{display:inline-flex;align-items:center;gap:7px;background:rgba(0,0,0,.28);border:1px solid rgba(255,255,255,.16);color:#fff;padding:5px 12px;border-radius:99px;font-size:.78rem;font-weight:700;width:fit-content}',
    '.df-lg-pill img{width:16px;height:16px;object-fit:contain;background:#fff;border-radius:4px;padding:1px}',
    '.df-tabs{display:grid;grid-template-columns:repeat(5,1fr);background:#0a0a0b}',
    '.df-tabs button{font:inherit;font-size:.86rem;font-weight:700;color:#9ca3af;background:transparent;border:0;border-bottom:3px solid transparent;padding:14px 8px;cursor:pointer;transition:.15s;text-align:center}',
    '.df-tabs button:hover{color:#fff}',
    '.df-tabs button.on{color:#fff;border-bottom-color:#fff}',

    '.df-scope-lbl{font-size:.9rem;font-weight:700;color:var(--tx);margin:0 0 10px}',
    '.df-scope{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:18px}',
    '.df-scope button{font:inherit;text-align:left;cursor:pointer;border-radius:13px;padding:14px 16px;background:var(--card);border:1px solid var(--line);color:var(--tx);transition:.15s}',
    '.df-scope button strong{display:flex;align-items:center;gap:8px;font-size:.92rem;margin-bottom:4px}',
    '.df-scope button strong img{width:18px;height:18px;object-fit:contain;background:#fff;border-radius:4px;padding:1px}',
    '.df-scope button small{display:block;font-family:ui-monospace,Consolas,monospace;font-size:.73rem;color:var(--mut)}',
    '.df-scope button.on{background:#0a0a0b;border-color:#0a0a0b;color:#fff}',
    '.df-scope button.on small{color:#a1a1aa}',
    'html:not(.light) .df-scope button.on{border-color:var(--em)}',

    '.df-kpi4{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px}',
    '.df-kpi4 div{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:20px 14px;text-align:center}',
    '.df-kpi4 b{display:block;font-size:2rem;line-height:1.1;color:var(--tx);font-weight:800;margin-bottom:6px}',
    '.df-kpi4 small{display:block;font-family:ui-monospace,Consolas,monospace;font-size:.72rem;letter-spacing:.1em;color:var(--mut);text-transform:uppercase}',

    '.df-l5{background:#0a0a0b;color:#fff;border-radius:14px;padding:18px 20px;margin-bottom:18px;border:1px solid #222629}',
    '.df-l5-ey{font-family:ui-monospace,Consolas,monospace;font-size:.7rem;letter-spacing:.14em;color:#9ca3af;text-transform:uppercase;margin-bottom:12px}',
    '.df-l5-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px;text-align:center}',
    '.df-l5-grid b{display:block;font-size:1.7rem;color:#fff;font-weight:800;line-height:1.1}',
    '.df-l5-grid small{display:block;font-size:.76rem;color:#9ca3af;margin-top:4px}',

    /* Tablas DashFut (Resumen 10 filas y Estadísticas 5 bloques) */
    '.df-ctx{background:#0a0a0b;color:#fff;border-radius:14px;padding:14px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;border:1px solid #222629}',
    '.df-ctx-l{display:flex;align-items:center;gap:12px}',
    '.df-ctx-l img{width:28px;height:28px;object-fit:contain;background:#fff;border-radius:7px;padding:2px}',
    '.df-ctx small{display:block;font-family:ui-monospace,Consolas,monospace;font-size:.66rem;letter-spacing:.12em;color:#9ca3af;text-transform:uppercase}',
    '.df-ctx strong{font-size:1rem;color:#fff}',
    '.df-ctx-r{text-align:right}.df-ctx-r b{font-family:ui-monospace,Consolas,monospace;font-size:.9rem;color:#fff}',
    '.df-hint{font-family:ui-monospace,Consolas,monospace;font-size:.7rem;letter-spacing:.12em;color:var(--mut);text-transform:uppercase;margin:0 0 12px}',

    '.df-tbl-card{background:var(--card);border:1px solid var(--line);border-radius:14px;overflow:hidden;margin-bottom:16px}',
    '.df-tbl{width:100%;border-collapse:collapse;min-width:0!important}',
    '.df-tbl thead th{background:#0a0a0b;color:#fff;font-family:ui-monospace,Consolas,monospace;font-size:.72rem;font-weight:700;letter-spacing:.12em;text-transform:uppercase;padding:13px 16px;border:0;text-align:center}',
    '.df-tbl thead th:first-child{text-align:left}',
    '.df-tbl tbody tr{border-bottom:1px dashed var(--line)}',
    '.df-tbl tbody tr:last-child{border-bottom:0}',
    '.df-tbl tbody tr.df-clickable{cursor:pointer}',
    '.df-tbl tbody tr.df-clickable:hover{background:var(--bg2)}',
    '.df-tbl tbody td{padding:13px 16px;font-size:.9rem;border:0;text-align:center;font-family:ui-monospace,Consolas,monospace}',
    '.df-tbl tbody td:first-child{text-align:left;font-family:inherit;font-weight:600;color:var(--tx)}',
    '.df-tbl tbody td.df-gral{background:rgba(128,128,128,.07);font-weight:800;color:var(--tx)}',
    '.df-tbl tbody td.df-sub{color:var(--mut)}',
    '.df-tip-row td{padding:8px 16px 12px!important;background:var(--bg2);font-family:inherit!important;font-size:.8rem!important;color:var(--mut)!important;text-align:left!important;font-weight:400!important}',

    /* Resultados dark cards estilo DashFut */
    '.df-sec-lbl{font-family:ui-monospace,Consolas,monospace;font-size:.74rem;letter-spacing:.14em;color:var(--mut);text-transform:uppercase;margin:0 0 12px}',
    '.df-res-list{display:grid;gap:10px;margin-bottom:20px}',
    '.df-res-card{background:#0a0a0b;color:#fff;border:1px solid #22272a;border-radius:14px;padding:14px 18px;cursor:pointer;transition:.15s}',
    '.df-res-card:hover{border-color:var(--em);transform:translateY(-1px)}',
    '.df-res-top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;font-size:.76rem;color:#9ca3af}',
    '.df-res-top-l{display:flex;align-items:center;gap:7px}',
    '.df-res-top-l img{width:16px;height:16px;object-fit:contain;background:#fff;border-radius:4px;padding:1px}',
    '.df-res-badge{width:24px;height:24px;line-height:24px;border-radius:6px;text-align:center;font-size:.74rem;font-weight:800;color:#fff}',
    '.df-res-badge.g{background:#22c55e}.df-res-badge.e{background:#eab308}.df-res-badge.p{background:#ef4444}',
    '.df-res-mid{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px}',
    '.df-res-tm{display:flex;align-items:center;gap:8px;font-weight:700;font-size:.9rem;min-width:0}',
    '.df-res-tm.h{justify-content:flex-end;text-align:right}',
    '.df-res-tm.a{justify-content:flex-start;text-align:left}',
    '.df-res-tm span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.df-res-tm img{width:22px;height:22px;object-fit:contain;flex-shrink:0}',
    '.df-res-sc{font-size:1.3rem;font-weight:800;letter-spacing:.5px;color:#fff;min-width:56px;text-align:center}',

    /* Tabla destacada en azul estilo DashFut */
    '.df-tbl-hd{text-align:center;padding:16px 0 14px}',
    '.df-tbl-hd img{width:42px;height:42px;object-fit:contain;background:#fff;border-radius:10px;padding:4px;margin-bottom:8px}',
    '.df-tbl-hd h3{margin:0 0 4px;font-size:1.15rem}',
    '.df-tbl-hd small{font-family:ui-monospace,Consolas,monospace;font-size:.72rem;letter-spacing:.12em;color:var(--mut)}',
    '.df-row-hi{background:rgba(37,99,235,.14)!important}',
    '.df-row-hi td{color:#60a5fa!important;font-weight:800}',
    'html.light .df-row-hi{background:#eff6ff!important}',
    'html.light .df-row-hi td{color:#1d4ed8!important}',

    /* Fixture cards estilo DashFut */
    '.df-fix-list{display:grid;gap:10px;margin-bottom:20px}',
    '.df-fix-card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 18px;cursor:pointer;transition:.15s}',
    '.df-fix-card:hover{border-color:var(--em)}',
    '.df-fix-top{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:12px;font-size:.78rem}',
    '.df-fix-top-l{display:flex;align-items:center;gap:7px;font-weight:700;color:var(--tx)}',
    '.df-fix-top-l img{width:17px;height:17px;object-fit:contain;background:#fff;border-radius:4px;padding:1px}',
    '.df-fix-top-l small{font-family:ui-monospace,Consolas,monospace;font-weight:400;color:var(--mut)}',
    '.df-fix-time{font-family:ui-monospace,Consolas,monospace;font-size:.76rem;color:var(--mut)}',
    '.df-fix-mid{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:12px}',
    '.df-fix-mid b{color:var(--mut);font-size:.85rem;font-weight:700}',

    /* Resumen PickMax editorial */
    '.df-ed{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:22px;margin-top:22px}',
    '.df-ed-ey{font-family:ui-monospace,Consolas,monospace;font-size:.7rem;letter-spacing:.14em;color:var(--mut);text-transform:uppercase;margin-bottom:6px}',
    '.df-ed h3{margin:0 0 14px;font-size:1.2rem;line-height:1.25}',
    '.df-callout{background:var(--bg2);border:1px solid var(--line);border-radius:12px;padding:12px 15px;margin-bottom:16px}',
    '.df-callout small{display:block;font-family:ui-monospace,Consolas,monospace;font-size:.66rem;letter-spacing:.12em;color:var(--em);font-weight:800;margin-bottom:4px}',
    '.df-callout strong{font-size:.9rem;color:var(--tx)}',
    '.df-ed h4{margin:16px 0 8px;font-size:.92rem;color:var(--tx)}',
    '.df-ed p{margin:0 0 10px;font-size:.86rem;color:var(--mut);line-height:1.55}',
    '.df-ed-list{display:grid;gap:7px;margin-top:8px}',
    '.df-ed-item{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:7px 10px;border-radius:9px;background:var(--bg2);font-size:.82rem;cursor:pointer}',
    '.df-ed-item:hover{border-color:var(--em);background:rgba(16,217,140,.08)}',
    '@media(max-width:640px){.df-hero{flex-direction:column;text-align:center;padding:24px 16px;gap:14px}.df-hero-info{align-items:center}.df-tabs button{font-size:.76rem;padding:12px 4px}.df-scope{grid-template-columns:1fr}.df-tbl tbody td,.df-tbl thead th{padding:11px 8px;font-size:.8rem}}'
  ].join('\n');

  document.head.insertAdjacentHTML('beforeend', '<style>' + CSS + '</style>');

  var sec = document.createElement('section');
  sec.id = 'equipos';
  sec.innerHTML = '<div class="wrap" id="eqRoot"></div>';

  var anchor = document.getElementById('ligas') || document.querySelector('footer');
  if (anchor) anchor.before(sec);

  function collectAllCompetitions(teamName, primaryLg) {
    var comps = [];
    if (!P || !P.L) return comps;
    Object.keys(LEAGUES).forEach(function (c) {
      var L = P.L[c];
      if (!L || !L.ms) return;
      var has = L.ms.some(function (m) { return m.H.n === teamName || m.A.n === teamName; });
      if (has) comps.push(c);
    });
    if (comps.indexOf(primaryLg) === -1 && P.L[primaryLg]) comps.unshift(primaryLg);
    return comps;
  }

  function getTeamMatches(teamName, compCodes, finishedOnly) {
    var list = [];
    compCodes.forEach(function (c) {
      var L = P && P.L ? P.L[c] : null;
      if (!L || !L.ms) return;
      L.ms.forEach(function (m) {
        if (m.H.n !== teamName && m.A.n !== teamName) return;
        var isFin = m.s === 'FINISHED' && m.h != null && m.a != null;
        if (finishedOnly && !isFin) return;
        if (!finishedOnly && isFin) return;
        list.push(Object.assign({ lg: c }, m));
      });
    });
    list.sort(function (a, b) {
      return finishedOnly ? (new Date(b.d) - new Date(a.d)) : (new Date(a.d) - new Date(b.d));
    });
    return list;
  }

  function computeSplits(finList, teamName) {
    function agg(list) {
      var n = list.length, w = 0, d = 0, l = 0, gf = 0, ga = 0, bt = 0, cs = 0;
      list.forEach(function (m) {
        var isH = m.H.n === teamName, f = isH ? m.h : m.a, c = isH ? m.a : m.h;
        gf += f; ga += c;
        if (f > c) w++; else if (f === c) d++; else l++;
        if (f > 0 && c > 0) bt++;
        if (c === 0) cs++;
      });
      var pc = function (x) { return n ? Math.round(100 * x / n) + '%' : '—'; };
      var avg = function (x) { return n ? Number((x / n).toFixed(1)) : '—'; };
      return {
        n: n, w: w, d: d, l: l,
        wPct: pc(w), dobPct: pc(w + d),
        gfp: avg(gf), gap: avg(ga), totp: avg(gf + ga),
        bt: pc(bt), cs: pc(cs)
      };
    }
    return {
      g: agg(finList),
      l: agg(finList.filter(function (m) { return m.H.n === teamName; })),
      v: agg(finList.filter(function (m) { return m.A.n === teamName; }))
    };
  }

  function detectHighlightStreak(finList, teamName) {
    if (!finList.length) return null;
    var tests = [
      { lbl: 'en los que marcan ambos equipos (BTTS)', ok: function (f, c) { return f > 0 && c > 0; } },
      { lbl: 'con más de 2.5 goles totales', ok: function (f, c) { return f + c > 2; } },
      { lbl: 'ganando', ok: function (f, c) { return f > c; } },
      { lbl: 'sin perder', ok: function (f, c) { return f >= c; } },
      { lbl: 'anotando al menos un gol', ok: function (f) { return f > 0; } },
      { lbl: 'manteniendo su portería a cero', ok: function (f, c) { return c === 0; } }
    ];
    var best = null;
    tests.forEach(function (t) {
      var k = 0;
      for (var i = 0; i < finList.length; i++) {
        var m = finList[i], isH = m.H.n === teamName, f = isH ? m.h : m.a, c = isH ? m.a : m.h;
        if (t.ok(f, c)) k++; else break;
      }
      if (k >= 2 && (!best || k > best.k)) best = { k: k, lbl: t.lbl };
    });
    return best ? (teamName + ' lleva ' + best.k + ' partidos seguidos ' + best.lbl + '.') : null;
  }

  function findExtraTeam(lgCode, teamName) {
    var map = J && J.ligas && J.ligas[lgCode] && J.ligas[lgCode].equipos;
    if (!map) return null;
    if (map[teamName]) return map[teamName];
    var lo = teamName.toLowerCase();
    var hit = Object.keys(map).filter(function (k) { return k.toLowerCase() === lo || k.toLowerCase().indexOf(lo) !== -1 || lo.indexOf(k.toLowerCase()) !== -1; })[0];
    return hit ? map[hit] : null;
  }

  function fmtVal(v, suf) {
    if (v == null || v === '') return '—';
    return String(v) + (suf || '');
  }

  function makeDashTable(title, rows, clickable) {
    var valid = rows.filter(function (r) { return r && (r[1] != null || r[2] != null || r[3] != null); });
    if (!valid.length) return '';
    return '<div class="df-tbl-card"><table class="df-tbl"><thead><tr><th>' + esc(title) + '</th><th>GRAL</th><th>LOCAL</th><th>VISITA</th></tr></thead><tbody>' +
      valid.map(function (r) {
        var lbl = r[0], tip = clickable ? METRIC_HELP[lbl] : null;
        var isOpen = tip && st.openTip === (title + '|' + lbl);
        var cls = tip ? ' class="df-clickable" data-dftip="' + esc(title + '|' + lbl) + '"' : '';
        return '<tr' + cls + '><td>' + esc(lbl) + '</td><td class="df-gral">' + esc(r[1] == null ? '—' : r[1]) + '</td><td class="df-sub">' + esc(r[2] == null ? '—' : r[2]) + '</td><td class="df-sub">' + esc(r[3] == null ? '—' : r[3]) + '</td></tr>' +
          (isOpen ? '<tr class="df-tip-row"><td colspan="4">ℹ️ ' + esc(tip) + '</td></tr>' : '');
      }).join('') +
    '</tbody></table></div>';
  }

  function renderDirectory() {
    var root = $('eqRoot');
    if (!P || !P.L) {
      root.innerHTML = '<h2>Equipos</h2><div class="pm-skel" style="height:120px"></div>';
      return;
    }

    var chips = '<button type="button" class="cl' + (st.lg === 'all' ? ' on' : '') + '" data-eqlg="all">🌎 Todas (8)</button>' +
      Object.keys(LEAGUES).map(function (c) {
        var lg = LEAGUES[c];
        return '<button type="button" class="cl' + (st.lg === c ? ' on' : '') + '" data-eqlg="' + c + '"><img src="' + esc(lg.logo) + '" alt="" onerror="this.remove()">' + esc(lg.n) + '</button>';
      }).join('');

    var q = st.q.trim().toLowerCase();
    var list = [];
    Object.keys(LEAGUES).forEach(function (c) {
      if (st.lg !== 'all' && st.lg !== c) return;
      var L = P.L[c];
      if (!L || !L.table) return;
      L.table.forEach(function (row) {
        if (q && (row.t.n + ' ' + LEAGUES[c].n).toLowerCase().indexOf(q) === -1) return;
        list.push({ lg: c, lgName: LEAGUES[c].n, row: row });
      });
    });

    if (st.sort === 'name') list.sort(function (a, b) { return a.row.t.n.localeCompare(b.row.t.n, 'es'); });
    else if (st.sort === 'pts') list.sort(function (a, b) { return b.row.pts - a.row.pts || b.row.dg - a.row.dg; });
    else if (st.sort === 'gf') list.sort(function (a, b) { return (b.row.pj ? b.row.gf / b.row.pj : 0) - (a.row.pj ? a.row.gf / a.row.pj : 0); });
    else list.sort(function (a, b) { return a.row.p - b.row.p; });

    root.innerHTML =
      '<h2>Equipos</h2>' +
      '<p class="sub">Selecciona un club para abrir su ficha completa estilo DashFut: resumen local/visita, línea segura (80%), historial, tabla y próximos partidos.</p>' +
      '<div class="chipsL">' + chips + '</div>' +
      '<div class="eq-bar">' +
        '<input id="eqQ" type="search" value="' + esc(st.q) + '" placeholder="🔍 Buscar equipo..." aria-label="Buscar equipo">' +
        '<select id="eqSort" aria-label="Ordenar equipos">' +
          '<option value="pos"' + (st.sort === 'pos' ? ' selected' : '') + '>Orden: Posición en tabla</option>' +
          '<option value="pts"' + (st.sort === 'pts' ? ' selected' : '') + '>Orden: Más puntos</option>' +
          '<option value="gf"' + (st.sort === 'gf' ? ' selected' : '') + '>Orden: Más goles/partido</option>' +
          '<option value="name"' + (st.sort === 'name' ? ' selected' : '') + '>Orden: Nombre A-Z</option>' +
        '</select>' +
      '</div>' +
      '<div class="eq-grid">' +
        (list.map(function (it) {
          var x = it.row;
          var form = (x.f ? x.f.split(',') : []).slice(-5).map(function (z) { return '<span class="fm ' + z.toLowerCase() + '">' + z + '</span>'; }).join('');
          return '<button type="button" class="eq-card" data-open-team="' + esc(x.t.n) + '" data-open-lg="' + esc(it.lg) + '">' +
            (x.t.c ? '<img src="' + esc(x.t.c) + '" alt="" loading="lazy" onerror="this.remove()">' : '') +
            '<strong>' + esc(x.t.n) + '</strong>' +
            '<small>' + esc(it.lgName) + '</small>' +
            '<div class="eq-meta"><span>#' + x.p + '</span><span>·</span><b>' + x.pts + ' pts</b><span>·</span><span>' + x.pj + ' PJ</span></div>' +
            (form ? '<div>' + form + '</div>' : '') +
          '</button>';
        }).join('') || '<p class="sub">No se encontraron equipos con esa búsqueda.</p>') +
      '</div>';
  }

  function renderDetail() {
    var root = $('eqRoot');
    var sel = st.selected;
    var L = P && P.L ? P.L[sel.lg] : null;
    if (!L) { st.selected = null; renderDirectory(); return; }
    var row = (L.table || []).filter(function (x) { return x.t.n === sel.team; })[0];
    if (!row) { st.selected = null; renderDirectory(); return; }
    var lgInfo = LEAGUES[sel.lg] || { n: sel.lg, logo: '' };
    var allComps = collectAllCompetitions(sel.team, sel.lg);
    var finAll = getTeamMatches(sel.team, allComps, true).slice(0, 40);
    var finLg = getTeamMatches(sel.team, [sel.lg], true);
    var upcomingAll = getTeamMatches(sel.team, allComps, false).slice(0, 10);
    var extra = findExtraTeam(sel.lg, sel.team);
    var s = (L.stats && L.stats[sel.team]) || {};

    /* Forma 5 partidos (oldest -> newest como DashFut) */
    var form5 = finAll.slice(0, 5).reverse().map(function (m) {
      var isH = m.H.n === sel.team, f = isH ? m.h : m.a, c = isH ? m.a : m.h;
      return f > c ? { c: 'g', l: 'G' } : (f === c ? { c: 'e', l: 'E' } : { c: 'p', l: 'P' });
    });

    var heroHtml =
      '<div style="margin-bottom:12px"><button type="button" class="pm-m-back" id="eqBack">← Volver a equipos</button></div>' +
      '<div class="df-hero-wrap">' +
        '<div class="df-hero" style="background:' + clubGradient(sel.team, sel.lg) + '">' +
          (row.t.c ? '<img class="df-hero-crest" src="' + esc(row.t.c) + '" alt="" onerror="this.remove()">' : '') +
          '<div class="df-hero-info">' +
            '<h2>' + esc(row.t.n) + '</h2>' +
            '<div class="df-form">' + form5.map(function (x) { return '<i class="' + x.c + '">' + x.l + '</i>'; }).join('') + '</div>' +
            '<span class="df-lg-pill">' + (lgInfo.logo ? '<img src="' + esc(lgInfo.logo) + '" alt="" onerror="this.remove()">' : '') + esc(lgInfo.n) + '</span>' +
          '</div>' +
        '</div>' +
        '<div class="df-tabs">' +
          TABS.map(function (t) { return '<button type="button" data-eqtab="' + esc(t) + '"' + (st.tab === t ? ' class="on"' : '') + '>' + esc(t) + '</button>'; }).join('') +
        '</div>' +
      '</div>';

    var body = '';

    if (st.tab === 'Resumen') {
      var useList = (st.scope === 'lg' || allComps.length <= 1) ? finLg : finAll;
      var sp = computeSplits(useList, sel.team);
      var l5 = computeSplits(useList.slice(0, 5), sel.team).g;

      var scopeHtml = allComps.length > 1
        ? '<p class="df-scope-lbl">¿Qué partidos quieres analizar?</p>' +
          '<div class="df-scope">' +
            '<button type="button" data-eqsc="all"' + (st.scope === 'all' ? ' class="on"' : '') + '><strong>🌐 Todas las competencias</strong><small>' + finAll.length + ' partidos · ' + allComps.length + ' torneos</small></button>' +
            '<button type="button" data-eqsc="lg"' + (st.scope === 'lg' ? ' class="on"' : '') + '><strong>' + (lgInfo.logo ? '<img src="' + esc(lgInfo.logo) + '" alt="" onerror="this.remove()">' : '') + esc(lgInfo.n) + '</strong><small>' + finLg.length + ' partidos · solo esta temporada</small></button>' +
          '</div>'
        : '';

      var rows10 = [
        ['Partidos jugados', sp.g.n, sp.l.n, sp.v.n],
        ['% Victorias', sp.g.wPct, sp.l.wPct, sp.v.wPct],
        ['Doble oportunidad', sp.g.dobPct, sp.l.dobPct, sp.v.dobPct],
        ['Goles a favor xP', sp.g.gfp, sp.l.gfp, sp.v.gfp],
        ['Goles recibidos xP', sp.g.gap, sp.l.gap, sp.v.gap],
        ['Total goles xP', sp.g.totp, sp.l.totp, sp.v.totp],
        ['BTTS %', sp.g.bt, sp.l.bt, sp.v.bt],
        ['Portería a cero %', sp.g.cs, sp.l.cs, sp.v.cs]
      ];
      if (extra && extra.g1t && extra.g1t[0] != null) rows10.push(['Goles 1T xP', extra.g1t[0], extra.g1t[1], extra.g1t[2]]);
      if (extra && extra.g2t && extra.g2t[0] != null) rows10.push(['Goles 2T xP', extra.g2t[0], extra.g2t[1], extra.g2t[2]]);

      body = scopeHtml +
        '<div class="df-kpi4">' +
          '<div><b>' + sp.g.n + '</b><small>PARTIDOS</small></div>' +
          '<div><b>' + sp.g.wPct + '</b><small>VICTORIAS</small></div>' +
          '<div><b>' + sp.g.gfp + '</b><small>GOLES X PARTIDO</small></div>' +
          '<div><b>' + sp.g.bt + '</b><small>BTTS</small></div>' +
        '</div>' +
        '<div class="df-l5">' +
          '<div class="df-l5-ey">ÚLTIMOS 5 PARTIDOS</div>' +
          '<div class="df-l5-grid">' +
            '<div><b>' + l5.wPct + '</b><small>Victorias</small></div>' +
            '<div><b>' + l5.gfp + '</b><small>Goles xP</small></div>' +
            '<div><b>' + l5.gap + '</b><small>Recibidos xP</small></div>' +
          '</div>' +
        '</div>' +
        makeDashTable('MÉTRICA', rows10, false);

    } else if (st.tab === 'Estadísticas') {
      var pjCnt = (extra && extra.pj && extra.pj[0]) || s.pj || row.pj;
      var ctxBanner =
        '<div class="df-ctx">' +
          '<div class="df-ctx-l">' + (lgInfo.logo ? '<img src="' + esc(lgInfo.logo) + '" alt="" onerror="this.remove()">' : '') + '<div><small>ANALIZANDO</small><strong>' + esc(lgInfo.n) + '</strong></div></div>' +
          '<div class="df-ctx-r"><small>TEMPORADA ACTUAL</small><b>' + pjCnt + ' partidos</b></div>' +
        '</div>' +
        '<p class="df-hint">TOCA UNA MÉTRICA PARA VER SU EXPLICACIÓN</p>';

      var cardsHtml = '';
      if (extra) {
        var r3 = function (arr, suf) { return arr ? [fmtVal(arr[0], suf), fmtVal(arr[1], suf), fmtVal(arr[2], suf)] : [null, null, null]; };
        var rRow = function (lbl, arr, suf) {
          if (!arr || (arr[0] == null && arr[1] == null && arr[2] == null)) return null;
          var a = r3(arr, suf);
          return [lbl, a[0], a[1], a[2]];
        };
        if (extra.rem) {
          cardsHtml += makeDashTable('REMATES A FAVOR', [
            rRow('Totales xP', extra.rem.tot),
            rRow('Al arco xP', extra.rem.st),
            rRow('Precisión %', extra.rem.acc, '%'),
            rRow('Línea segura (80%)', extra.rem.l80),
            rRow('% partidos +10 remates', extra.rem.p10, '%'),
            rRow('% partidos +15 remates', extra.rem.p15, '%')
          ], true);
        }
        if (extra.cor) {
          cardsHtml += makeDashTable('CÓRNERS', [
            rRow('A favor xP', extra.cor.fav),
            rRow('En contra xP', extra.cor.con),
            rRow('Total xP', extra.cor.tot),
            rRow('Línea segura total (80%)', extra.cor.l80),
            rRow('% partidos +8 totales', extra.cor.p8, '%'),
            rRow('% partidos +10 totales', extra.cor.p10, '%')
          ], true);
        }
        if (extra.ama) {
          cardsHtml += makeDashTable('TARJETAS AMARILLAS', [
            rRow('Propias xP', extra.ama.xp),
            rRow('Línea segura (80%)', extra.ama.l80),
            rRow('% partidos +2 propias', extra.ama.p2, '%'),
            rRow('% partidos +3 propias', extra.ama.p3, '%')
          ], true);
        }
        if (extra.roj) {
          cardsHtml += makeDashTable('TARJETAS ROJAS', [
            rRow('Propias xP', extra.roj.xp),
            rRow('Rivales xP', extra.roj.riv),
            rRow('% partidos con roja', extra.roj.p1, '%')
          ], true);
        }
        if (extra.fal) {
          cardsHtml += makeDashTable('FALTAS COMETIDAS', [
            rRow('Faltas xP', extra.fal.xp),
            rRow('Línea segura (80%)', extra.fal.l80),
            rRow('% partidos +10 faltas', extra.fal.p10, '%'),
            rRow('% partidos +14 faltas', extra.fal.p14, '%')
          ], true);
        }
      } else {
        /* Fallback limpio desde datos_ligas.json (omite cualquier fila sin dato) */
        var f1 = function (v) { return v != null ? Number(v).toFixed(1) : null; };
        var acc = function (stV, sV) { return stV != null && sV ? Math.round(stV / sV * 100) + '%' : null; };
        cardsHtml += makeDashTable('REMATES A FAVOR', [
          s.s != null ? ['Totales xP', f1(s.s), f1(s.sL), f1(s.sV)] : null,
          s.st != null ? ['Al arco xP', f1(s.st), f1(s.stL), f1(s.stV)] : null,
          (s.st != null && s.s) ? ['Precisión %', acc(s.st, s.s), acc(s.stL, s.sL), acc(s.stV, s.sV)] : null
        ], true);
        cardsHtml += makeDashTable('CÓRNERS', [
          s.c != null ? ['A favor xP', f1(s.c), f1(s.cL), f1(s.cV)] : null,
          s.ca != null ? ['En contra xP', f1(s.ca), f1(s.caL), f1(s.caV)] : null,
          (s.c != null && s.ca != null) ? ['Total xP', f1(s.c + s.ca), s.cL != null && s.caL != null ? f1(s.cL + s.caL) : null, s.cV != null && s.caV != null ? f1(s.cV + s.caV) : null] : null
        ], true);
        cardsHtml += makeDashTable('TARJETAS AMARILLAS', [
          s.t != null ? ['Propias xP', f1(s.t), f1(s.tL), f1(s.tV)] : null
        ], true);
        cardsHtml += makeDashTable('FALTAS COMETIDAS', [
          s.fa != null ? ['Faltas xP', f1(s.fa), f1(s.faL), f1(s.faV)] : null
        ], true);
      }

      body = ctxBanner + cardsHtml;

    } else if (st.tab === 'Resultados') {
      body = '<p class="df-sec-lbl">ÚLTIMOS ' + finAll.length + ' PARTIDOS</p><div class="df-res-list">' +
        (finAll.map(function (m) {
          var isH = m.H.n === sel.team, f = isH ? m.h : m.a, c = isH ? m.a : m.h;
          var cls = f > c ? 'g' : (f === c ? 'e' : 'p'), lbl = f > c ? 'G' : (f === c ? 'E' : 'P');
          var clg = LEAGUES[m.lg] || { n: m.lg, logo: '' };
          return '<article class="df-res-card" data-m-lg="' + esc(m.lg) + '" data-m-h="' + esc(m.H.n) + '" data-m-a="' + esc(m.A.n) + '" data-m-d="' + esc(m.d) + '">' +
            '<div class="df-res-top"><span class="df-res-top-l">' + (clg.logo ? '<img src="' + esc(clg.logo) + '" alt="" onerror="this.remove()">' : '') + esc(clg.n) + ' · ' + esc(fmtShortDate(m.d)) + '</span><span class="df-res-badge ' + cls + '">' + lbl + '</span></div>' +
            '<div class="df-res-mid">' +
              '<div class="df-res-tm h"><span>' + esc(m.H.n) + '</span>' + (m.H.c ? '<img src="' + esc(m.H.c) + '" alt="" onerror="this.remove()">' : '') + '</div>' +
              '<div class="df-res-sc">' + m.h + '–' + m.a + '</div>' +
              '<div class="df-res-tm a">' + (m.A.c ? '<img src="' + esc(m.A.c) + '" alt="" onerror="this.remove()">' : '') + '<span>' + esc(m.A.n) + '</span></div>' +
            '</div>' +
          '</article>';
        }).join('') || '<div class="box"><p class="sub" style="margin:0">Sin partidos finalizados.</p></div>') +
      '</div>';

    } else if (st.tab === 'Tabla') {
      body = '<div class="box">' +
        '<div class="df-tbl-hd">' + (lgInfo.logo ? '<img src="' + esc(lgInfo.logo) + '" alt="" onerror="this.remove()">' : '') + '<h3>' + esc(lgInfo.n) + '</h3><small>TEMPORADA ' + esc(L.y || '2026') + '</small></div>' +
        '<div class="scroll"><table><tr><th>#</th><th>EQUIPO</th><th>PJ</th><th>G</th><th>E</th><th>P</th><th>GD</th><th>PTS</th></tr>' +
          L.table.map(function (x) {
            var hi = x.t.n === sel.team ? ' class="df-row-hi"' : '';
            var dgCol = x.dg > 0 ? 'color:var(--em);font-weight:700' : (x.dg < 0 ? 'color:#ef4444' : '');
            return '<tr' + hi + ' style="cursor:pointer" data-open-team="' + esc(x.t.n) + '" data-open-lg="' + esc(sel.lg) + '"><td>' + x.p + '</td><td>' + (x.t.c ? '<img class="cr" src="' + esc(x.t.c) + '" alt="" onerror="this.remove()">' : '') + esc(x.t.n) + '</td><td>' + x.pj + '</td><td>' + x.w + '</td><td>' + x.d + '</td><td>' + x.l + '</td><td style="' + dgCol + '">' + (x.dg > 0 ? '+' : '') + x.dg + '</td><td style="font-weight:800">' + x.pts + '</td></tr>';
          }).join('') +
        '</table></div></div>';

    } else if (st.tab === 'Fixture') {
      body = '<p class="df-sec-lbl">PRÓXIMOS ' + upcomingAll.length + ' PARTIDOS</p><div class="df-fix-list">' +
        (upcomingAll.map(function (m) {
          var clg = LEAGUES[m.lg] || { n: m.lg, logo: '' };
          return '<article class="df-fix-card" data-m-lg="' + esc(m.lg) + '" data-m-h="' + esc(m.H.n) + '" data-m-a="' + esc(m.A.n) + '" data-m-d="' + esc(m.d) + '">' +
            '<div class="df-fix-top"><span class="df-fix-top-l">' + (clg.logo ? '<img src="' + esc(clg.logo) + '" alt="" onerror="this.remove()">' : '') + esc(clg.n) + ' <small>' + esc(fmtFixDate(m.d)) + '</small></span><span class="df-fix-time">' + esc(fmtFixTime(m.d)) + '</span></div>' +
            '<div class="df-fix-mid">' +
              '<div class="df-res-tm h" style="font-weight:' + (m.H.n === sel.team ? '800' : '500') + '"><span>' + esc(m.H.n) + '</span>' + (m.H.c ? '<img src="' + esc(m.H.c) + '" alt="" onerror="this.remove()">' : '') + '</div>' +
              '<b>vs</b>' +
              '<div class="df-res-tm a" style="font-weight:' + (m.A.n === sel.team ? '800' : '500') + '">' + (m.A.c ? '<img src="' + esc(m.A.c) + '" alt="" onerror="this.remove()">' : '') + '<span>' + esc(m.A.n) + '</span></div>' +
            '</div>' +
          '</article>';
        }).join('') || '<div class="box"><p class="sub" style="margin:0">No quedan partidos programados.</p></div>') +
      '</div>';
    }

    /* Bloque editorial RESUMEN PICKMAX (igual a RESUMEN DASHFUT debajo de las pestañas) */
    var hiStreak = detectHighlightStreak(finAll, sel.team);
    var idxPos = L.table.findIndex(function (x) { return x.t.n === sel.team; });
    var start = Math.max(0, Math.min(idxPos - 2, L.table.length - 5));
    var miniTbl = L.table.slice(start, start + 5);
    var nextM = upcomingAll[0];
    var edHtml =
      '<div class="df-ed">' +
        '<div class="df-ed-ey">RESUMEN PICKMAX</div>' +
        '<h3>' + esc(sel.team) + ': posición, estadísticas y últimos resultados</h3>' +
        (hiStreak ? '<div class="df-callout"><small>DATO DESTACADO</small><strong>' + esc(hiStreak) + '</strong></div>' : '') +
        '<h4>Posición de ' + esc(sel.team) + ' en la tabla de ' + esc(lgInfo.n) + '</h4>' +
        '<div class="scroll" style="margin-bottom:14px"><table><tr><th>#</th><th>EQUIPO</th><th>PJ</th><th>PTS</th></tr>' +
          miniTbl.map(function (x) {
            return '<tr' + (x.t.n === sel.team ? ' class="df-row-hi"' : '') + ' style="cursor:pointer" data-open-team="' + esc(x.t.n) + '" data-open-lg="' + esc(sel.lg) + '"><td>' + x.p + '</td><td>' + (x.t.c ? '<img class="cr" src="' + esc(x.t.c) + '" alt="" onerror="this.remove()">' : '') + esc(x.t.n) + '</td><td>' + x.pj + '</td><td style="font-weight:800">' + x.pts + '</td></tr>';
          }).join('') +
        '</table></div>' +
        '<h4>Forma reciente</h4>' +
        '<p>' + esc(sel.team) + ' suma ' + row.pts + ' puntos en ' + row.pj + ' partidos (' + row.w + 'G · ' + row.d + 'E · ' + row.l + 'P, DG ' + (row.dg > 0 ? '+' : '') + row.dg + ').' +
        (nextM ? ' Próximo partido: <b style="color:var(--em);cursor:pointer" data-m-lg="' + esc(nextM.lg) + '" data-m-h="' + esc(nextM.H.n) + '" data-m-a="' + esc(nextM.A.n) + '" data-m-d="' + esc(nextM.d) + '">' + esc(nextM.H.n) + ' vs ' + esc(nextM.A.n) + ' (' + esc((LEAGUES[nextM.lg] || {}).n || nextM.lg) + '), ' + esc(fmtShortDate(nextM.d)) + '</b>.' : '') + '</p>' +
        '<h4>Últimos resultados de ' + esc(sel.team) + '</h4>' +
        '<div class="df-ed-list">' +
          finAll.slice(0, 6).map(function (m) {
            var isH = m.H.n === sel.team, f = isH ? m.h : m.a, c = isH ? m.a : m.h;
            var cls = f > c ? 'g' : (f === c ? 'e' : 'p'), lbl = f > c ? 'G' : (f === c ? 'E' : 'P');
            return '<div class="df-ed-item" data-m-lg="' + esc(m.lg) + '" data-m-h="' + esc(m.H.n) + '" data-m-a="' + esc(m.A.n) + '" data-m-d="' + esc(m.d) + '">' +
              '<span style="display:flex;align-items:center;gap:8px"><span class="df-res-badge ' + cls + '" style="width:20px;height:20px;line-height:20px;font-size:.66rem">' + lbl + '</span><b>' + esc(m.H.n) + ' ' + m.h + ' - ' + m.a + ' ' + esc(m.A.n) + '</b></span>' +
              '<small style="color:var(--mut)">' + esc((LEAGUES[m.lg] || {}).n || m.lg) + ' · ' + esc(fmtShortDate(m.d)) + '</small>' +
            '</div>';
          }).join('') +
        '</div>' +
      '</div>';

    root.innerHTML = '<div class="df-col">' + heroHtml + body + edHtml + '</div>';
  }

  function render() {
    if (st.selected) renderDetail();
    else renderDirectory();
  }

  sec.addEventListener('click', function (e) {
    if (e.target.closest('#eqBack')) { st.selected = null; st.openTip = null; render(); return; }
    var lg = e.target.closest('[data-eqlg]');
    if (lg) { st.lg = lg.dataset.eqlg; st.selected = null; render(); return; }
    var tb = e.target.closest('[data-eqtab]');
    if (tb) { st.tab = tb.dataset.eqtab; st.openTip = null; render(); return; }
    var sc = e.target.closest('[data-eqsc]');
    if (sc) { st.scope = sc.dataset.eqsc; render(); return; }
    var tip = e.target.closest('[data-dftip]');
    if (tip) { st.openTip = (st.openTip === tip.dataset.dftip) ? null : tip.dataset.dftip; render(); return; }
    var mRow = e.target.closest('[data-m-lg]');
    if (mRow) {
      document.dispatchEvent(new CustomEvent('pm:openmatch', { detail: { lg: mRow.dataset.mLg, h: mRow.dataset.mH, a: mRow.dataset.mA, d: mRow.dataset.mD } }));
      return;
    }
    var tm = e.target.closest('[data-open-team]');
    if (tm) {
      st.selected = { lg: tm.dataset.openLg, team: tm.dataset.openTeam };
      st.tab = 'Resumen';
      st.scope = 'all';
      st.openTip = null;
      render();
      sec.scrollIntoView();
    }
  });

  sec.addEventListener('input', function (e) {
    if (e.target.id === 'eqQ') {
      st.q = e.target.value;
      renderDirectory();
      var inp = $('eqQ');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    }
  });
  sec.addEventListener('change', function (e) {
    if (e.target.id === 'eqSort') { st.sort = e.target.value; renderDirectory(); }
  });

  document.addEventListener('pm:openteam', function (e) {
    if (!e.detail || !e.detail.team) return;
    var lg = e.detail.lg;
    if (!lg && P && P.L) {
      lg = Object.keys(P.L).filter(function (c) {
        return (P.L[c].table || []).some(function (x) { return x.t.n === e.detail.team; });
      })[0];
    }
    if (!lg) return;
    st.lg = lg;
    st.selected = { lg: lg, team: e.detail.team };
    st.tab = 'Resumen';
    st.scope = 'all';
    st.openTip = null;
    if (location.hash !== '#equipos') location.hash = '#equipos';
    else { syncView(); render(); }
  });

  function syncView() {
    var on = location.hash === '#equipos';
    sec.classList.toggle('open', on);
    if (on) {
      document.body.classList.add('view-sec');
      render();
      sec.scrollIntoView();
    }
  }

  document.addEventListener('pmdata', function () { P = window.PMD; render(); });
  document.addEventListener('pmjugadores', function () { J = window.PMJ; if (st.selected) render(); });
  window.addEventListener('hashchange', syncView);
  if (window.PMD) P = window.PMD;
  if (window.PMJ) J = window.PMJ;
  syncView();
})();
