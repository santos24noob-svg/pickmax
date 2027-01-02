/* PickMax · Predicciones Top — Ranking de Máxima Probabilidad + Simulador de Combinada */
(function () {
  var TZ = 'America/Lima';
  var LEAGUES = {
    PL: 'Premier League', PD: 'LaLiga', SA: 'Serie A', FL1: 'Ligue 1', BL1: 'Bundesliga',
    PPL: 'Primeira Liga', BJL: '1A Pro League', AUL: 'A-League', SCO: 'Scottish Premiership',
    CL: 'Champions League', EL: 'Europa League', ECL: 'Conference League'
  };
  var MARKETS = [
    { id: 'all', lbl: 'Todo', ico: '🔥', sub: 'LO MEJOR DE CADA MERCADO · #1 POR CATEGORÍA' },
    { id: 'goles', lbl: 'Top Goles', ico: '⚽', sub: 'RANKING TOP 20 GOLES · MAYOR PROYECCIÓN COMBINADA', unit: 'goles' },
    { id: 'remates', lbl: 'Top Remates', ico: '🎯', sub: 'RANKING TOP 20 REMATES · MÁS REMATES PROYECTADOS ENTRE LOS DOS', unit: 'rem' },
    { id: 'tiros', lbl: 'Top Tiros al Arco', ico: '🥅', sub: 'RANKING TOP 20 TIROS AL ARCO · MÁS DISPAROS A PUERTA PROYECTADOS', unit: 'arco' },
    { id: 'corners', lbl: 'Top Córners', ico: '🚩', sub: 'RANKING TOP 20 CÓRNERS · MÁS CÓRNERS PROYECTADOS ENTRE LOS DOS', unit: 'córn.' },
    { id: 'tarjetas', lbl: 'Top Tarjetas', ico: '🟨', sub: 'RANKING TOP 20 TARJETAS · MÁS TARJETAS Y AMARILLAS PROYECTADAS', unit: 'tarj.' },
    { id: 'ganadores', lbl: 'Top Ganadores', ico: '🏆', sub: 'RANKING TOP 20 GANADORES · MAYOR PROBABILIDAD 1X2 / DOBLE OPORTUNIDAD', unit: '%' },
    { id: 'confiables', lbl: 'Más confiables', ico: '🛡️', sub: 'TOP 20 MÁXIMA CONFIANZA GLOBAL · TODOS LOS MERCADOS', unit: '%' }
  ];
  var ST_MAP = { SCHEDULED: 'Programado', TIMED: 'Programado', IN_PLAY: 'En vivo', PAUSED: 'Descanso', FINISHED: 'Finalizado' };

  var state = {
    filter: 'all',
    scope: 'match',
    day: null,
    signals: [],
    indSignals: [],
    parlay: [],
    copied: false,
    loaded: false
  };
  try {
    var saved = JSON.parse(localStorage.getItem('pm_parlay') || '[]');
    if (Array.isArray(saved)) state.parlay = saved;
  } catch (e) {}

  var css = document.createElement('style');
  css.textContent = [
    '.pm-subnav a.pred-pill{background:linear-gradient(180deg,#ff453a 0%,#d70015 100%)!important;color:#fff!important;border:0!important;box-shadow:0 4px 16px rgba(255,59,48,.3)}',
    '.pm-subnav a.pred-pill.on{box-shadow:0 0 0 2px rgba(255,255,255,.55),0 6px 20px rgba(255,59,48,.45)!important}',
    '.pm-subnav a.pred-pill:hover{filter:brightness(1.08)}',
    '#predicciones{display:none;padding:34px 0 64px}',
    '#predicciones.open{display:block}',
    '.pt-hd h2{font-size:clamp(1.45rem,3vw,2rem);margin:0 0 6px;display:flex;align-items:center;gap:10px;letter-spacing:-.02em;text-transform:uppercase}',
    '.pt-hd p{color:var(--mut);margin:0 0 18px;font-size:.92rem}',
    '.pt-day-bar{display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:14px;font-size:.82rem;color:var(--mut)}',
    '.pt-day-bar select{font:inherit;font-size:.82rem;background:var(--card);color:var(--tx);border:1px solid var(--line);border-radius:10px;padding:6px 12px}',
    '.pt-filters{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:12px}',
    '.pt-scope{display:inline-flex;gap:4px;padding:4px;border-radius:12px;background:var(--card);border:1px solid var(--line);margin-bottom:16px}',
    '.pt-scope button{font:inherit;font-size:.78rem;font-weight:700;cursor:pointer;border:0;border-radius:8px;padding:7px 14px;background:transparent;color:var(--mut);transition:.15s}',
    '.pt-scope button:hover{color:var(--tx)}',
    '.pt-scope button.on{background:var(--em);color:#04150e}',
    '.pt-flt{font:inherit;font-size:.82rem;font-weight:700;cursor:pointer;display:inline-flex;align-items:center;gap:6px;padding:9px 14px;border-radius:11px;border:1px solid var(--line);background:var(--card);color:var(--tx);transition:.15s}',
    '.pt-flt:hover{border-color:var(--em)}',
    '.pt-flt.on{background:#dc2626;border-color:#dc2626;color:#fff;box-shadow:0 4px 16px rgba(220,38,38,.32)}',
    '.pt-layout{display:grid;grid-template-columns:1fr 360px;gap:20px;align-items:start}',
    '.pt-sub-hd{font-family:ui-monospace,Consolas,monospace;font-size:.76rem;font-weight:700;letter-spacing:.08em;color:var(--tx);text-transform:uppercase;margin:0 0 12px;opacity:.9}',
    '.pt-list{display:grid;gap:14px}',
    '.pt-card{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px 16px;transition:border-color .15s}',
    '.pt-card:hover{border-color:rgba(16,217,140,.5)}',
    '.pt-card.added{border-color:var(--em);box-shadow:0 0 0 1px rgba(16,217,140,.3) inset}',
    '.pt-card-top{display:flex;align-items:center;gap:8px;flex-wrap:wrap;font-family:ui-monospace,Consolas,monospace;font-size:.72rem;font-weight:800;letter-spacing:.06em;text-transform:uppercase;margin-bottom:10px;padding-bottom:8px;border-bottom:1px solid var(--line);color:var(--am)}',
    '.pt-card-top .lvl{color:var(--em)}',
    '.pt-card-top .lvl.md{color:var(--am)}',
    '.pt-card-body{display:grid;grid-template-columns:230px 1fr auto;gap:16px;align-items:center}',
    '.pt-match{display:grid;grid-template-columns:1fr auto 1fr;gap:8px;align-items:center;text-align:center}',
    '.pt-tm{display:flex;flex-direction:column;align-items:center;gap:5px;min-width:0}',
    '.pt-tm img{width:34px;height:34px;object-fit:contain}',
    '.pt-tm strong{font-size:.82rem;line-height:1.15;color:var(--tx);overflow:hidden;text-overflow:ellipsis;white-space:nowrap;max-width:74px}',
    '.pt-form{display:flex;gap:2px;justify-content:center}',
    '.pt-form i{width:14px;height:14px;line-height:14px;border-radius:3px;font-style:normal;font-size:.58rem;font-weight:800;color:#04150e;text-align:center}',
    '.pt-form i.w{background:#10b981}.pt-form i.d{background:#f59e0b}.pt-form i.l{background:#ef4444;color:#fff}',
    '.pt-mid{font-size:.72rem;color:var(--mut);line-height:1.25;white-space:nowrap}',
    '.pt-mid b{display:block;font-size:1rem;color:var(--tx);margin:2px 0}',
    '.pt-info h4{margin:0 0 5px;font-size:1rem;color:var(--tx);line-height:1.25}',
    '.pt-info p{margin:0 0 9px;font-size:.81rem;color:var(--mut);line-height:1.45}',
    '.pt-chips{display:flex;gap:6px;flex-wrap:wrap}',
    '.pt-chips span{font-family:ui-monospace,Consolas,monospace;font-size:.69rem;padding:3px 8px;border-radius:6px;background:var(--bg2);border:1px solid var(--line);color:var(--tx)}',
    '.pt-add{font:inherit;font-size:.78rem;font-weight:700;cursor:pointer;white-space:nowrap;padding:10px 14px;border-radius:10px;border:1px solid var(--line);background:var(--bg2);color:var(--tx);transition:.15s}',
    '.pt-add:hover{border-color:var(--em);color:var(--em)}',
    '.pt-add.on{background:rgba(16,217,140,.14);border-color:var(--em);color:var(--em)}',
    '.pt-side{position:sticky;top:76px;background:var(--card);border:1px solid var(--line);border-radius:18px;padding:18px;box-shadow:0 18px 42px rgba(0,0,0,.35)}',
    '.pt-side-hd{font-family:ui-monospace,Consolas,monospace;font-size:.74rem;font-weight:800;letter-spacing:.1em;text-transform:uppercase;color:var(--tx);margin:0 0 14px;display:flex;align-items:center;gap:6px}',
    '.pt-gauge{display:grid;grid-template-columns:86px 1fr;gap:14px;align-items:center;margin-bottom:14px}',
    '.pt-ring{position:relative;width:86px;height:86px}',
    '.pt-ring svg{width:86px;height:86px;transform:rotate(-90deg)}',
    '.pt-ring b{position:absolute;inset:0;display:grid;place-items:center;font-family:ui-monospace,Consolas,monospace;font-size:1.15rem;color:var(--tx)}',
    '.pt-ginfo strong{display:block;font-size:1.55rem;line-height:1;color:var(--tx);margin-bottom:6px;font-family:ui-monospace,Consolas,monospace}',
    '.pt-lvl-pill{display:inline-block;font-family:ui-monospace,Consolas,monospace;font-size:.66rem;font-weight:800;padding:3px 9px;border-radius:6px;background:rgba(16,217,140,.16);color:var(--em);letter-spacing:.04em;margin-bottom:6px}',
    '.pt-lvl-pill.md{background:rgba(245,158,11,.16);color:var(--am)}',
    '.pt-lvl-pill.lo{background:rgba(239,68,68,.16);color:#ef4444}',
    '.pt-odds{font-size:.78rem;color:var(--mut)}',
    '.pt-picks{display:grid;gap:6px;margin:12px 0;padding:10px 0;border-block:1px solid var(--line);max-height:210px;overflow-y:auto}',
    '.pt-pick{display:flex;align-items:flex-start;justify-content:space-between;gap:8px;font-size:.78rem}',
    '.pt-pick-l{display:flex;align-items:flex-start;gap:6px;min-width:0;color:var(--tx)}',
    '.pt-rm{background:rgba(239,68,68,.18);color:#ef4444;border:0;border-radius:5px;width:19px;height:19px;line-height:19px;text-align:center;font-size:.7rem;font-weight:800;cursor:pointer;flex-shrink:0}',
    '.pt-rm:hover{background:#ef4444;color:#fff}',
    '.pt-pick b{color:var(--em);font-family:ui-monospace,Consolas,monospace;flex-shrink:0}',
    '.pt-exp h5{margin:10px 0 6px;font-size:.82rem;color:var(--tx)}',
    '.pt-exp ul{margin:0;padding:0;list-style:none;display:grid;gap:6px;font-size:.78rem;color:var(--mut);line-height:1.4}',
    '.pt-exp li b{color:var(--tx)}',
    '.pt-exp li.warn b{color:var(--am)}',
    '.pt-rec{margin-top:12px;padding:11px 12px;border-radius:11px;background:rgba(16,217,140,.08);border:1px solid rgba(16,217,140,.28);font-size:.78rem;line-height:1.45;color:var(--tx)}',
    '.pt-rec strong{display:block;color:var(--em);font-family:ui-monospace,Consolas,monospace;font-size:.72rem;letter-spacing:.06em;margin-bottom:4px}',
    '.pt-actions{display:grid;gap:8px;margin-top:12px}',
    '.pt-copy{font:inherit;font-size:.82rem;font-weight:800;cursor:pointer;width:100%;padding:12px;border:0;border-radius:11px;background:linear-gradient(180deg,#ff453a,#d70015);color:#fff;letter-spacing:.03em;transition:.15s}',
    '.pt-copy:hover{filter:brightness(1.08)}',
    '.pt-clear{font:inherit;font-size:.78rem;font-weight:700;cursor:pointer;width:100%;padding:9px;border-radius:10px;border:1px solid var(--line);background:var(--bg2);color:var(--mut)}',
    '.pt-clear:hover{color:var(--tx);border-color:var(--em)}',
    '.pt-disc{margin-top:18px;font-size:.76rem;color:var(--mut);line-height:1.45;border-top:1px solid var(--line);padding-top:12px}',
    '.pt-empty{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:28px 20px;text-align:center;color:var(--mut)}',
    '.pt-top5-grid{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:16px}',
    '.pt-top5{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:12px 14px}',
    '.pt-top5 h4{margin:0 0 8px;font-size:.76rem;font-family:ui-monospace,Consolas,monospace;letter-spacing:.06em;text-transform:uppercase;color:var(--em)}',
    '.pt-top5.lo h4{color:#ef4444}',
    '.pt-t5-row{display:flex;align-items:center;justify-content:space-between;gap:8px;padding:5px 0;border-bottom:1px solid var(--line);font-size:.78rem}',
    '.pt-t5-row:last-child{border-bottom:0}',
    '.pt-t5-row span{overflow:hidden;text-overflow:ellipsis;white-space:nowrap;color:var(--tx)}',
    '.pt-t5-row b{font-family:ui-monospace,Consolas,monospace;color:var(--em);flex-shrink:0}',
    '.pt-top5.lo .pt-t5-row b{color:#ef4444}',
    '@media(max-width:740px){.pt-top5-grid{grid-template-columns:1fr}}',
    '@media(max-width:1020px){.pt-layout{grid-template-columns:1fr}.pt-side{position:static}}',
    '@media(max-width:740px){.pt-card-body{grid-template-columns:1fr;gap:12px}.pt-add{width:100%}}'
  ].join('\n');
  document.head.appendChild(css);

  var sec = document.createElement('section');
  sec.id = 'predicciones';
  sec.innerHTML = '<div class="wrap" id="ptWrap"></div>';
  var anchor = document.getElementById('planes') || document.querySelector('footer');
  if (anchor && anchor.parentNode) anchor.parentNode.insertBefore(sec, anchor);
  else document.body.appendChild(sec);

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function isoDay(d) { return new Date(d).toLocaleDateString('en-CA', { timeZone: TZ }); }
  function poisP(lam, k) { if (lam <= 0) return k === 0 ? 1 : 0; var p = Math.exp(-lam); for (var i = 1; i <= k; i++) p = p * lam / i; return p; }
  function poisGe(lam, k) { var s = 0; for (var i = 0; i < k; i++) s += poisP(lam, i); return Math.max(0, Math.min(1, 1 - s)); }
  function clampPct(p) { return Math.max(52, Math.min(94, Math.round(p))); }
  function confLabel(p) { return p >= 86 ? 'MUY ALTA' : p >= 74 ? 'ALTA' : p >= 63 ? 'MEDIA' : 'MODERADA'; }
  function saveParlay() { try { localStorage.setItem('pm_parlay', JSON.stringify(state.parlay)); } catch (e) {} }

  function recentForm(L, name) {
    var ms = (L.ms || []).filter(function (x) {
      return x.s === 'FINISHED' && x.h != null && x.a != null && (x.H.n === name || x.A.n === name);
    }).sort(function (a, b) { return new Date(b.d) - new Date(a.d); }).slice(0, 5);
    return ms.map(function (x) {
      var isH = x.H.n === name, gf = isH ? x.h : x.a, ga = isH ? x.a : x.h;
      return gf > ga ? 'W' : (gf === ga ? 'D' : 'L');
    }).reverse();
  }

  function rankInLeague(L, fn, teamName) {
    if (!L || !L.stats) return null;
    var arr = Object.keys(L.stats).map(function (k) { return { k: k, v: fn(L.stats[k]) }; })
      .filter(function (x) { return x.v != null && isFinite(x.v); })
      .sort(function (a, b) { return b.v - a.v; });
    for (var i = 0; i < arr.length; i++) if (arr[i].k === teamName) return i + 1;
    return null;
  }

  function getAvailableDays(P) {
    if (!P || !P.L) return [];
    var set = {};
    Object.keys(LEAGUES).forEach(function (c) {
      var L = P.L[c]; if (!L || !L.ms) return;
      L.ms.forEach(function (m) {
        if (m.s !== 'FINISHED') set[isoDay(m.d)] = (set[isoDay(m.d)] || 0) + 1;
      });
    });
    return Object.keys(set).sort().slice(0, 14).map(function (d) { return { d: d, n: set[d] }; });
  }

  function generateSignals(P, targetDay) {
    var out = [], indOut = [];
    if (!P || !P.L || !targetDay) return { match: out, ind: indOut };
    Object.keys(LEAGUES).forEach(function (code) {
      var L = P.L[code];
      if (!L || !L.ms || !L.stats) return;
      var T = {};
      (L.table || []).forEach(function (r) { if (r.t) T[r.t.n] = r; });
      var lgSa = (function () {
        var a = Object.keys(L.stats).map(function (k) { return L.stats[k].sa; }).filter(function (v) { return v != null; });
        return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : null;
      })();
      var lgSta = (function () {
        var a = Object.keys(L.stats).map(function (k) { return L.stats[k].sta; }).filter(function (v) { return v != null; });
        return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : null;
      })();
      var lgCa = (function () {
        var a = Object.keys(L.stats).map(function (k) { return L.stats[k].ca; }).filter(function (v) { return v != null; });
        return a.length ? a.reduce(function (x, y) { return x + y; }, 0) / a.length : null;
      })();

      L.ms.filter(function (m) { return isoDay(m.d) === targetDay; }).forEach(function (m) {
        var sH = L.stats[m.H.n] || {}, sA = L.stats[m.A.n] || {};
        var rH = T[m.H.n], rA = T[m.A.n];
        if (!sH.pj && !sA.pj) return;
        var fH = recentForm(L, m.H.n), fA = recentForm(L, m.A.n);
        var hr = new Date(m.d).toLocaleTimeString('es-PE', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
        var base = {
          partido: m.H.n + ' vs ' + m.A.n,
          home: m.H.n, away: m.A.n, hCrest: m.H.c || '', aCrest: m.A.c || '',
          lgCode: code, liga: LEAGUES[code], jornada: 'J' + (m.md || '-'),
          hora: hr, fecha: targetDay, estado: ST_MAP[m.s] || m.s || 'Programado',
          formaLocal: fH, formaVisita: fA
        };
        var pushSig = function (cat, mercado, linea, prob, justificacion, chips, alertas, proyVal) {
          var p = clampPct(prob);
          out.push(Object.assign({}, base, {
            id: code + '|' + targetDay + '|' + m.H.n + '|' + m.A.n + '|' + cat,
            cat: cat, mercado: mercado, linea: linea,
            probabilidad: p, proyVal: proyVal != null ? +Number(proyVal).toFixed(2) : p,
            nivelConfianza: confLabel(p),
            justificacion: justificacion, chips: chips || [], alertas: alertas || []
          }));
        };
        var pushInd = function (cat, mercado, teamName, oppName, isHomeTeam, myAvg, oppConc, proj, line, prob, unitLbl) {
          var p = clampPct(prob);
          var cond = isHomeTeam ? 'de local' : 'de visita';
          var oppCond = isHomeTeam ? 'de visita' : 'de local';
          var rkFav = rankInLeague(L, function (s) {
            if (cat === 'goles') return s.g;
            if (cat === 'remates') return isHomeTeam ? (s.sL != null ? s.sL : s.s) : (s.sV != null ? s.sV : s.s);
            if (cat === 'tiros') return isHomeTeam ? (s.stL != null ? s.stL : s.st) : (s.stV != null ? s.stV : s.st);
            if (cat === 'corners') return isHomeTeam ? (s.cL != null ? s.cL : s.c) : (s.cV != null ? s.cV : s.c);
            return isHomeTeam ? (s.tL != null ? s.tL : s.t) : (s.tV != null ? s.tV : s.t);
          }, teamName);
          var rkCon = rankInLeague(L, function (s) {
            if (cat === 'goles') return s.gc;
            if (cat === 'remates') return isHomeTeam ? (s.saV != null ? s.saV : s.sa) : (s.saL != null ? s.saL : s.sa);
            if (cat === 'tiros') return isHomeTeam ? (s.staV != null ? s.staV : s.sta) : (s.staL != null ? s.staL : s.sta);
            if (cat === 'corners') return isHomeTeam ? (s.caV != null ? s.caV : s.ca) : (s.caL != null ? s.caL : s.ca);
            return isHomeTeam ? (s.trV != null ? s.trV : s.tr) : (s.trL != null ? s.trL : s.tr);
          }, oppName);
          indOut.push(Object.assign({}, base, {
            id: code + '|' + targetDay + '|' + m.H.n + '|' + m.A.n + '|ind|' + cat + '|' + teamName,
            cat: cat, mercado: mercado + ' Indiv.', team: teamName,
            linea: teamName + ' · Proy. ' + proj.toFixed(1) + ' ' + unitLbl + ' (+' + line.toFixed(1) + ')',
            probabilidad: p, proyVal: +Number(proj).toFixed(2),
            nivelConfianza: confLabel(p),
            justificacion: teamName + ' promedia ' + myAvg.toFixed(1) + ' ' + unitLbl + '/p ' + cond + (rkFav ? ' (#' + rkFav + '°)' : '') + ' y ' + oppName + ' concede ' + oppConc.toFixed(1) + ' ' + oppCond + (rkCon ? ' (#' + rkCon + '° más concede)' : '') + '.',
            chips: [
              'Proy. ' + teamName + ': ' + proj.toFixed(1),
              'Prom. ' + (isHomeTeam ? 'L' : 'V') + ': ' + myAvg.toFixed(1),
              'Rival conc.: ' + oppConc.toFixed(1)
            ],
            alertas: alertsBase
          }));
        };

        var alertsBase = [];
        if ((sH.pj || 0) < 6 || (sA.pj || 0) < 6) alertsBase.push('Muestra corta en la temporada (' + (sH.pj || 0) + '/' + (sA.pj || 0) + ' PJ).');

        /* 1. Goles */
        var gfH = sH.g != null ? sH.g : 1.35, gcH = sH.gc != null ? sH.gc : 1.15;
        var gfA = sA.g != null ? sA.g : 1.15, gcA = sA.gc != null ? sA.gc : 1.3;
        var lamH = Math.max(0.35, (gfH + gcA) / 2), lamA = Math.max(0.3, (gfA + gcH) / 2), lamT = lamH + lamA;
        var pO25 = poisGe(lamT, 3) * 100, histO25 = (sH.o25 != null && sA.o25 != null) ? (sH.o25 + sA.o25) / 2 : pO25;
        var bO25 = pO25 * 0.55 + histO25 * 0.45;
        var pBt = poisGe(lamH, 1) * poisGe(lamA, 1) * 100, histBt = (sH.bt != null && sA.bt != null) ? (sH.bt + sA.bt) / 2 : pBt;
        var bBt = pBt * 0.5 + histBt * 0.5;
        if (bO25 >= bBt && bO25 >= 58) {
          pushSig('goles', 'Goles', 'Más de 2.5 goles totales', bO25,
            m.H.n + ' y ' + m.A.n + ' promedian ' + lamT.toFixed(2) + ' goles esperados combinados. Over 2.5 en ' + (sH.o25 != null ? sH.o25 + '%' : '-') + ' / ' + (sA.o25 != null ? sA.o25 + '%' : '-') + ' esta temporada.',
            ['xG comb.: ' + lamT.toFixed(2), m.H.n + ' +2.5: ' + (sH.o25 != null ? sH.o25 + '%' : '-'), m.A.n + ' conc.: ' + gcA.toFixed(2) + '/p'],
            alertsBase, lamT);
        } else if (bBt >= 55) {
          pushSig('goles', 'Goles', 'Ambos Equipos Anotan: SÍ', bBt,
            'Tendencia ofensiva bilateral: ' + m.H.n + ' anota ' + gfH.toFixed(2) + '/p y ' + m.A.n + ' ' + gfA.toFixed(2) + '/p con BTTS histórico combinado de ' + Math.round(histBt) + '%.',
            ['BTTS comb.: ' + Math.round(histBt) + '%', m.H.n + ': ' + gfH.toFixed(2) + ' GF/p', m.A.n + ': ' + gfA.toFixed(2) + ' GF/p'],
            alertsBase, lamT);
        } else {
          pushSig('goles', 'Goles', 'Más de 1.5 goles totales', poisGe(lamT, 2) * 100,
            'Línea conservadora respaldada por ' + lamT.toFixed(2) + ' goles esperados combinados entre ambos equipos.',
            ['xG comb.: ' + lamT.toFixed(2), m.H.n + ': ' + gfH.toFixed(2) + ' GF/p', m.A.n + ': ' + gfA.toFixed(2) + ' GF/p'],
            alertsBase, lamT);
        }

        /* 2. Remates (total + individual del equipo que proyecta más) */
        if (sH.s != null && sA.s != null) {
          var rH_ = sH.sL != null ? sH.sL : sH.s, rA_ = sA.sV != null ? sA.sV : sA.s;
          var raH_ = sH.saL != null ? sH.saL : sH.sa, raA_ = sA.saV != null ? sA.saV : sA.sa;
          var fH_ = lgSa && raA_ != null ? Math.max(0.78, Math.min(1.25, raA_ / lgSa)) : 1;
          var fA_ = lgSa && raH_ != null ? Math.max(0.78, Math.min(1.25, raH_ / lgSa)) : 1;
          var pSH = rH_ * fH_, pSA = rA_ * fA_, expS = pSH + pSA;
          var lineS = Math.max(15.5, Math.floor(expS - 3.5) + 0.5);
          var rkS = rankInLeague(L, function (s) { return s.sL != null ? s.sL : s.s; }, m.H.n);
          var topSTm = pSH >= pSA ? (m.H.n + ' (' + pSH.toFixed(1) + ')') : (m.A.n + ' (' + pSA.toFixed(1) + ')');
          pushSig('remates', 'Remates', 'Proy. ' + expS.toFixed(1) + ' remates · +' + lineS.toFixed(1) + ' totales', poisGe(expS, Math.ceil(lineS)) * 100,
            'Proyección ajustada por rival de ' + expS.toFixed(1) + ' remates entre los dos (' + pSH.toFixed(1) + ' ' + m.H.n + ' + ' + pSA.toFixed(1) + ' ' + m.A.n + '). Más remates: ' + topSTm + '.',
            ['Proy. total: ' + expS.toFixed(1) + ' rem', 'Más: ' + topSTm, 'Conc. V: ' + (raA_ != null ? raA_.toFixed(1) : '-')],
            alertsBase, expS);
          if (pSH >= pSA) pushInd('remates', 'Remates', m.H.n, m.A.n, true, rH_, raA_ != null ? raA_ : rH_, pSH, Math.max(7.5, Math.floor(pSH - 2.2) + 0.5), poisGe(pSH, Math.ceil(Math.max(7.5, Math.floor(pSH - 2.2) + 0.5))) * 100, 'rem');
          else pushInd('remates', 'Remates', m.A.n, m.H.n, false, rA_, raH_ != null ? raH_ : rA_, pSA, Math.max(7.5, Math.floor(pSA - 2.2) + 0.5), poisGe(pSA, Math.ceil(Math.max(7.5, Math.floor(pSA - 2.2) + 0.5))) * 100, 'rem');
        }

        /* 2b. Tiros al Arco (total + individual) */
        if (sH.st != null && sA.st != null) {
          var stH_ = sH.stL != null ? sH.stL : sH.st, stA_ = sA.stV != null ? sA.stV : sA.st;
          var staH_ = sH.staL != null ? sH.staL : sH.sta, staA_ = sA.staV != null ? sA.staV : sA.sta;
          var sfH_ = lgSta && staA_ != null ? Math.max(0.78, Math.min(1.25, staA_ / lgSta)) : 1;
          var sfA_ = lgSta && staH_ != null ? Math.max(0.78, Math.min(1.25, staH_ / lgSta)) : 1;
          var pStH = stH_ * sfH_, pStA = stA_ * sfA_, expSt = pStH + pStA;
          var lineSt = Math.max(4.5, Math.floor(expSt - 1.8) + 0.5);
          var topStTm = pStH >= pStA ? (m.H.n + ' (' + pStH.toFixed(1) + ')') : (m.A.n + ' (' + pStA.toFixed(1) + ')');
          pushSig('tiros', 'Tiros al Arco', 'Proy. ' + expSt.toFixed(1) + ' al arco · +' + lineSt.toFixed(1) + ' totales', poisGe(expSt, Math.ceil(lineSt)) * 100,
            'Proyección combinada de ' + expSt.toFixed(1) + ' tiros a puerta (' + pStH.toFixed(1) + ' ' + m.H.n + ' + ' + pStA.toFixed(1) + ' ' + m.A.n + '). Más tiros: ' + topStTm + '.',
            ['Proy. total: ' + expSt.toFixed(1) + ' arco', 'Más: ' + topStTm, 'Conc. V: ' + (staA_ != null ? staA_.toFixed(1) : '-')],
            alertsBase, expSt);
          if (pStH >= pStA) pushInd('tiros', 'Tiros al Arco', m.H.n, m.A.n, true, stH_, staA_ != null ? staA_ : stH_, pStH, Math.max(2.5, Math.floor(pStH - 1.2) + 0.5), poisGe(pStH, Math.ceil(Math.max(2.5, Math.floor(pStH - 1.2) + 0.5))) * 100, 'arco');
          else pushInd('tiros', 'Tiros al Arco', m.A.n, m.H.n, false, stA_, staH_ != null ? staH_ : stA_, pStA, Math.max(2.5, Math.floor(pStA - 1.2) + 0.5), poisGe(pStA, Math.ceil(Math.max(2.5, Math.floor(pStA - 1.2) + 0.5))) * 100, 'arco');
        }

        /* 3. Córners (total + individual) */
        if (sH.c != null && sA.c != null) {
          var cH_ = sH.cL != null ? sH.cL : sH.c, cA_ = sA.cV != null ? sA.cV : sA.c;
          var caH_ = sH.caL != null ? sH.caL : sH.ca, caA_ = sA.caV != null ? sA.caV : sA.ca;
          var cfH = lgCa && caA_ != null ? Math.max(0.8, Math.min(1.25, caA_ / lgCa)) : 1;
          var cfA = lgCa && caH_ != null ? Math.max(0.8, Math.min(1.25, caH_ / lgCa)) : 1;
          var pCH = cH_ * cfH, pCA = cA_ * cfA, expC = pCH + pCA;
          var lineC = expC >= 10.6 ? 8.5 : (expC >= 9.0 ? 7.5 : 6.5);
          var topCTm = pCH >= pCA ? (m.H.n + ' (' + pCH.toFixed(1) + ')') : (m.A.n + ' (' + pCA.toFixed(1) + ')');
          pushSig('corners', 'Córners', 'Proy. ' + expC.toFixed(1) + ' córn. · +' + lineC.toFixed(1) + ' totales', poisGe(expC, Math.ceil(lineC)) * 100,
            'Cruces de banda favorables: se proyectan ' + expC.toFixed(1) + ' córners combinados (' + pCH.toFixed(1) + ' ' + m.H.n + ' + ' + pCA.toFixed(1) + ' ' + m.A.n + '). Más córners: ' + topCTm + '.',
            ['Proy. total: ' + expC.toFixed(1) + ' córn.', 'Más: ' + topCTm, 'Conc. V: ' + (caA_ != null ? caA_.toFixed(1) : '-')],
            alertsBase, expC);
          if (pCH >= pCA) pushInd('corners', 'Córners', m.H.n, m.A.n, true, cH_, caA_ != null ? caA_ : cH_, pCH, Math.max(2.5, Math.floor(pCH - 1.2) + 0.5), poisGe(pCH, Math.ceil(Math.max(2.5, Math.floor(pCH - 1.2) + 0.5))) * 100, 'córn.');
          else pushInd('corners', 'Córners', m.A.n, m.H.n, false, cA_, caH_ != null ? caH_ : cA_, pCA, Math.max(2.5, Math.floor(pCA - 1.2) + 0.5), poisGe(pCA, Math.ceil(Math.max(2.5, Math.floor(pCA - 1.2) + 0.5))) * 100, 'córn.');
        }

        /* 4. Tarjetas (total + individual) */
        if (sH.t != null && sA.t != null) {
          var tH_ = sH.tL != null ? sH.tL : sH.t, tA_ = sA.tV != null ? sA.tV : sA.t;
          var trH_ = sH.trL != null ? sH.trL : sH.tr, trA_ = sA.trV != null ? sA.trV : sA.tr;
          var pTH = (tH_ + (trA_ || tH_)) / 2, pTA = (tA_ + (trH_ || tA_)) / 2;
          var expT = pTH + pTA;
          var alertsT = alertsBase.slice();
          var refChip = 'Sin dato árbitro';
          if (L.refs && L.refs.length) {
            var rAvg = L.refs.reduce(function (a, x) { return a + x.y; }, 0) / L.refs.length;
            var rP3 = Math.round(L.refs.reduce(function (a, x) { return a + x.p3; }, 0) / L.refs.length);
            expT = expT * 0.75 + rAvg * 0.25;
            refChip = 'Árbitros +2.5: ' + rP3 + '%';
          } else {
            alertsT.push('Esta liga no incluye datos públicos de árbitro.');
          }
          var lineT = expT >= 4.7 ? 3.5 : (expT >= 3.5 ? 2.5 : 1.5);
          pushSig('tarjetas', 'Tarjetas', 'Proy. ' + expT.toFixed(1) + ' tarj. · +' + lineT.toFixed(1) + ' totales', poisGe(expT, Math.ceil(lineT)) * 100,
            'Proyección de ' + expT.toFixed(1) + ' tarjetas entre ambos (' + m.H.n + ' ' + tH_.toFixed(1) + '/p · ' + m.A.n + ' ' + tA_.toFixed(1) + '/p).',
            ['Proy. total: ' + expT.toFixed(1) + ' tarj.', refChip, '+2.5: ' + Math.round(poisGe(expT, 3) * 100) + '%'],
            alertsT, expT);
          if (pTH >= pTA) pushInd('tarjetas', 'Tarjetas', m.H.n, m.A.n, true, tH_, trA_ != null ? trA_ : tH_, pTH, Math.max(0.5, Math.floor(pTH - 0.6) + 0.5), poisGe(pTH, Math.ceil(Math.max(0.5, Math.floor(pTH - 0.6) + 0.5))) * 100, 'tarj.');
          else pushInd('tarjetas', 'Tarjetas', m.A.n, m.H.n, false, tA_, trH_ != null ? trH_ : tA_, pTA, Math.max(0.5, Math.floor(pTA - 0.6) + 0.5), poisGe(pTA, Math.ceil(Math.max(0.5, Math.floor(pTA - 0.6) + 0.5))) * 100, 'tarj.');
        }

        /* Goles individual */
        if (lamH >= lamA) pushInd('goles', 'Goles', m.H.n, m.A.n, true, gfH, gcA, lamH, lamH >= 1.8 ? 1.5 : 0.5, poisGe(lamH, lamH >= 1.8 ? 2 : 1) * 100, 'goles');
        else pushInd('goles', 'Goles', m.A.n, m.H.n, false, gfA, gcH, lamA, lamA >= 1.8 ? 1.5 : 0.5, poisGe(lamA, lamA >= 1.8 ? 2 : 1) * 100, 'goles');

        /* 5. Ganadores (1X2 / Doble oportunidad) */
        var p1 = 0, px = 0, p2 = 0;
        for (var i = 0; i <= 6; i++) for (var j = 0; j <= 6; j++) {
          var pij = poisP(lamH, i) * poisP(lamA, j);
          if (i > j) p1 += pij; else if (i === j) px += pij; else p2 += pij;
        }
        var ppgH = rH && rH.pj ? rH.pts / rH.pj : 1.3, ppgA = rA && rA.pj ? rA.pts / rA.pj : 1.2;
        if (p1 * 100 >= 58) {
          pushSig('ganadores', 'Ganadores', 'Victoria Local · ' + m.H.n, p1 * 100 + 6,
            m.H.n + ' (' + (rH ? '#' + rH.p + ', ' : '') + ppgH.toFixed(2) + ' pts/p) domina en casa frente a ' + m.A.n + ' (' + ppgA.toFixed(2) + ' pts/p).',
            ['xG: ' + lamH.toFixed(2) + ' vs ' + lamA.toFixed(2), 'PPG: ' + ppgH.toFixed(2) + ' vs ' + ppgA.toFixed(2), 'Tabla: #' + (rH ? rH.p : '-') + ' vs #' + (rA ? rA.p : '-')],
            alertsBase);
        } else if (p2 * 100 >= 56) {
          pushSig('ganadores', 'Ganadores', 'Victoria Visitante · ' + m.A.n, p2 * 100 + 6,
            m.A.n + ' (' + ppgA.toFixed(2) + ' pts/p) llega con ventaja estadística clara para ganar de visita ante ' + m.H.n + '.',
            ['xG: ' + lamH.toFixed(2) + ' vs ' + lamA.toFixed(2), 'PPG: ' + ppgH.toFixed(2) + ' vs ' + ppgA.toFixed(2), 'Tabla: #' + (rH ? rH.p : '-') + ' vs #' + (rA ? rA.p : '-')],
            alertsBase);
        } else if (p1 + px >= p2 + px) {
          pushSig('ganadores', 'Ganadores', '1X · ' + m.H.n + ' gana o empata', (p1 + px) * 100,
            'Ventaja de localía para ' + m.H.n + ' (' + ppgH.toFixed(2) + ' pts/p) con alta probabilidad de puntuar en casa.',
            ['1X Poisson: ' + Math.round((p1 + px) * 100) + '%', 'PPG: ' + ppgH.toFixed(2) + ' vs ' + ppgA.toFixed(2), 'Tabla: #' + (rH ? rH.p : '-') + ' vs #' + (rA ? rA.p : '-')],
            alertsBase);
        } else {
          pushSig('ganadores', 'Ganadores', 'X2 · ' + m.A.n + ' gana o empata', (p2 + px) * 100,
            m.A.n + ' (' + ppgA.toFixed(2) + ' pts/p) sostiene mejor rendimiento y evita la derrota con alta tendencia.',
            ['X2 Poisson: ' + Math.round((p2 + px) * 100) + '%', 'PPG: ' + ppgH.toFixed(2) + ' vs ' + ppgA.toFixed(2), 'Tabla: #' + (rH ? rH.p : '-') + ' vs #' + (rA ? rA.p : '-')],
            alertsBase);
        }
      });
    });
    return {
      match: out.sort(function (a, b) { return b.probabilidad - a.probabilidad; }),
      ind: indOut.sort(function (a, b) { return b.proyVal - a.proyVal || b.probabilidad - a.probabilidad; })
    };
  }

  function activePool() {
    return state.scope === 'ind' ? state.indSignals : state.signals;
  }

  function marketSorted(cat) {
    var arr = activePool().filter(function (x) { return x.cat === cat; });
    if (cat === 'ganadores') return arr.slice().sort(function (a, b) { return b.probabilidad - a.probabilidad; });
    return arr.slice().sort(function (a, b) { return b.proyVal - a.proyVal || b.probabilidad - a.probabilidad; });
  }

  function filteredSignals() {
    var s = activePool();
    if (state.filter === 'all') {
      var order = state.scope === 'ind' ? ['goles', 'remates', 'tiros', 'corners', 'tarjetas'] : ['goles', 'remates', 'tiros', 'corners', 'tarjetas', 'ganadores'];
      return order.map(function (c) { return marketSorted(c)[0]; }).filter(Boolean);
    }
    if (state.filter === 'confiables') return s.slice().sort(function (a, b) { return b.probabilidad - a.probabilidad; }).slice(0, 20);
    return marketSorted(state.filter).slice(0, 20);
  }

  function renderTop5Summary(cat, unit) {
    if (cat === 'all' || cat === 'confiables') return '';
    var sorted = marketSorted(cat);
    if (sorted.length < 2) return '';
    var hi = sorted.slice(0, 5);
    var lo = sorted.slice(-5).reverse();
    var fmt = function (x) { return cat === 'ganadores' ? (x.probabilidad + '%') : (x.proyVal.toFixed(1) + ' ' + unit); };
    var listHtml = function (arr) {
      return arr.map(function (x, i) {
        return '<div class="pt-t5-row"><span><b>' + (i + 1) + '.</b> ' + esc(x.partido) + '</span><b>' + fmt(x) + '</b></div>';
      }).join('');
    };
    return '<div class="pt-top5-grid">' +
      '<div class="pt-top5"><h4>▲ Top 5 que hacen MÁS</h4>' + listHtml(hi) + '</div>' +
      '<div class="pt-top5 lo"><h4>▼ Top 5 que hacen MENOS</h4>' + listHtml(lo) + '</div>' +
    '</div>';
  }

  function formHtml(arr) {
    return '<div class="pt-form">' + (arr || []).map(function (z) {
      var lbl = z === 'W' ? 'G' : (z === 'D' ? 'E' : 'P');
      return '<i class="' + z.toLowerCase() + '">' + lbl + '</i>';
    }).join('') + '</div>';
  }

  function renderSimulator() {
    var picks = state.parlay;
    if (!picks.length) {
      return '<aside class="pt-side">' +
        '<div class="pt-side-hd">🛠️ TU COMBINADA · SIMULADOR DE CONFIABILIDAD</div>' +
        '<div style="padding:18px 8px;text-align:center;color:var(--mut);font-size:.84rem;line-height:1.5">' +
          '<div style="font-size:2rem;margin-bottom:8px">🎯</div>' +
          'Agrega selecciones con <b>+ Agregar a Combinada</b> para calcular la confiabilidad real, detectar correlaciones y estimar el stake.' +
        '</div></aside>';
    }
    var avgP = picks.reduce(function (a, x) { return a + x.probabilidad; }, 0) / picks.length;
    var mathP = picks.reduce(function (a, x) { return a * (x.probabilidad / 100); }, 1) * 100;
    var estOdds = picks.reduce(function (a, x) { return a * Math.max(1.12, 100 / Math.max(52, x.probabilidad) * 0.94); }, 1);
    var lvl = avgP >= 84 ? 'MUY ALTA' : (avgP >= 72 ? 'ALTA' : (avgP >= 62 ? 'MEDIA' : 'MODERADA'));
    var lvlCls = avgP >= 72 ? '' : (avgP >= 62 ? ' md' : ' lo');
    var circ = 2 * Math.PI * 36, off = circ * (1 - Math.min(100, avgP) / 100);

    var matchCounts = {}, alerts = [];
    picks.forEach(function (x) {
      var mk = x.lgCode + '|' + x.partido;
      matchCounts[mk] = (matchCounts[mk] || 0) + 1;
      (x.alertas || []).forEach(function (al) { if (alerts.indexOf(al) === -1) alerts.push(al); });
    });
    var hasCorr = Object.keys(matchCounts).some(function (k) { return matchCounts[k] >= 2; });
    if (hasCorr) alerts.unshift('Correlación detectada: hay 2 o más picks del mismo partido.');
    if (picks.length >= 4) alerts.push('Alta varianza: acumular ' + picks.length + ' selecciones reduce la probabilidad conjunta (' + mathP.toFixed(1) + '%).');

    var stake = Math.max(0.5, Math.min(5, (mathP / 100) * 5.2)).toFixed(1);
    var recTxt = picks.length === 1
      ? 'Apuesta simple de respaldo estadístico. Probabilidad estimada: ' + mathP.toFixed(1) + '%.'
      : (picks.length === 2
        ? 'Combinada doble con buena relación riesgo/respaldo. Cuota estimada ~' + estOdds.toFixed(2) + ' (prob. matemática ' + mathP.toFixed(1) + '%).'
        : (picks.length === 3
          ? 'Triple equilibrada: considera jugar simple en las líneas principales o reducir stake.'
          : 'Múltiple larga (' + picks.length + ' picks): alto riesgo de varianza. Mejor dividir en dobles o cobertura.'));

    return '<aside class="pt-side">' +
      '<div class="pt-side-hd">🛠️ TU COMBINADA · SIMULADOR DE CONFIABILIDAD</div>' +
      '<div class="pt-gauge">' +
        '<div class="pt-ring"><svg viewBox="0 0 86 86"><circle cx="43" cy="43" r="36" fill="none" stroke="rgba(255,255,255,.12)" stroke-width="8"/><circle cx="43" cy="43" r="36" fill="none" stroke="' + (avgP >= 72 ? '#10d98c' : (avgP >= 62 ? '#f59e0b' : '#ef4444')) + '" stroke-width="8" stroke-linecap="round" stroke-dasharray="' + circ.toFixed(1) + '" stroke-dashoffset="' + off.toFixed(1) + '"/></svg><b>' + avgP.toFixed(1) + '%</b></div>' +
        '<div class="pt-ginfo"><strong>' + avgP.toFixed(1) + '%</strong><span class="pt-lvl-pill' + lvlCls + '">CONFIABILIDAD: ' + lvl + '</span><div class="pt-odds">Cuota est.: <b>~' + estOdds.toFixed(2) + '</b> · ' + picks.length + (picks.length === 1 ? ' selección' : ' selecciones') + '</div></div>' +
      '</div>' +
      '<div class="pt-picks">' + picks.map(function (x, i) {
        return '<div class="pt-pick"><div class="pt-pick-l"><button type="button" class="pt-rm" data-ptrm="' + esc(x.id) + '" title="Quitar">✕</button><span>#' + (i + 1) + ' ' + esc(x.mercado) + ': ' + esc(x.partido) + ' · <b>' + esc(x.linea) + '</b></span></div><b>' + x.probabilidad + '%</b></div>';
      }).join('') + '</div>' +
      '<div class="pt-exp">' +
        '<h5>¿Por qué es confiable?</h5>' +
        '<ul>' +
          '<li>✅ <b>Consistencia:</b> promedio individual de ' + avgP.toFixed(1) + '% entre las selecciones agregadas.</li>' +
          '<li>✅ <b>Cruce de datos:</b> calculado con promedios local/visita, concesiones del rival y modelo Poisson.</li>' +
        '</ul>' +
        (alerts.length ? '<h5>Alertas de riesgo</h5><ul>' + alerts.slice(0, 3).map(function (al) { return '<li class="warn">⚠️ <b>Alerta:</b> ' + esc(al) + '</li>'; }).join('') + '</ul>' : '') +
      '</div>' +
      '<div class="pt-rec"><strong>💡 RECOMENDACIÓN DEL SISTEMA: STAKE ' + stake + '/10</strong>' + esc(recTxt) + '</div>' +
      '<div class="pt-actions">' +
        '<button type="button" class="pt-copy" id="ptCopy">' + (state.copied ? '✅ ¡COPIADO AL PORTAPAPELES!' : '📊 COPIAR APUESTA') + '</button>' +
        '<button type="button" class="pt-clear" id="ptClear">Analizar otra combinada</button>' +
      '</div></aside>';
  }

  function render() {
    var wrap = document.getElementById('ptWrap');
    if (!wrap) return;
    var P = window.PMD;
    if (!P || !P.L) {
      wrap.innerHTML = '<div class="pt-empty"><h3>Sin datos disponibles</h3><p>' + (state.loaded ? 'No se encontraron datos en datos_ligas.json. Recarga la página o actualiza el archivo.' : 'Sincronizando datos de ligas…') + '</p></div>';
      return;
    }
    var days = getAvailableDays(P);
    if (!state.day && days.length) state.day = days[0].d;
    var gen = generateSignals(P, state.day);
    state.signals = gen.match;
    state.indSignals = gen.ind;

    var pool = activePool();
    var counts = { all: state.scope === 'ind' ? 5 : 6, confiables: Math.min(20, pool.length) };
    ['goles', 'remates', 'tiros', 'corners', 'tarjetas', 'ganadores'].forEach(function (c) {
      counts[c] = Math.min(20, pool.filter(function (x) { return x.cat === c; }).length);
    });

    var dayOpts = days.map(function (d) {
      return '<option value="' + d.d + '"' + (d.d === state.day ? ' selected' : '') + '>' + d.d + ' (' + d.n + ' partidos)</option>';
    }).join('');

    var fltHtml = '<div class="pt-filters">' + MARKETS.map(function (mk) {
      var cnt = mk.id === 'all' ? '' : (' (' + (counts[mk.id] || 0) + ')');
      return '<button type="button" class="pt-flt' + (state.filter === mk.id ? ' on' : '') + '" data-ptflt="' + mk.id + '">' + mk.ico + ' ' + mk.lbl + cnt + '</button>';
    }).join('') + '</div>';

    var curMk = MARKETS.filter(function (m) { return m.id === state.filter; })[0] || MARKETS[0];
    var list = filteredSignals();
    var addedSet = {};
    state.parlay.forEach(function (x) { addedSet[x.id] = 1; });

    var cardsHtml = list.length ? '<div class="pt-list">' + list.map(function (sig, idx) {
      var isAdd = !!addedSet[sig.id];
      var rankLbl = state.filter === 'all' ? ('#1 TOP ' + sig.mercado.toUpperCase()) : ('#' + (idx + 1) + ' ' + curMk.lbl.toUpperCase());
      return '<article class="pt-card' + (isAdd ? ' added' : '') + '">' +
        '<div class="pt-card-top"><span>🏅 ' + esc(rankLbl) + '</span><span>·</span><span>PROB. ' + sig.probabilidad + '%</span><span>·</span><span class="lvl' + (sig.probabilidad >= 74 ? '' : ' md') + '">' + esc(sig.nivelConfianza) + ' CONFIABILIDAD</span></div>' +
        '<div class="pt-card-body">' +
          '<div class="pt-match">' +
            '<div class="pt-tm">' + (sig.hCrest ? '<img src="' + esc(sig.hCrest) + '" alt="" onerror="this.remove()">' : '') + '<strong>' + esc(sig.home) + '</strong>' + formHtml(sig.formaLocal) + '</div>' +
            '<div class="pt-mid">' + esc(sig.liga.split(' ')[0]) + '<b>' + esc(sig.hora) + '</b>' + esc(sig.jornada) + '</div>' +
            '<div class="pt-tm">' + (sig.aCrest ? '<img src="' + esc(sig.aCrest) + '" alt="" onerror="this.remove()">' : '') + '<strong>' + esc(sig.away) + '</strong>' + formHtml(sig.formaVisita) + '</div>' +
          '</div>' +
          '<div class="pt-info">' +
            '<h4>' + esc(sig.linea) + '</h4>' +
            '<p>' + esc(sig.justificacion) + '</p>' +
            '<div class="pt-chips">' + sig.chips.map(function (c) { return '<span>' + esc(c) + '</span>'; }).join('') + '</div>' +
          '</div>' +
          '<button type="button" class="pt-add' + (isAdd ? ' on' : '') + '" data-ptadd="' + esc(sig.id) + '">' + (isAdd ? '✓ En combinada' : '+ Agregar a Combinada') + '</button>' +
        '</div></article>';
    }).join('') + '</div>'
      : '<div class="pt-empty">No hay señales disponibles para este filtro en la fecha seleccionada.</div>';

    var scopeHtml = '<div class="pt-scope">' +
      '<button type="button" data-ptscope="match" class="' + (state.scope === 'match' ? 'on' : '') + '">👥 Partido (Total)</button>' +
      '<button type="button" data-ptscope="ind" class="' + (state.scope === 'ind' ? 'on' : '') + '">👤 Individual (Por Equipo)</button>' +
    '</div>';
    var updTxt = P.t ? new Date(P.t).toLocaleString('es-PE', { timeZone: TZ, day: '2-digit', month: '2-digit', hour: '2-digit', minute: '2-digit' }) + ' (Lima)' : 'N/D';
    wrap.innerHTML =
      '<div class="pt-hd">' +
        '<h2>🎯 PREDICCIONES TOP · RANKING DE MÁXIMA PROBABILIDAD</h2>' +
        '<p>Los partidos del día con mayor respaldo estadístico (Ligas + Rachas + Radar) clasificados por mercado.</p>' +
      '</div>' +
      (days.length ? '<div class="pt-day-bar"><span>📅 Fecha analizada:</span><select id="ptDay">' + dayOpts + '</select><span>· Datos actualizados: <b>' + esc(updTxt) + '</b></span></div>' : '') +
      fltHtml + scopeHtml +
      '<div class="pt-layout">' +
        '<div><h3 class="pt-sub-hd">' + esc(curMk.sub) + (state.scope === 'ind' ? ' · INDIVIDUAL (EQUIPO QUE PROYECTA MÁS)' : '') + '</h3>' + renderTop5Summary(curMk.id, curMk.unit || '') + cardsHtml + '</div>' +
        renderSimulator() +
      '</div>' +
      '<p class="pt-disc">Nota: Las probabilidades y cuotas estimadas son proyecciones estadísticas basadas en datos históricos verificables. No constituyen asesoría financiera ni garantizan resultados futuros. Juega con responsabilidad (+18).</p>';
  }

  function syncView() {
    var open = location.hash.slice(1) === 'predicciones';
    sec.classList.toggle('open', open);
    if (open) render();
  }

  sec.addEventListener('click', function (e) {
    var f = e.target.closest('[data-ptflt]');
    if (f) { state.filter = f.dataset.ptflt; render(); return; }
    var sc = e.target.closest('[data-ptscope]');
    if (sc) { state.scope = sc.dataset.ptscope; if (state.scope === 'ind' && state.filter === 'ganadores') state.filter = 'all'; render(); return; }
    var add = e.target.closest('[data-ptadd]');
    if (add) {
      var id = add.dataset.ptadd;
      var idx = state.parlay.findIndex(function (x) { return x.id === id; });
      if (idx !== -1) state.parlay.splice(idx, 1);
      else {
        var allP = state.signals.concat(state.indSignals);
        var sig = allP.filter(function (x) { return x.id === id; })[0];
        if (sig) state.parlay.push(sig);
      }
      saveParlay(); state.copied = false; render(); return;
    }
    var rm = e.target.closest('[data-ptrm]');
    if (rm) {
      state.parlay = state.parlay.filter(function (x) { return x.id !== rm.dataset.ptrm; });
      saveParlay(); state.copied = false; render(); return;
    }
    if (e.target.closest('#ptClear')) {
      state.parlay = []; saveParlay(); state.copied = false; render(); return;
    }
    if (e.target.closest('#ptCopy')) {
      var lines = ['PickMax · Mi Combinada (' + state.parlay.length + ' picks):'];
      state.parlay.forEach(function (x, i) { lines.push((i + 1) + '. ' + x.partido + ' — ' + x.linea + ' (' + x.probabilidad + '%)'); });
      var txt = lines.join('\n');
      if (navigator.clipboard && navigator.clipboard.writeText) navigator.clipboard.writeText(txt).catch(function () {});
      state.copied = true; render();
      setTimeout(function () { state.copied = false; if (location.hash.slice(1) === 'predicciones') render(); }, 2200);
    }
  });
  sec.addEventListener('change', function (e) {
    if (e.target.id === 'ptDay') { state.day = e.target.value; render(); }
  });
  window.addEventListener('hashchange', syncView);
  document.addEventListener('pmdata', function () { state.loaded = true; if (location.hash.slice(1) === 'predicciones') render(); });
  setTimeout(function () { state.loaded = true; if (location.hash.slice(1) === 'predicciones' && !window.PMD) render(); }, 4000);
  if (window.PMD) state.loaded = true;
  syncView();
})();
