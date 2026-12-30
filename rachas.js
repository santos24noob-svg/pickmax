// rachas.js · Sección "Rachas" modernizada de PickMax (Equipos + Jugadores reales con boxscores partido a partido)
(function () {
  var LIGAS = {
    PL: 'Premier League', PD: 'LaLiga', SA: 'Serie A', BL1: 'Bundesliga', FL1: 'Ligue 1',
    PPL: 'Primeira Liga', BJL: '1A Pro League', AUL: 'A-League', SCO: 'Scottish Premiership',
    CL: 'Champions League', EL: 'Europa League', ECL: 'Conference League'
  };

  var GRUPOS = [
    {
      g: 'RESULTADO', items: [
        { k: 'win', n: '⚽ Gana', c: 'Gana', ok: function (f, c) { return f > c; } },
        { k: 'unb', n: '🛡️ No pierde (1X/X2)', c: 'No pierde', ok: function (f, c) { return f >= c; } },
        { k: 'loss', n: '❌ Pierde', c: 'Pierde', ok: function (f, c) { return f < c; } },
        { k: 'draw', n: '🤝 Empate', c: 'Empate', ok: function (f, c) { return f === c; } },
        { k: 'winH', n: '🏠 Gana de local', c: 'Gana L', scope: 'home', ok: function (f, c) { return f > c; } },
        { k: 'winA', n: '✈️ Gana de visita', c: 'Gana V', scope: 'away', ok: function (f, c) { return f > c; } }
      ]
    },
    {
      g: 'TOTALES', items: [
        { k: 'btts', n: '🔄 BTTS (Ambos marcan)', c: 'BTTS', ok: function (f, c) { return f > 0 && c > 0; } },
        { k: 'nbtts', n: '🚫 Sin BTTS (Ambos NO marcan)', c: 'No BTTS', ok: function (f, c) { return f === 0 || c === 0; } },
        { k: 'o15', n: '⬆️ Over 1.5 total', c: '+1.5', ok: function (f, c) { return f + c > 1; } },
        { k: 'o25', n: '⬆️ Over 2.5 total', c: '+2.5', ok: function (f, c) { return f + c > 2; } },
        { k: 'o35', n: '⬆️ Over 3.5 total', c: '+3.5', ok: function (f, c) { return f + c > 3; } },
        { k: 'u25', n: '⬇️ Under 2.5 total', c: '-2.5', ok: function (f, c) { return f + c < 3; } },
        { k: 'u15', n: '⬇️ Under 1.5 total', c: '-1.5', ok: function (f, c) { return f + c < 2; } }
      ]
    },
    {
      g: 'GOLES DEL EQUIPO', items: [
        { k: 'gol', n: '⚽ Anota gol', c: 'Anota', ok: function (f) { return f > 0; } },
        { k: 'ngol', n: '🚫 No anota', c: 'No anota', ok: function (f) { return f === 0; } },
        { k: 'rec', n: '🥅 Recibe gol', c: 'Recibe', ok: function (f, c) { return c > 0; } },
        { k: 'cs', n: '🧤 Portería en 0', c: 'Portería 0', ok: function (f, c) { return c === 0; } },
        { k: 't15', n: '⚡ Over 1.5 goles equipo', c: 'Eq +1.5', ok: function (f) { return f > 1; } },
        { k: 't25', n: '💥 Over 2.5 goles equipo', c: 'Eq +2.5', ok: function (f) { return f > 2; } }
      ]
    }
  ];

  var QUICK_MKTS = [
    ['btts', '🔄 BTTS'], ['o25', '⬆️ +2.5'], ['win', '⚽ Gana'], ['unb', '🛡️ No pierde'], ['gol', '⚽ Anota'], ['cs', '🧤 Portería 0']
  ];

  /* Match array indices in datos_jugadores.json: [g, a, s, st, fc, fs, y, r, of, sv] */
  var J_MKTS = [
    { k: 'st', n: 'Tiros al arco', lbl: 'AL ARCO', fn: function (m) { return m[3]; }, defLine: 1 },
    { k: 'g', n: 'Goles', lbl: 'GOLES', fn: function (m) { return m[0]; }, defLine: 1 },
    { k: 'ga', n: 'Gol o asistencia', lbl: 'GOL O ASIST.', fn: function (m) { return m[0] + m[1]; }, defLine: 1 },
    { k: 'a', n: 'Asistencias', lbl: 'ASISTENCIAS', fn: function (m) { return m[1]; }, defLine: 1 },
    { k: 's', n: 'Remates totales', lbl: 'REMATES', fn: function (m) { return m[2]; }, defLine: 2 },
    { k: 'fc', n: 'Faltas cometidas', lbl: 'FALTAS COM.', fn: function (m) { return m[4]; }, defLine: 2 },
    { k: 'fs', n: 'Faltas recibidas', lbl: 'FALTAS REC.', fn: function (m) { return m[5]; }, defLine: 2 },
    { k: 'card', n: 'Tarjetas (A+R)', lbl: 'TARJETAS', fn: function (m) { return m[6] + m[7]; }, defLine: 1 },
    { k: 'of', n: 'Fueras de juego', lbl: 'OFFSIDES', fn: function (m) { return m[8]; }, defLine: 1 },
    { k: 'sv', n: 'Atajadas (arqueros)', lbl: 'ATAJADAS', fn: function (m) { return m[9]; }, defLine: 3 }
  ];

  var MERCADOS = {};
  GRUPOS.forEach(function (gr) { gr.items.forEach(function (it) { MERCADOS[it.k] = it; }); });

  var s = { mode: 'equipos', m: 'btts', liga: 'all', orden: 'racha', min: 1, pct: 0, q: '', expanded: {} };
  var jp = { mkt: 'st', line: 1, orden: 'racha', ult: 10, liga: 'all', q: '' };
  var equipos = [], crestMap = {}, jugadoresDB = [], actualizado = null, jugActualizado = null;

  function esc(t) { return String(t == null ? '' : t).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function plano(t) { return String(t || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase(); }
  function fecha(d, o) { return new Date(d).toLocaleString('es-PE', Object.assign({ timeZone: 'America/Lima' }, o)); }
  function porc(l, ok) { return l.length ? Math.round(100 * l.filter(function (p) { return ok(p.f, p.c); }).length / l.length) : null; }
  function $(id) { return document.getElementById(id); }

  function preparar(datos) {
    actualizado = datos.actualizado;
    var lista = [];
    Object.keys(LIGAS).forEach(function (cod) {
      var liga = LIGAS[cod], block = datos[cod];
      if (!block) return;
      var partidos = block.matches && block.matches.matches;
      if (!partidos) return;
      var t = {};
      var eq = function (e) {
        var key = e.shortName || e.name;
        if (e.crest) crestMap[cod + '|' + key] = e.crest;
        return t[key] || (t[key] = { key: key, nombre: key, escudo: e.crest, liga: liga, cod: cod, jugados: [], prox: null });
      };
      partidos.slice().sort(function (a, b) { return a.utcDate.localeCompare(b.utcDate); }).forEach(function (p) {
        var h = eq(p.homeTeam), a = eq(p.awayTeam), r = p.score && p.score.fullTime;
        if (p.status === 'FINISHED' && r && r.home != null && r.away != null) {
          h.jugados.push({ f: r.home, c: r.away, casa: true, d: p.utcDate, rival: a.nombre, h: h.nombre, a: a.nombre, gh: r.home, ga: r.away, md: p.matchday });
          a.jugados.push({ f: r.away, c: r.home, casa: false, d: p.utcDate, rival: h.nombre, h: h.nombre, a: a.nombre, gh: r.home, ga: r.away, md: p.matchday });
        } else if (p.status !== 'FINISHED' && new Date(p.utcDate) > Date.now() - 36e5) {
          if (!h.prox) h.prox = { d: p.utcDate, rival: a.nombre, h: h.nombre, a: a.nombre, casa: true };
          if (!a.prox) a.prox = { d: p.utcDate, rival: h.nombre, h: h.nombre, a: a.nombre, casa: false };
        }
      });
      Object.keys(t).forEach(function (k) { lista.push(t[k]); });
    });
    return lista;
  }

  function prepararJugadores(jdata) {
    if (!jdata || !jdata.ligas) return;
    jugActualizado = jdata.actualizado;
    var out = [];
    Object.keys(jdata.ligas).forEach(function (cod) {
      var lg = jdata.ligas[cod];
      (lg.jugadores || []).forEach(function (p) {
        out.push(Object.assign({ cod: cod, liga: LIGAS[cod] || cod }, p));
      });
    });
    jugadoresDB = out;
  }

  function filas() {
    var mkt = MERCADOS[s.m] || MERCADOS.btts;
    var ok = mkt.ok, q = plano(s.q.trim());
    return equipos.map(function (e) {
      var base = e.jugados;
      if (mkt.scope === 'home') base = base.filter(function (p) { return p.casa; });
      if (mkt.scope === 'away') base = base.filter(function (p) { return !p.casa; });
      var ult = base.slice(-40);
      var racha = 0;
      for (var i = ult.length - 1; i >= 0 && ok(ult[i].f, ult[i].c); i--) racha++;
      var ac = ult.filter(function (p) { return ok(p.f, p.c); }).length;
      var pct = ult.length ? Math.round(100 * ac / ult.length) : 0;
      var l5 = ult.slice(-5);
      var pct5 = l5.length ? Math.round(100 * l5.filter(function (p) { return ok(p.f, p.c); }).length / l5.length) : pct;
      var locArr = e.jugados.slice(-40).filter(function (p) { return p.casa; });
      var visArr = e.jugados.slice(-40).filter(function (p) { return !p.casa; });
      var fair = pct > 0 ? (100 / pct).toFixed(2) : '—';
      return Object.assign({}, e, {
        ult: ult, racha: racha, total: ult.length, aciertos: ac, pct: pct,
        trend: pct5 > pct + 7 ? 'up' : (pct5 < pct - 7 ? 'dn' : ''),
        local: porc(locArr, ok), localN: locArr.length,
        visita: porc(visArr, ok), visitaN: visArr.length,
        fair: fair
      });
    }).filter(function (e) {
      return e.total && e.racha >= s.min && e.pct >= s.pct &&
        (s.liga === 'all' || e.cod === s.liga) &&
        (!q || plano(e.nombre + ' ' + e.liga).indexOf(q) !== -1);
    }).sort(function (a, b) {
      if (s.orden === 'nombre') return a.nombre.localeCompare(b.nombre, 'es');
      if (s.orden === 'pct') return b.pct - a.pct || b.racha - a.racha;
      if (s.orden === 'prox') {
        var da = a.prox ? new Date(a.prox.d).getTime() : 9e15;
        var db = b.prox ? new Date(b.prox.d).getTime() : 9e15;
        return da - db || b.racha - a.racha;
      }
      return b.racha - a.racha || b.pct - a.pct;
    });
  }

  function filasJugadores() {
    var mkt = J_MKTS.filter(function (x) { return x.k === jp.mkt; })[0] || J_MKTS[0];
    var q = plano(jp.q.trim());
    var out = [];
    jugadoresDB.forEach(function (p) {
      if (jp.liga !== 'all' && p.cod !== jp.liga) return;
      if (jp.mkt === 'sv' && p.p !== 'ARQ') return;
      if (q && plano(p.n + ' ' + p.t + ' ' + p.liga).indexOf(q) === -1) return;
      var win = (p.m || []).slice(-jp.ult);
      if (!win.length) return;
      var vals = win.map(mkt.fn);
      var racha = 0;
      for (var i = vals.length - 1; i >= 0 && vals[i] >= jp.line; i--) racha++;
      var hits = vals.filter(function (v) { return v >= jp.line; }).length;
      if (hits === 0 && racha === 0) return;
      var pct = Math.round(100 * hits / win.length);
      out.push({
        n: p.n, t: p.t, p: p.p, cod: p.cod, liga: p.liga, pj: p.pj, miss: p.miss,
        racha: racha, hits: hits, total: win.length, pct: pct, lastVals: vals.slice(-6)
      });
    });
    out.sort(function (a, b) {
      if (jp.orden === 'pct') return b.pct - a.pct || b.hits - a.hits || b.racha - a.racha;
      return b.racha - a.racha || b.pct - a.pct || b.hits - a.hits;
    });
    return out;
  }

  var CSS = [
    '#rachas{display:none;padding:38px 0 68px}#rachas.open{display:block}',
    '.rc-hero{display:flex;justify-content:space-between;align-items:flex-end;gap:16px;flex-wrap:wrap;margin-bottom:18px}',
    '.rc-hero h2{margin:0;font-size:clamp(1.8rem,3.8vw,2.4rem);letter-spacing:-.7px}',
    '.rc-live{display:inline-flex;align-items:center;gap:8px;font-size:.8rem;color:var(--mut);margin-top:6px}',
    '.rc-live i{width:8px;height:8px;border-radius:50%;background:var(--em);box-shadow:0 0 0 4px rgba(16,217,140,.18);display:inline-block}',
    '.rc-seg{display:inline-flex;gap:4px;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:4px}',
    '.rc-seg button{font:inherit;font-size:.86rem;font-weight:700;cursor:pointer;border:0;background:transparent;color:var(--mut);padding:9px 18px;border-radius:10px;display:inline-flex;align-items:center;gap:7px;transition:.15s}',
    '.rc-seg button span{font-size:.7rem;padding:2px 7px;border-radius:99px;background:var(--bg2);color:var(--mut)}',
    '.rc-seg button.on{background:#0a0a0b;color:#fff}',
    '.rc-seg button.on span{background:rgba(255,255,255,.16);color:#fff}',
    'html:not(.light) .rc-seg button.on{background:var(--em);color:#04150e}',
    'html:not(.light) .rc-seg button.on span{background:rgba(4,21,14,.18);color:#04150e}',

    /* KPI Strip moderno */
    '.rc-kpis{display:grid;grid-template-columns:repeat(4,1fr);gap:10px;margin-bottom:16px}',
    '.rc-kpi{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:13px 16px}',
    '.rc-kpi small{display:block;font-size:.69rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--mut);margin-bottom:4px}',
    '.rc-kpi strong{display:block;font-size:1.25rem;color:var(--tx);line-height:1.2;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}',
    '.rc-kpi.accent strong{color:var(--em)}',

    /* Quick Market Pills + Panel de Filtros moderno */
    '.rc-qmkts{display:flex;gap:7px;flex-wrap:wrap;margin-bottom:12px}',
    '.rc-qmkts button{font:inherit;font-size:.8rem;font-weight:700;cursor:pointer;background:var(--card);color:var(--tx);border:1px solid var(--line);border-radius:99px;padding:7px 14px;transition:.15s}',
    '.rc-qmkts button:hover{border-color:var(--em)}',
    '.rc-qmkts button.on{background:#0a0a0b;border-color:#0a0a0b;color:#fff}',
    'html:not(.light) .rc-qmkts button.on{background:var(--em);border-color:var(--em);color:#04150e}',

    '.rc-deck{background:var(--card);border:1px solid var(--line);border-radius:16px;padding:14px;margin-bottom:16px;display:grid;gap:10px}',
    '.rc-deck-top{display:grid;grid-template-columns:1.5fr 1fr 1fr;gap:8px}',
    '.rc-deck select.dark-sel{background:#0a0a0b;color:#fff;border:1px solid #262c2f;border-radius:11px;padding:11px 14px;font:inherit;font-weight:700;font-size:.88rem;width:100%;cursor:pointer}',
    '.rc-deck select.dark-sel option,.rc-deck select.dark-sel optgroup{background:#121619;color:#eef3f1}',
    '.rc-deck-bot{display:flex;align-items:center;justify-content:space-between;gap:10px;flex-wrap:wrap}',
    '.rc-pill-grp{display:flex;align-items:center;gap:5px;flex-wrap:wrap}',
    '.rc-pill-grp label{font-size:.73rem;font-weight:700;color:var(--mut);text-transform:uppercase;letter-spacing:.06em;margin-right:3px}',
    '.rc-pill-grp button{font:inherit;font-size:.76rem;font-weight:700;cursor:pointer;background:var(--bg2);color:var(--mut);border:1px solid var(--line);border-radius:8px;padding:5px 10px;transition:.12s}',
    '.rc-pill-grp button:hover{color:var(--tx);border-color:var(--em)}',
    '.rc-pill-grp button.on{background:var(--em);border-color:var(--em);color:#04150e}',
    '.rc-search{width:100%;padding:11px 14px;border-radius:11px;border:1px solid var(--line);background:var(--bg2);color:var(--tx);font:inherit;font-size:.9rem}',
    '.rc-search:focus{outline:none;border-color:var(--em)}',

    /* Tabla moderna con encabezado oscuro y filas-tarjeta elevadas */
    '.rc-tbl-wrap{overflow-x:auto;padding-bottom:6px}',
    '.rc-tbl{width:100%;border-collapse:separate;border-spacing:0 8px;min-width:780px}',
    '.rc-tbl thead tr{background:#0a0a0b}',
    '.rc-tbl thead th{background:#0a0a0b;color:#e5ece9;font-size:.69rem;font-weight:700;text-transform:uppercase;letter-spacing:.06em;padding:12px 9px;border:0;white-space:nowrap}',
    '.rc-tbl thead th:first-child{border-radius:12px 0 0 12px;padding-left:14px}',
    '.rc-tbl thead th:last-child{border-radius:0 12px 12px 0;padding-right:14px}',
    '.rc-tbl tbody tr.rc-row td{background:var(--card);border-top:1px solid var(--line);border-bottom:1px solid var(--line);padding:10px 9px;vertical-align:middle;white-space:nowrap}',
    '.rc-tbl tbody tr.rc-row td:first-child{border-left:4px solid var(--em);border-radius:12px 0 0 12px;padding-left:12px;font-weight:800;color:var(--em);font-family:ui-monospace,Consolas,monospace}',
    '.rc-tbl tbody tr.rc-row.warm td:first-child{border-left-color:var(--am);color:var(--am)}',
    '.rc-tbl tbody tr.rc-row td:last-child{border-right:1px solid var(--line);border-radius:0 12px 12px 0;padding-right:12px}',
    '.rc-tbl tbody tr.rc-row:hover td{border-color:var(--em)}',
    '.rc-eq{display:flex;align-items:center;gap:9px;cursor:pointer}',
    '.rc-eq img{width:26px;height:26px;object-fit:contain;flex-shrink:0}',
    '.rc-eq strong{display:block;font-size:.88rem;color:var(--tx);max-width:140px;overflow:hidden;text-overflow:ellipsis}',
    '.rc-eq:hover strong{color:var(--em)}',
    '.rc-eq small{display:block;font-size:.72rem;color:var(--mut)}',

    '.rc-pct-cell{min-width:88px}',
    '.rc-pct-top{display:flex;align-items:baseline;gap:4px}',
    '.rc-pct-val{font-size:1.02rem;font-weight:800;font-family:ui-monospace,Consolas,monospace}',
    '.rc-pct-val.hi{color:#10d98c}.rc-pct-val.md{color:#f59e0b}.rc-pct-val.lo{color:var(--mut)}',
    'html.light .rc-pct-val.hi{color:#059669}html.light .rc-pct-val.md{color:#d97706}',
    '.rc-tr{font-size:.76rem;font-weight:800}.rc-tr.up{color:#3b82f6}.rc-tr.dn{color:#ef4444}',
    '.rc-pbar{height:4px;border-radius:99px;background:var(--bg2);overflow:hidden;margin:4px 0 2px;width:68px}',
    '.rc-pbar i{display:block;height:100%;border-radius:99px;background:var(--em)}',
    '.rc-pbar i.md{background:#f59e0b}',
    '.rc-pct-sub{font-size:.68rem;color:var(--mut);font-family:ui-monospace,Consolas,monospace}',

    '.rc-streak-box{text-align:center}',
    '.rc-streak-pill{display:inline-flex;align-items:center;gap:3px;background:rgba(16,217,140,.14);color:var(--em);border:1px solid rgba(16,217,140,.35);border-radius:10px;padding:3px 10px;font-size:.98rem;font-weight:800;font-family:ui-monospace,Consolas,monospace}',
    '.rc-streak-pill.warm{background:rgba(245,184,46,.14);color:var(--am);border-color:rgba(245,184,46,.35)}',
    '.rc-streak-box small{display:block;font-size:.66rem;color:var(--mut);margin-top:2px}',

    '.rc-lv{font-size:.76rem;line-height:1.5;font-family:ui-monospace,Consolas,monospace}',
    '.rc-lv b{color:var(--tx)}.rc-lv span{color:var(--mut);font-size:.68rem}',
    '.rc-exp-btn{font:inherit;font-size:.7rem;font-weight:700;cursor:pointer;background:var(--bg2);color:var(--tx);border:1px solid var(--line);border-radius:8px;padding:5px 9px;transition:.12s}',
    '.rc-exp-btn:hover,.rc-exp-btn.on{background:rgba(16,217,140,.12);border-color:var(--em);color:var(--em)}',
    '.rc-prox{cursor:pointer;font-size:.82rem}.rc-prox:hover b{color:var(--em)}',
    '.rc-prox-tag{display:inline-block;font-size:.6rem;font-weight:800;padding:1px 5px;border-radius:5px;background:rgba(16,217,140,.14);color:var(--em);margin-right:4px;letter-spacing:.04em}',
    '.rc-fair-pill{display:inline-flex;flex-direction:column;align-items:center;background:var(--bg2);border:1px solid var(--line);border-radius:8px;padding:3px 8px;font-family:ui-monospace,Consolas,monospace}',
    '.rc-fair-pill small{font-size:.58rem;color:var(--mut);letter-spacing:.08em}',
    '.rc-fair-pill b{font-size:.86rem;color:var(--am)}',

    '.rc-hist td{background:var(--bg2)!important;border:1px solid var(--line)!important;border-radius:12px;padding:14px!important;white-space:normal!important}',
    '.rc-hgrid{display:grid;grid-template-columns:repeat(auto-fill,minmax(215px,1fr));gap:7px}',
    '.rc-hitem{display:flex;justify-content:space-between;align-items:center;gap:8px;background:var(--card);border:1px solid var(--line);border-left:3px solid var(--line);border-radius:9px;padding:7px 10px;font-size:.78rem}',
    '.rc-hitem.ok{border-left-color:var(--em)}.rc-hitem.no{border-left-color:#ef4444}',
    '.rc-hitem .ok{color:var(--em);font-weight:800}.rc-hitem .no{color:#ef4444;font-weight:800}',

    /* Rachas de Jugadores: Dark Hero Card + Player List estilo DashFut */
    '.rj-hero{background:#0b0e11;color:#fff;border:1px solid #22272c;border-radius:20px;padding:24px 22px;margin-bottom:18px}',
    '.rj-badge{display:inline-flex;align-items:center;gap:6px;font-family:ui-monospace,Consolas,monospace;font-size:.68rem;font-weight:800;letter-spacing:.12em;color:#f87171;border:1px solid rgba(220,38,38,.55);background:rgba(220,38,38,.12);padding:4px 11px;border-radius:99px;margin-bottom:10px}',
    '.rj-hero h3{margin:0 0 6px;font-size:clamp(1.35rem,3vw,1.8rem);color:#fff}',
    '.rj-hero p{margin:0 0 18px;color:#9ca8a3;font-size:.88rem}',
    '.rj-panel{background:#14191e;border:1px solid #242c33;border-radius:14px;padding:14px;display:grid;gap:12px}',
    '.rj-row1{display:grid;grid-template-columns:1fr auto;gap:10px;align-items:end}',
    '.rj-lbl{display:block;font-family:ui-monospace,Consolas,monospace;font-size:.66rem;letter-spacing:.12em;color:#9ca8a3;text-transform:uppercase;margin-bottom:5px}',
    '.rj-sel-w{width:100%;font:inherit;font-weight:700;font-size:.94rem;background:#fff;color:#0a0a0b;border:0;border-radius:11px;padding:11px 14px;cursor:pointer}',
    '.rj-step{display:inline-flex;align-items:center;gap:10px;background:#fff;color:#0a0a0b;border-radius:11px;padding:5px 8px;height:43px}',
    '.rj-step button{width:30px;height:30px;border-radius:8px;border:1px solid #e5e7eb;background:#f3f4f6;color:#0a0a0b;font-weight:800;font-size:1rem;cursor:pointer}',
    '.rj-step b{min-width:30px;text-align:center;font-size:.95rem;font-weight:800}',
    '.rj-row2{display:grid;grid-template-columns:auto auto 1fr;gap:12px;align-items:end}',
    '.rj-pills{display:inline-flex;gap:4px;background:#0b0e11;border:1px solid #252d33;border-radius:10px;padding:4px}',
    '.rj-pills button{font:inherit;font-size:.8rem;font-weight:700;cursor:pointer;border:0;background:transparent;color:#9ca8a3;padding:7px 13px;border-radius:7px}',
    '.rj-pills button.on{background:#fff;color:#0a0a0b}',
    '.rj-sel-d{width:100%;font:inherit;font-size:.86rem;background:#0b0e11;color:#fff;border:1px solid #2a333b;border-radius:10px;padding:10px 12px}',
    '.rj-search{width:100%;font:inherit;font-size:.88rem;background:#0b0e11;color:#fff;border:1px solid #2a333b;border-radius:10px;padding:10px 14px}',

    '.rj-card{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden}',
    '.rj-subhd{display:flex;justify-content:space-between;align-items:center;padding:13px 18px;border-bottom:1px solid var(--line);font-family:ui-monospace,Consolas,monospace;font-size:.74rem;letter-spacing:.1em;color:var(--mut)}',
    '.rj-subhd strong{color:var(--tx);display:inline-flex;align-items:center;gap:8px}',
    '.rj-subhd strong i{width:8px;height:8px;border-radius:50%;background:#dc2626;display:inline-block}',
    '.rj-item{display:flex;align-items:center;justify-content:space-between;gap:14px;padding:14px 18px;border-bottom:1px solid var(--line);transition:.12s}',
    '.rj-item:last-child{border-bottom:0}',
    '.rj-item:hover{background:var(--bg2)}',
    '.rj-left{display:flex;align-items:center;gap:12px;min-width:0;flex:1}',
    '.rj-rank{font-family:ui-monospace,Consolas,monospace;font-weight:800;font-size:.9rem;color:var(--mut);min-width:24px;text-align:center}',
    '.rj-ava{width:40px;height:40px;border-radius:50%;background:var(--bg2);border:1px solid var(--line);display:grid;place-items:center;font-weight:800;font-size:.72rem;color:var(--tx);flex-shrink:0}',
    '.rj-info{min-width:0;flex:1}',
    '.rj-name{display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:3px}',
    '.rj-name b{font-size:.95rem;color:var(--tx)}',
    '.rj-pos{font-size:.66rem;font-weight:800;padding:2px 7px;border-radius:6px;background:var(--bg2);border:1px solid var(--line);color:var(--mut)}',
    '.rj-club{display:flex;align-items:center;gap:6px;font-size:.78rem;color:var(--mut);flex-wrap:wrap}',
    '.rj-club img{width:16px;height:16px;object-fit:contain}',
    '.rj-miss{font-size:.68rem;font-weight:700;color:#d97706;background:rgba(245,158,11,.14);padding:2px 7px;border-radius:6px}',
    '.rj-bar-row{display:flex;align-items:center;gap:10px;margin-top:7px;flex-wrap:wrap}',
    '.rj-bar{height:5px;border-radius:99px;background:var(--bg2);overflow:hidden;width:130px;flex-shrink:0}',
    '.rj-bar i{display:block;height:100%;border-radius:99px;background:#16a34a}',
    '.rj-bar-txt{font-size:.74rem;font-family:ui-monospace,Consolas,monospace;color:var(--mut)}',
    '.rj-dots{display:inline-flex;gap:3px}',
    '.rj-dots span{font-family:ui-monospace,Consolas,monospace;font-size:.65rem;font-weight:700;padding:1px 5px;border-radius:4px;background:var(--bg2);color:var(--mut)}',
    '.rj-dots span.hit{background:rgba(22,163,74,.18);color:#16a34a}',
    '.rj-right{text-align:right;flex-shrink:0}',
    '.rj-right strong{display:block;font-size:1.55rem;line-height:1;color:var(--tx);font-weight:800}',
    '.rj-right small{display:block;font-size:.7rem;color:var(--mut);margin:2px 0 3px}',
    '.rj-right b{font-size:.82rem;color:#16a34a;font-weight:800}',
    'html:not(.light) .rj-right b,html:not(.light) .rj-dots span.hit{color:#10d98c}',

    '@media(max-width:860px){.rc-kpis{grid-template-columns:repeat(2,1fr)}.rc-deck-top,.rj-row1,.rj-row2{grid-template-columns:1fr}}'
  ].join('\n');

  document.head.insertAdjacentHTML('beforeend', '<style>' + CSS + '</style>');

  var marketOpts = GRUPOS.map(function (gr) {
    return '<optgroup label="' + esc(gr.g) + '">' +
      gr.items.map(function (it) { return '<option value="' + it.k + '"' + (it.k === s.m ? ' selected' : '') + '>' + esc(it.n) + '</option>'; }).join('') +
    '</optgroup>';
  }).join('');

  var ligaOpts = '<option value="all">🌎 Todas las ligas (8)</option>' +
    Object.keys(LIGAS).map(function (k) { return '<option value="' + k + '">' + esc(LIGAS[k]) + '</option>'; }).join('');

  var jMktOpts = J_MKTS.map(function (x) { return '<option value="' + x.k + '">' + esc(x.n) + '</option>'; }).join('');

  var sec = document.createElement('section');
  sec.id = 'rachas';
  sec.innerHTML =
    '<div class="wrap">' +
      '<div class="rc-hero">' +
        '<div><h2>Rachas</h2><div class="rc-live" id="rcAct"><i></i>8 competiciones en vivo</div></div>' +
        '<div class="rc-seg" id="rcMode">' +
          '<button type="button" data-rmode="equipos" class="on">🏟️ Equipos <span id="rcEqCnt">0</span></button>' +
          '<button type="button" data-rmode="jugadores">🔥 Jugadores <span id="rcJugCnt">0</span></button>' +
        '</div>' +
      '</div>' +

      '<div id="rcEqWrap">' +
        '<div class="rc-kpis" id="rcKpis"></div>' +
        '<div class="rc-qmkts" id="rcQmkt">' + QUICK_MKTS.map(function (q) { return '<button type="button" data-qm="' + q[0] + '"' + (q[0] === s.m ? ' class="on"' : '') + '>' + q[1] + '</button>'; }).join('') + '</div>' +
        '<div class="rc-deck">' +
          '<div class="rc-deck-top">' +
            '<select id="rcM" data-k="m" class="dark-sel" aria-label="Mercado">' + marketOpts + '</select>' +
            '<select id="rcL" data-k="liga" class="dark-sel" aria-label="Liga">' + ligaOpts + '</select>' +
            '<select id="rcO" data-k="orden" class="dark-sel" aria-label="Orden">' +
              '<option value="racha">📈 Orden: Racha activa</option>' +
              '<option value="pct">🎯 Orden: % Acierto</option>' +
              '<option value="prox">⚽ Próx. partido (HOY primero)</option>' +
              '<option value="nombre">🔤 Orden: Equipo A-Z</option>' +
            '</select>' +
          '</div>' +
          '<div class="rc-deck-bot">' +
            '<div class="rc-pill-grp" id="rcMinPills"><label>🔥 Racha:</label>' +
              [[1, 'Todos'], [3, '3+'], [5, '5+'], [8, '8+'], [10, '10+']].map(function (x) { return '<button type="button" data-rmin="' + x[0] + '"' + (s.min === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') +
            '</div>' +
            '<div class="rc-pill-grp" id="rcPctPills"><label>🎯 Acierto:</label>' +
              [[0, 'Todos'], [50, '50%+'], [60, '60%+'], [70, '70%+'], [80, '80%+']].map(function (x) { return '<button type="button" data-rpct="' + x[0] + '"' + (s.pct === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('') +
            '</div>' +
          '</div>' +
          '<input id="rcQ" class="rc-search" type="search" placeholder="🔍 Buscar equipo o competición..." aria-label="Buscar equipo o liga">' +
        '</div>' +
        '<div class="rc-tbl-wrap"><table class="rc-tbl"><thead><tr>' +
          '<th>#</th><th>Equipo</th><th id="rcCol">BTTS %</th><th style="text-align:center">Racha activa</th><th>Local / Visita</th><th>Partidos</th><th>Próx. partido</th><th style="text-align:center" title="Cuota justa = 100 / % acierto">Cuota justa</th>' +
        '</tr></thead><tbody id="rcB"></tbody></table></div>' +
      '</div>' +

      '<div id="rcJugWrap" style="display:none">' +
        '<div class="rj-hero">' +
          '<span class="rj-badge">● BASE DE DATOS REAL · JUGADORES</span>' +
          '<h3>Rachas de jugadores</h3>' +
          '<p>Seguimiento partido a partido en Premier League, LaLiga, Serie A, Ligue 1, Bundesliga, Champions, Europa y Conference League.</p>' +
          '<div class="rj-panel">' +
            '<div class="rj-row1">' +
              '<div><span class="rj-lbl">MERCADO</span><select id="rjMkt" class="rj-sel-w">' + jMktOpts + '</select></div>' +
              '<div><span class="rj-lbl">LÍNEA</span><div class="rj-step"><button type="button" id="rjMinDn">−</button><b id="rjMinVal">1+</b><button type="button" id="rjMinUp">+</button></div></div>' +
            '</div>' +
            '<div class="rj-row2">' +
              '<div><span class="rj-lbl">ORDENAR POR</span><div class="rj-pills" id="rjOrdPills"><button type="button" data-rjord="racha" class="on">🔥 Racha</button><button type="button" data-rjord="pct">% acierto</button></div></div>' +
              '<div><span class="rj-lbl">ÚLTIMOS</span><div class="rj-pills" id="rjUltPills"><button type="button" data-rjult="5">5</button><button type="button" data-rjult="10" class="on">10</button><button type="button" data-rjult="20">20</button></div></div>' +
              '<div><span class="rj-lbl">LIGA DEL JUGADOR</span><select id="rjLg" class="rj-sel-d">' + ligaOpts + '</select></div>' +
            '</div>' +
            '<input id="rjQ" class="rj-search" type="search" placeholder="🔍 Buscar jugador o equipo...">' +
          '</div>' +
        '</div>' +
        '<div class="rj-card">' +
          '<div class="rj-subhd"><strong id="rjSubTitle"><i></i>AL ARCO 1+ · RACHA ACTUAL</strong><span id="rjSubCnt">0 jugadores</span></div>' +
          '<div id="rjList"></div>' +
        '</div>' +
      '</div>' +
    '</div>';

  var ancla = document.getElementById('ligas');
  if (!ancla) return;
  ancla.before(sec);

  var pc = function (v) { return v === null ? '—' : v + '%'; };

  function pintarEquipos() {
    var l = filas();
    var mkt = MERCADOS[s.m] || MERCADOS.btts;
    $('rcCol').textContent = mkt.c + ' %';
    if ($('rcEqCnt')) $('rcEqCnt').textContent = equipos.length;

    var hot5 = l.filter(function (e) { return e.racha >= 5; }).length;
    var bestR = l.slice().sort(function (a, b) { return b.racha - a.racha; })[0];
    var bestP = l.slice().sort(function (a, b) { return b.pct - a.pct; })[0];
    $('rcKpis').innerHTML =
      '<div class="rc-kpi"><small>Equipos filtrados</small><strong>' + l.length + ' clubes</strong></div>' +
      '<div class="rc-kpi accent"><small>Mayor racha activa</small><strong>' + (bestR ? ('🔥 ' + bestR.racha + ' · ' + esc(bestR.nombre)) : '—') + '</strong></div>' +
      '<div class="rc-kpi"><small>Rachas calientes (5+)</small><strong>' + hot5 + ' equipos</strong></div>' +
      '<div class="rc-kpi accent"><small>Mejor % acierto</small><strong>' + (bestP ? (bestP.pct + '% · ' + esc(bestP.nombre)) : '—') + '</strong></div>';

    $('rcQmkt').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.qm === s.m); });
    $('rcMinPills').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', Number(b.dataset.rmin) === s.min); });
    $('rcPctPills').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', Number(b.dataset.rpct) === s.pct); });

    $('rcB').innerHTML = l.map(function (e, i) {
      var rkId = e.cod + '|' + e.key;
      var isExp = !!s.expanded[rkId];
      var isHot = e.racha >= 3;
      var pctCls = e.pct >= 70 ? 'hi' : (e.pct >= 50 ? 'md' : 'lo');
      var trHtml = e.trend === 'up' ? '<span class="rc-tr up" title="Al alza en últimos 5">↑</span>' : (e.trend === 'dn' ? '<span class="rc-tr dn" title="A la baja en últimos 5">↓</span>' : '');
      var alignGood = e.prox && ((e.prox.casa && e.local >= 60) || (!e.prox.casa && e.visita >= 60));

      var mainRow = '<tr class="rc-row' + (isHot ? '' : ' warm') + '">' +
        '<td>#' + (i + 1) + '</td>' +
        '<td><div class="rc-eq" data-rc-team="' + esc(e.key) + '" data-rc-lg="' + esc(e.cod) + '">' +
          (e.escudo ? '<img src="' + esc(e.escudo) + '" alt="" loading="lazy" onerror="this.remove()">' : '') +
          '<div><strong>' + esc(e.nombre) + '</strong><small>' + esc(e.liga) + '</small></div>' +
        '</div></td>' +
        '<td class="rc-pct-cell"><div class="rc-pct-top"><span class="rc-pct-val ' + pctCls + '">' + e.pct + '%</span>' + trHtml + '</div><div class="rc-pbar"><i class="' + (pctCls === 'md' ? 'md' : '') + '" style="width:' + e.pct + '%"></i></div><div class="rc-pct-sub">' + e.aciertos + '/' + e.total + ' partidos</div></td>' +
        '<td class="rc-streak-box"><span class="rc-streak-pill' + (e.racha >= 4 ? '' : ' warm') + '">🔥 ' + e.racha + '</span><small>seguidos</small></td>' +
        '<td class="rc-lv"><div>🏠 <b>' + pc(e.local) + '</b> <span>' + e.localN + 'p</span></div><div>✈️ <b>' + pc(e.visita) + '</b> <span>' + e.visitaN + 'p</span></div></td>' +
        '<td><button type="button" class="rc-exp-btn' + (isExp ? ' on' : '') + '" data-rcexp="' + esc(rkId) + '">' + (isExp ? '▼ CERRAR' : '▶ VER') + '</button></td>' +
        '<td>' + (e.prox
          ? '<div class="rc-prox" data-m-lg="' + esc(e.cod) + '" data-m-h="' + esc(e.prox.h) + '" data-m-a="' + esc(e.prox.a) + '" data-m-d="' + esc(e.prox.d) + '">' +
              '<div>' + (alignGood ? '<span class="rc-prox-tag">' + (e.prox.casa ? 'LOCAL ✓' : 'VISITA ✓') + '</span>' : '') + '<b>' + (e.prox.casa ? 'vs ' : '@ ') + esc(e.prox.rival) + '</b></div>' +
              '<small style="color:var(--mut);font-size:.74rem">' + esc(fecha(e.prox.d, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })) + '</small></div>'
          : '<span style="color:var(--mut);font-size:.78rem">PENDIENTE</span>') + '</td>' +
        '<td style="text-align:center"><span class="rc-fair-pill"><small>JUSTA</small><b>' + e.fair + '</b></span></td>' +
      '</tr>';

      if (!isExp) return mainRow;
      var histHtml = e.ult.slice().reverse().map(function (p) {
        var hit = mkt.ok(p.f, p.c);
        return '<div class="rc-hitem ' + (hit ? 'ok' : 'no') + '"><span>' + esc(fecha(p.d, { day: '2-digit', month: '2-digit' })) + ' · ' + (p.casa ? 'L ' : 'V ') + esc(p.rival) + '</span><b>' + p.gh + '–' + p.ga + '</b><span class="' + (hit ? 'ok' : 'no') + '">' + (hit ? '✓' : '✕') + '</span></div>';
      }).join('');
      return mainRow + '<tr class="rc-hist"><td colspan="8"><div class="rc-hgrid">' + histHtml + '</div></td></tr>';
    }).join('') || '<tr class="rc-row"><td colspan="8" style="text-align:center;color:var(--mut);border-radius:12px">Ningún equipo cumple estos filtros.</td></tr>';
  }

  function pintarJugadores() {
    var mkt = J_MKTS.filter(function (x) { return x.k === jp.mkt; })[0] || J_MKTS[0];
    $('rjMinVal').textContent = jp.line + '+';
    $('rjSubTitle').innerHTML = '<i></i>' + esc(mkt.lbl) + ' ' + jp.line + '+ · RACHA ACTUAL (ÚLT. ' + jp.ult + ')';
    $('rjOrdPills').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', b.dataset.rjord === jp.orden); });
    $('rjUltPills').querySelectorAll('button').forEach(function (b) { b.classList.toggle('on', Number(b.dataset.rjult) === jp.ult); });
    if ($('rcJugCnt')) $('rcJugCnt').textContent = jugadoresDB.length;

    if (!jugadoresDB.length) {
      $('rjSubCnt').textContent = '';
      $('rjList').innerHTML = '<div style="padding:18px"><div class="pm-skel"></div></div>';
      return;
    }

    var list = filasJugadores();
    $('rjSubCnt').textContent = list.length + ' de ' + jugadoresDB.length + ' jugadores';
    $('rjList').innerHTML = list.slice(0, 80).map(function (p, i) {
      var cr = crestMap[p.cod + '|' + p.t] || '';
      var initials = p.n.split(' ').map(function (w) { return w[0]; }).join('').slice(0, 2).toUpperCase();
      return '<div class="rj-item">' +
        '<div class="rj-left">' +
          '<span class="rj-rank">' + (i + 1) + '</span>' +
          '<span class="rj-ava">' + esc(initials) + '</span>' +
          '<div class="rj-info">' +
            '<div class="rj-name"><b>' + esc(p.n) + '</b><span class="rj-pos">' + esc(p.p) + '</span>' + (p.miss ? '<span class="rj-miss">⚠️ NO JUGÓ EL ÚLTIMO PARTIDO</span>' : '') + '</div>' +
            '<div class="rj-club" style="cursor:pointer" data-rc-team="' + esc(p.t) + '" data-rc-lg="' + esc(p.cod) + '">' + (cr ? '<img src="' + esc(cr) + '" alt="" onerror="this.remove()">' : '') + '<span>' + esc(p.t) + ' · ' + esc(p.liga) + ' (' + p.pj + ' PJ)</span></div>' +
            '<div class="rj-bar-row">' +
              '<div class="rj-bar"><i style="width:' + p.pct + '%"></i></div>' +
              '<span class="rj-bar-txt">' + p.hits + ' de ' + p.total + '</span>' +
              '<div class="rj-dots" title="Últimos partidos">' + p.lastVals.map(function (v) { return '<span class="' + (v >= jp.line ? 'hit' : '') + '">' + v + '</span>'; }).join('') + '</div>' +
            '</div>' +
          '</div>' +
        '</div>' +
        '<div class="rj-right"><strong>' + p.racha + '</strong><small>partidos seguidos</small><b>' + p.pct + '% de acierto</b></div>' +
      '</div>';
    }).join('') || '<div style="padding:28px;text-align:center;color:var(--mut)">Ningún jugador cumple esta línea y filtro. Prueba bajar la línea a 1+ o cambiar de liga.</div>';
  }

  function pintar() {
    $('rcEqWrap').style.display = s.mode === 'equipos' ? '' : 'none';
    $('rcJugWrap').style.display = s.mode === 'jugadores' ? '' : 'none';
    sec.querySelectorAll('#rcMode button').forEach(function (b) { b.classList.toggle('on', b.dataset.rmode === s.mode); });
    if (s.mode === 'equipos') pintarEquipos();
    else pintarJugadores();
  }

  sec.addEventListener('click', function (e) {
    var mb = e.target.closest('[data-rmode]');
    if (mb) { s.mode = mb.dataset.rmode; pintar(); return; }
    var qm = e.target.closest('[data-qm]');
    if (qm) { s.m = qm.dataset.qm; $('rcM').value = s.m; pintarEquipos(); return; }
    var rmin = e.target.closest('[data-rmin]');
    if (rmin) { s.min = Number(rmin.dataset.rmin); pintarEquipos(); return; }
    var rpct = e.target.closest('[data-rpct]');
    if (rpct) { s.pct = Number(rpct.dataset.rpct); pintarEquipos(); return; }
    var exp = e.target.closest('[data-rcexp]');
    if (exp) { var id = exp.dataset.rcexp; s.expanded[id] = !s.expanded[id]; pintarEquipos(); return; }
    var tm = e.target.closest('[data-rc-team]');
    if (tm) { document.dispatchEvent(new CustomEvent('pm:openteam', { detail: { lg: tm.dataset.rcLg, team: tm.dataset.rcTeam } })); return; }
    var pm = e.target.closest('[data-m-lg]');
    if (pm) { document.dispatchEvent(new CustomEvent('pm:openmatch', { detail: { lg: pm.dataset.mLg, h: pm.dataset.mH, a: pm.dataset.mA, d: pm.dataset.mD } })); return; }
    if (e.target.id === 'rjMinDn') { jp.line = Math.max(1, jp.line - 1); pintarJugadores(); return; }
    if (e.target.id === 'rjMinUp') { jp.line = Math.min(15, jp.line + 1); pintarJugadores(); return; }
    var rjo = e.target.closest('[data-rjord]');
    if (rjo) { jp.orden = rjo.dataset.rjord; pintarJugadores(); return; }
    var rju = e.target.closest('[data-rjult]');
    if (rju) { jp.ult = Number(rju.dataset.rjult); pintarJugadores(); return; }
  });

  sec.addEventListener('input', function (e) {
    if (e.target.id === 'rcQ') { s.q = e.target.value; pintarEquipos(); return; }
    if (e.target.id === 'rjQ') { jp.q = e.target.value; pintarJugadores(); }
  });
  sec.addEventListener('change', function (e) {
    if (e.target.dataset.k) {
      s[e.target.dataset.k] = e.target.value;
      pintarEquipos();
      return;
    }
    if (e.target.id === 'rjMkt') {
      jp.mkt = e.target.value;
      var def = J_MKTS.filter(function (x) { return x.k === jp.mkt; })[0];
      if (def) jp.line = def.defLine;
      pintarJugadores();
    }
    if (e.target.id === 'rjLg') { jp.liga = e.target.value; pintarJugadores(); }
  });

  function vista() {
    var h = location.hash;
    var on = h === '#rachas' || h === '#rachas-jugadores';
    if (h === '#rachas-jugadores') s.mode = 'jugadores';
    else if (h === '#rachas') s.mode = 'equipos';
    sec.classList.toggle('open', on);
    if (on) { document.body.classList.add('view-sec'); pintar(); sec.scrollIntoView(); }
  }
  window.addEventListener('hashchange', vista);
  vista();

  fetch('datos_ligas.json', { cache: 'no-cache' })
    .then(function (r) { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then(function (d) {
      equipos = preparar(d);
      $('rcAct').innerHTML = '<i></i>Actualizado: ' + esc(fecha(actualizado, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })) + ' hora Lima · 8 competiciones';
      pintar();
    })
    .catch(function () {});

  function onJugData() {
    if (window.PMJ) {
      prepararJugadores(window.PMJ);
      if ($('rcJugCnt')) $('rcJugCnt').textContent = jugadoresDB.length;
      if (s.mode === 'jugadores') pintarJugadores();
    }
  }
  document.addEventListener('pmjugadores', onJugData);
  if (window.PMJ) onJugData();
})();
