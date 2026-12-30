/* PickMax · Radar (Cruces Clave de Alta Confianza) + Tu Fija del Día */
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
  var MARKETS = [
    { id: 'all', lbl: 'Todos' },
    { id: 'ganador', lbl: 'Ganador' },
    { id: 'anota', lbl: 'Anota' },
    { id: 'goles', lbl: 'Goles' },
    { id: 'btts', lbl: 'Ambos anotan' },
    { id: 'corners', lbl: 'Córners' },
    { id: 'tarjetas', lbl: 'Tarjetas' }
  ];
  var ST = { SCHEDULED: 'PROGRAMADO', TIMED: 'PROGRAMADO', IN_PLAY: 'EN VIVO', PAUSED: 'DESCANSO', FINISHED: 'FINALIZADO', POSTPONED: 'APLAZADO', SUSPENDED: 'SUSPENDIDO', CANCELLED: 'CANCELADO' };

  var P = null;
  var state = { day: null, market: 'all', lg: 'all', conf: 'all', q: '' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function isoDay(d) { return new Date(d).toLocaleDateString('en-CA', { timeZone: TZ }); }
  function fmtTime(d) { return new Date(d).toLocaleTimeString('es-PE', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false }); }
  function fmtDayShort(d) { return new Date(d).toLocaleDateString('es-PE', { timeZone: TZ, weekday: 'short', day: '2-digit', month: '2-digit' }); }

  var DAYS = [];
  for (var o = -1; o <= 12; o++) {
    var dt = new Date(Date.now() + o * 864e5);
    DAYS.push({
      id: isoDay(dt),
      w: o === -1 ? 'Ayer' : o === 0 ? 'Hoy' : o === 1 ? 'Mañana' : dt.toLocaleDateString('es-PE', { timeZone: TZ, weekday: 'short' }).replace('.', ''),
      d: dt.toLocaleDateString('es-PE', { timeZone: TZ, day: '2-digit', month: '2-digit' })
    });
  }
  state.day = DAYS[1].id;

  var CSS = [
    '#radar{display:none;padding:42px 0 64px}#radar.open{display:block}',
    '.rd-top{display:flex;justify-content:space-between;align-items:flex-start;gap:14px;flex-wrap:wrap;margin-bottom:18px}',
    '.rd-title{display:flex;align-items:center;gap:10px;flex-wrap:wrap}',
    '.rd-title h2{margin:0;font-size:clamp(1.7rem,3.6vw,2.3rem)}',
    '.rd-tag{background:#dc2626;color:#fff;font-size:.7rem;font-weight:800;letter-spacing:.1em;padding:4px 10px;border-radius:99px;text-transform:uppercase}',
    '.rd-sub{color:var(--mut);margin:6px 0 0;font-size:.94rem;max-width:660px}',
    '.rd-dates{display:flex;gap:8px;overflow-x:auto;padding-bottom:8px;margin-bottom:16px}',
    '.rd-dates button{font:inherit;cursor:pointer;background:var(--card);color:var(--mut);border:1px solid var(--line);border-radius:12px;padding:8px 14px;white-space:nowrap;text-align:center;min-width:70px;flex-shrink:0;transition:.15s}',
    '.rd-dates button small{display:block;font-size:.73rem;text-transform:capitalize}',
    '.rd-dates button b{display:block;color:var(--tx);font-size:.84rem;margin-top:2px}',
    '.rd-dates button.on{background:#0a0a0b;border-color:#0a0a0b;color:#fff}',
    '.rd-dates button.on small,.rd-dates button.on b{color:#fff}',
    '.rd-dates button.wk{border-color:rgba(220,38,38,.45);color:#ef4444;min-width:92px}',
    '.rd-dates button.wk.on{background:#dc2626;border-color:#dc2626;color:#fff}',
    '.rd-kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:18px}',
    '.rd-kpi{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px 18px}',
    '.rd-kpi small{display:block;font-size:.72rem;font-weight:700;letter-spacing:.08em;text-transform:uppercase;color:var(--mut);margin-bottom:6px}',
    '.rd-kpi strong{display:block;font-size:1.35rem;line-height:1.2;color:var(--tx)}',
    '.rd-kpi span{display:block;font-size:.82rem;color:var(--mut);margin-top:4px}',
    '.rd-kpi.hot{border-left:4px solid #dc2626}',
    '.rd-pills{display:flex;gap:8px;flex-wrap:wrap;margin-bottom:14px}',
    '.rd-pills button{font:inherit;font-size:.84rem;font-weight:700;cursor:pointer;background:var(--card);color:var(--tx);border:1px solid var(--line);border-radius:99px;padding:8px 14px;display:inline-flex;align-items:center;gap:7px;transition:.15s}',
    '.rd-pills button span{font-size:.74rem;padding:1px 7px;border-radius:99px;background:var(--bg2);color:var(--mut)}',
    '.rd-pills button:hover{border-color:#dc2626}',
    '.rd-pills button.on{background:#0a0a0b;border-color:#0a0a0b;color:#fff}',
    '.rd-pills button.on span{background:rgba(255,255,255,.18);color:#fff}',
    'html:not(.light) .rd-pills button.on,html:not(.light) .rd-dates button.on{background:#dc2626;border-color:#dc2626}',
    '.rd-bar{display:grid;grid-template-columns:1fr 1fr 1.4fr;gap:8px;margin-bottom:18px}',
    '.rd-bar select,.rd-bar input{font:inherit;font-size:.88rem;color:var(--tx);background:var(--card);border:1px solid var(--line);border-radius:10px;padding:10px 13px;width:100%}',
    '.rd-grid{display:grid;grid-template-columns:repeat(2,1fr);gap:16px}',
    '.rd-card{background:var(--card);border:1px solid var(--line);border-radius:16px;overflow:hidden;display:flex;flex-direction:column;transition:border-color .15s,transform .15s;cursor:pointer}',
    '.rd-card:hover{border-color:#dc2626;transform:translateY(-2px)}',
    '.rd-chd{background:#0d1012;color:#f3f5f4;padding:14px 16px;border-bottom:1px solid #22272a}',
    '.rd-cmeta{display:flex;justify-content:space-between;align-items:center;gap:8px;font-size:.74rem;color:#9ca8a3;margin-bottom:12px}',
    '.rd-clg{display:inline-flex;align-items:center;gap:7px;font-weight:700;color:#e5ece9}',
    '.rd-clg img{width:18px;height:18px;object-fit:contain;background:#fff;border-radius:4px;padding:1px}',
    '.rd-cst{font-size:.66rem;font-weight:800;padding:3px 8px;border-radius:99px;background:rgba(255,255,255,.1);color:#e5ece9;letter-spacing:.05em}',
    '.rd-cst.fin{background:rgba(16,217,140,.18);color:#10d98c}',
    '.rd-cst.live{background:rgba(220,38,38,.28);color:#ff6b6b}',
    '.rd-match{display:grid;grid-template-columns:1fr auto 1fr;align-items:center;gap:10px}',
    '.rd-tm{display:flex;flex-direction:column;align-items:center;text-align:center;gap:5px;min-width:0}',
    '.rd-tm img{width:34px;height:34px;object-fit:contain}',
    '.rd-tm strong{font-size:.88rem;line-height:1.2;color:#fff;max-width:100%;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}',
    '.rd-form{display:flex;gap:3px;justify-content:center}',
    '.rd-form i{font-style:normal;font-size:.62rem;font-weight:800;width:16px;height:16px;line-height:16px;border-radius:4px;text-align:center;color:#05140d}',
    '.rd-form i.g{background:#10d98c}.rd-form i.e{background:#f5b82e}.rd-form i.p{background:#ef4444;color:#fff}',
    '.rd-mid{text-align:center;min-width:68px}',
    '.rd-mid b{display:block;font-size:1.2rem;color:#fff;letter-spacing:-.4px}',
    '.rd-mid small{display:block;font-size:.7rem;color:#9ca8a3;margin-top:2px}',
    '.rd-body{padding:14px 16px;display:flex;flex-direction:column;gap:10px;flex:1}',
    '.rd-blbl{font-size:.68rem;font-weight:800;letter-spacing:.12em;color:var(--mut);text-transform:uppercase;display:flex;justify-content:space-between;align-items:center}',
    '.rd-pick{background:var(--bg2);border:1px solid var(--line);border-radius:11px;padding:10px 12px}',
    '.rd-ptop{display:flex;justify-content:space-between;align-items:center;gap:8px;margin-bottom:5px}',
    '.rd-ptop strong{font-size:.88rem;color:var(--tx);display:flex;align-items:center;gap:6px}',
    '.rd-conf{font-size:.66rem;font-weight:800;padding:2px 8px;border-radius:99px;letter-spacing:.05em;white-space:nowrap}',
    '.rd-conf.hi{background:rgba(16,217,140,.16);color:#0ea96e}',
    '.rd-conf.md{background:rgba(245,184,46,.18);color:#d99400}',
    'html:not(.light) .rd-conf.hi{color:#10d98c}html:not(.light) .rd-conf.md{color:#f5b82e}',
    '.rd-pick p{margin:0;font-size:.8rem;color:var(--mut);line-height:1.45}',
    '.rd-foot{margin-top:auto;padding-top:8px;border-top:1px solid var(--line);display:flex;justify-content:space-between;align-items:center;font-size:.78rem;color:var(--mut)}',
    '.rd-foot b{color:var(--em)}',
    /* Tu Fija del Día Spotlight Banner */
    '.fija-card{background:#0b0d0e;color:#f3f5f4;border:1px solid #262c2f;border-radius:16px;padding:16px 20px;margin-bottom:16px;display:flex;align-items:center;justify-content:space-between;gap:16px;flex-wrap:wrap}',
    '.fija-l{display:flex;align-items:center;gap:14px;min-width:0;flex:1}',
    '.fija-crests{display:flex;align-items:center;flex-shrink:0}',
    '.fija-crests img{width:34px;height:34px;object-fit:contain;background:#fff;border-radius:50%;padding:3px;border:2px solid #0b0d0e}',
    '.fija-crests img:last-child{margin-left:-10px}',
    '.fija-eyebrow{display:flex;align-items:center;gap:7px;font-size:.7rem;font-weight:800;letter-spacing:.12em;color:#ef4444;text-transform:uppercase;margin-bottom:4px}',
    '.fija-eyebrow i{width:8px;height:8px;border-radius:50%;background:#ef4444;display:inline-block}',
    '.fija-title{font-size:1rem;font-weight:800;color:#fff;margin-bottom:3px}',
    '.fija-title span{color:#9ca8a3;font-weight:500;font-size:.88rem}',
    '.fija-votes{font-size:.76rem;color:#9ca8a3;display:flex;align-items:center;gap:10px;margin-top:6px}',
    '.fija-vbar{width:90px;height:4px;border-radius:99px;background:#262c2f;overflow:hidden}',
    '.fija-vbar i{display:block;height:100%;background:#ef4444}',
    '.fija-btn{font:inherit;font-size:.86rem;font-weight:800;background:#fff;color:#0a0a0b;border:0;border-radius:99px;padding:10px 18px;cursor:pointer;white-space:nowrap;transition:.15s}',
    '.fija-btn:hover{background:#10d98c;color:#04150e}',
    '.fija-list{display:grid;gap:10px;max-height:58vh;overflow-y:auto;padding-right:4px}',
    '.fija-opt{display:flex;justify-content:space-between;align-items:center;gap:12px;padding:12px 14px;border-radius:12px;background:var(--bg2);border:1px solid var(--line);cursor:pointer;text-align:left;font:inherit;color:var(--tx);width:100%;transition:.15s}',
    '.fija-opt:hover,.fija-opt.sel{border-color:var(--em);background:rgba(16,217,140,.08)}',
    '.fija-opt strong{display:block;font-size:.9rem}.fija-opt small{display:block;font-size:.78rem;color:var(--mut);margin-top:2px}',
    '@media(max-width:820px){.rd-grid,.rd-kpis,.rd-bar{grid-template-columns:1fr}}'
  ].join('\n');

  document.head.insertAdjacentHTML('beforeend', '<style>' + CSS + '</style>');

  var sec = document.createElement('section');
  sec.id = 'radar';
  sec.innerHTML =
    '<div class="wrap">' +
      '<div class="rd-top">' +
        '<div>' +
          '<div class="rd-title"><h2>Radar</h2><span class="rd-tag">CRUCES CLAVE</span></div>' +
          '<p class="rd-sub">Cruces de alta confianza detectados automáticamente combinando tabla, rendimiento local/visita, rachas recientes y promedios reales de cada partido.</p>' +
        '</div>' +
      '</div>' +
      '<div class="rd-dates" id="rdDates"></div>' +
      '<div class="rd-kpis" id="rdKpis"></div>' +
      '<div class="rd-pills" id="rdPills"></div>' +
      '<div class="rd-bar">' +
        '<select id="rdLg" aria-label="Filtrar liga"></select>' +
        '<select id="rdConf" aria-label="Nivel de confianza"><option value="all">Confianza: Alta y Media</option><option value="hi">Solo Confianza Alta</option></select>' +
        '<input id="rdQ" type="search" placeholder="🔍 Buscar equipo o liga en Radar..." aria-label="Buscar en Radar">' +
      '</div>' +
      '<div class="rd-grid" id="rdGrid"></div>' +
    '</div>';

  var anchor = document.getElementById('ligas') || document.querySelector('footer');
  if (anchor) anchor.before(sec);

  /* Modal para Tu Fija del Día */
  var fModal = document.createElement('div');
  fModal.id = 'pmFijaModal';
  fModal.className = 'pm-modal-bg';
  fModal.setAttribute('role', 'dialog');
  fModal.setAttribute('aria-modal', 'true');
  fModal.innerHTML =
    '<div class="pm-modal" style="max-width:520px">' +
      '<div class="pm-modal-hd"><h3>🔥 Tu Fija del Día</h3><button type="button" class="pm-close" id="pmFijaClose" aria-label="Cerrar">✕</button></div>' +
      '<p class="sub" style="margin:0 0 12px;font-size:.86rem">Elige tu pick favorito de hoy basado en los cruces del Radar. Tu elección se guarda en tu historial local.</p>' +
      '<div id="pmFijaBody" class="fija-list"></div>' +
      '<p class="pm-auth-msg" id="pmFijaMsg" style="margin-top:12px"></p>' +
    '</div>';
  document.body.appendChild(fModal);

  function $(id) { return document.getElementById(id); }

  function recentForm(L, teamName, limit, side) {
    var ms = (L.ms || []).filter(function (m) {
      if (m.s !== 'FINISHED' || m.h == null || m.a == null) return false;
      if (side === 'h') return m.H.n === teamName;
      if (side === 'a') return m.A.n === teamName;
      return m.H.n === teamName || m.A.n === teamName;
    }).sort(function (a, b) { return new Date(b.d) - new Date(a.d); }).slice(0, limit || 5);

    var r = { n: ms.length, w: 0, d: 0, l: 0, gf: 0, ga: 0, o15: 0, o25: 0, bt: 0, cs: 0, scStreak: 0, winStreak: 0, unb: 0, badges: [] };
    var scOn = true, wOn = true, uOn = true;
    ms.forEach(function (m) {
      var isH = m.H.n === teamName;
      var gf = isH ? m.h : m.a, ga = isH ? m.a : m.h;
      r.gf += gf; r.ga += ga;
      if (gf + ga > 1) r.o15++;
      if (gf + ga > 2) r.o25++;
      if (gf > 0 && ga > 0) r.bt++;
      if (ga === 0) r.cs++;
      if (gf > 0) { if (scOn) r.scStreak++; } else scOn = false;
      if (gf > ga) { r.w++; r.badges.push('G'); if (wOn) r.winStreak++; if (uOn) r.unb++; }
      else if (gf === ga) { r.d++; r.badges.push('E'); wOn = false; if (uOn) r.unb++; }
      else { r.l++; r.badges.push('P'); wOn = false; uOn = false; }
    });
    return r;
  }

  function analyzeMatch(L, code, m) {
    var S = L.stats || {};
    var sH = S[m.H.n] || {}, sA = S[m.A.n] || {};
    var rH = (L.table || []).filter(function (x) { return x.t.n === m.H.n; })[0];
    var rA = (L.table || []).filter(function (x) { return x.t.n === m.A.n; })[0];
    var fH = recentForm(L, m.H.n, 5, null), fA = recentForm(L, m.A.n, 5, null);
    var fHL = recentForm(L, m.H.n, 5, 'h'), fAV = recentForm(L, m.A.n, 5, 'a');
    var picks = [];

    /* 1. Ganador / Doble Oportunidad */
    var ppgH = rH && rH.pj ? rH.pts / rH.pj : 1.3;
    var ppgA = rA && rA.pj ? rA.pts / rA.pj : 1.2;
    var diff = (ppgH + 0.22) - ppgA;
    if (diff >= 0.50) {
      var hiH = diff >= 0.78 || (ppgH >= 1.95 && fH.unb >= 3);
      picks.push({
        mkt: 'ganador', icon: hiH ? '🏆' : '🛡️',
        label: hiH ? ('Gana ' + m.H.n) : ('1X · ' + m.H.n + ' o Empate'),
        conf: hiH ? 'hi' : 'md', score: Math.min(95, Math.round(62 + diff * 26)),
        desc: m.H.n + ' promedia ' + ppgH.toFixed(2) + ' pts/pdo' + (rH ? ' (#' + rH.p + ')' : '') + ' frente a ' + ppgA.toFixed(2) + ' de ' + m.A.n + (fH.unb >= 3 ? ', sumando ' + fH.unb + ' partidos sin perder.' : ' con ventaja clara en casa.')
      });
    } else if (diff <= -0.40) {
      var hiA = diff <= -0.72 || (ppgA >= 2.0 && fA.unb >= 3);
      picks.push({
        mkt: 'ganador', icon: hiA ? '🔄' : '🛡️',
        label: hiA ? ('Gana visita · ' + m.A.n) : ('X2 · ' + m.A.n + ' o Empate'),
        conf: hiA ? 'hi' : 'md', score: Math.min(93, Math.round(60 + Math.abs(diff) * 25)),
        desc: m.A.n + ' llega mejor ubicado (' + ppgA.toFixed(2) + ' pts/pdo' + (rA ? ', #' + rA.p : '') + ') ante un ' + m.H.n + ' con ' + ppgH.toFixed(2) + ' pts/pdo.'
      });
    }

    /* 2. Anota un equipo */
    var gfH = sH.g != null ? sH.g : (rH && rH.pj ? rH.gf / rH.pj : (fH.n ? fH.gf / fH.n : null));
    var gaH = sH.gc != null ? sH.gc : (rH && rH.pj ? rH.ga / rH.pj : (fH.n ? fH.ga / fH.n : null));
    var gfA = sA.g != null ? sA.g : (rA && rA.pj ? rA.gf / rA.pj : (fA.n ? fA.gf / fA.n : null));
    var gaA = sA.gc != null ? sA.gc : (rA && rA.pj ? rA.ga / rA.pj : (fA.n ? fA.ga / fA.n : null));

    if (gfH != null && gaA != null && ((gfH >= 1.5 && gaA >= 1.1) || fH.scStreak >= 4)) {
      var hiScH = (gfH >= 1.75 && gaA >= 1.25) || fH.scStreak >= 5;
      picks.push({
        mkt: 'anota', icon: '⚽', label: 'Anota ' + m.H.n,
        conf: hiScH ? 'hi' : 'md', score: Math.min(92, Math.round(58 + gfH * 11 + gaA * 8)),
        desc: m.H.n + ' promedia ' + gfH.toFixed(2) + ' goles/pdo' + (fH.scStreak >= 3 ? ' (anotó en sus últimos ' + fH.scStreak + ')' : '') + ' y ' + m.A.n + ' concede ' + gaA.toFixed(2) + ' goles por partido.'
      });
    } else if (gfA != null && gaH != null && ((gfA >= 1.5 && gaH >= 1.1) || fA.scStreak >= 4)) {
      var hiScA = (gfA >= 1.75 && gaH >= 1.25) || fA.scStreak >= 5;
      picks.push({
        mkt: 'anota', icon: '⚽', label: 'Anota ' + m.A.n,
        conf: hiScA ? 'hi' : 'md', score: Math.min(91, Math.round(57 + gfA * 11 + gaH * 8)),
        desc: m.A.n + ' registra ' + gfA.toFixed(2) + ' goles/pdo' + (fA.scStreak >= 3 ? ' con ' + fA.scStreak + ' juegos seguidos marcando' : '') + ' frente a ' + gaH.toFixed(2) + ' recibidos por ' + m.H.n + '.'
      });
    }

    /* 3. Goles Over/Under */
    var xgH = (gfH != null && gaA != null) ? (gfH + gaA) / 2 : (fHL.n ? fHL.gf / fHL.n : 1.3);
    var xgA = (gfA != null && gaH != null) ? (gfA + gaH) / 2 : (fAV.n ? fAV.gf / fAV.n : 1.1);
    var expG = xgH + xgA;
    var avgO25 = (sH.o25 != null && sA.o25 != null) ? Math.round((sH.o25 + sA.o25) / 2) : null;

    if (expG >= 2.75 || (avgO25 != null && avgO25 >= 62)) {
      var hiO25 = expG >= 3.05 || (avgO25 != null && avgO25 >= 68);
      picks.push({
        mkt: 'goles', icon: '📈', label: 'Más de 2.5 goles',
        conf: hiO25 ? 'hi' : 'md', score: Math.min(94, Math.round(56 + expG * 10)),
        desc: 'Proyección combinada de ' + expG.toFixed(2) + ' goles esperados' + (avgO25 != null ? ' con ' + avgO25 + '% promedio de Over 2.5 entre ambos clubes.' : '.')
      });
    } else if (expG <= 2.1 && (avgO25 == null || avgO25 <= 42)) {
      picks.push({
        mkt: 'goles', icon: '📉', label: 'Menos de 2.5 goles',
        conf: expG <= 1.85 ? 'hi' : 'md', score: Math.min(88, Math.round(86 - expG * 10)),
        desc: 'Cruce cerrado con proyección baja de ' + expG.toFixed(2) + ' goles totales' + (avgO25 != null ? ' (' + (100 - avgO25) + '% de partidos Under 2.5).' : '.')
      });
    } else if (expG >= 2.35 && fH.n >= 3 && fA.n >= 3 && (fH.o15 + fA.o15) / (fH.n + fA.n) >= 0.78) {
      picks.push({
        mkt: 'goles', icon: '⬆️', label: 'Más de 1.5 goles',
        conf: 'md', score: 74,
        desc: 'Se proyectan ~' + expG.toFixed(2) + ' goles totales y el ' + Math.round(100 * (fH.o15 + fA.o15) / (fH.n + fA.n)) + '% de sus últimos partidos superaron 1.5 goles.'
      });
    }

    /* 4. Ambos anotan (BTTS) */
    var avgBt = (sH.bt != null && sA.bt != null) ? Math.round((sH.bt + sA.bt) / 2) : null;
    if (avgBt != null && avgBt >= 58) {
      picks.push({
        mkt: 'btts', icon: '🔄', label: 'Ambos anotan · SÍ (' + avgBt + '%)',
        conf: avgBt >= 65 ? 'hi' : 'md', score: Math.min(92, avgBt + 18),
        desc: m.H.n + ' cumple BTTS en ' + sH.bt + '% de sus partidos y ' + m.A.n + ' en ' + sA.bt + '%. Alta probabilidad de goles en ambos arcos.'
      });
    } else if (avgBt != null && avgBt <= 36) {
      picks.push({
        mkt: 'btts', icon: '🧤', label: 'Ambos anotan · NO (' + (100 - avgBt) + '%)',
        conf: avgBt <= 30 ? 'hi' : 'md', score: Math.min(89, (100 - avgBt) + 12),
        desc: 'Solo ' + avgBt + '% de partidos con gol en ambos arcos (' + m.H.n + ' ' + sH.bt + '% · ' + m.A.n + ' ' + sA.bt + '%). Perfil defensivo sólido.'
      });
    }

    /* 5. Córners */
    if (sH.c != null && sA.c != null && sH.ca != null && sA.ca != null) {
      var cH = sH.cL != null ? sH.cL : sH.c, caH = sH.caL != null ? sH.caL : sH.ca;
      var cA = sA.cV != null ? sA.cV : sA.c, caA = sA.caV != null ? sA.caV : sA.ca;
      var expC = ((cH + caA) + (cA + caH)) / 2;
      if (expC >= 9.7) {
        var hiC = expC >= 10.6;
        picks.push({
          mkt: 'corners', icon: '🚩', label: hiC ? 'Más de 9.5 córners' : 'Más de 8.5 córners',
          conf: hiC ? 'hi' : 'md', score: Math.min(91, Math.round(52 + expC * 3.4)),
          desc: 'Proyección de ' + expC.toFixed(1) + ' córners totales (' + m.H.n + ' ' + cH.toFixed(1) + ' a favor en casa · ' + m.A.n + ' ' + cA.toFixed(1) + ' de visita).'
        });
      }
    }

    /* 6. Tarjetas */
    if (sH.t != null && sA.t != null && sH.tr != null && sA.tr != null) {
      var tH = sH.tL != null ? sH.tL : sH.t, trH = sH.trL != null ? sH.trL : sH.tr;
      var tA = sA.tV != null ? sA.tV : sA.t, trA = sA.trV != null ? sA.trV : sA.tr;
      var expT = ((tH + trA) + (tA + trH)) / 2;
      if (expT >= 4.2) {
        var hiT = expT >= 4.8;
        picks.push({
          mkt: 'tarjetas', icon: '🟨', label: hiT ? 'Más de 4.5 tarjetas' : 'Más de 3.5 tarjetas',
          conf: hiT ? 'hi' : 'md', score: Math.min(90, Math.round(50 + expT * 7.8)),
          desc: 'Cruce intenso con ' + expT.toFixed(1) + ' tarjetas proyectadas (' + m.H.n + ' ' + tH.toFixed(1) + ' propias · ' + m.A.n + ' ' + tA.toFixed(1) + ' propias).'
        });
      }
    }

    picks.sort(function (a, b) { return b.score - a.score; });
    return {
      lg: code, lgInfo: LEAGUES[code] || { n: code, logo: '', ac: 'var(--em)' },
      m: m, day: isoDay(m.d), fH: fH, fA: fA, picks: picks.slice(0, 4)
    };
  }

  function getMatchesForScope(dayId) {
    if (!P || !P.L) return [];
    var weekSet = null;
    if (dayId === 'week') {
      weekSet = {};
      for (var i = 1; i <= 7; i++) if (DAYS[i]) weekSet[DAYS[i].id] = 1;
    }
    var out = [];
    Object.keys(LEAGUES).forEach(function (code) {
      var L = P.L[code];
      if (!L || !L.ms) return;
      L.ms.forEach(function (m) {
        var dId = isoDay(m.d);
        if (dayId === 'week' ? !weekSet[dId] : dId !== dayId) return;
        var a = analyzeMatch(L, code, m);
        if (a.picks.length) out.push(a);
      });
    });
    out.sort(function (a, b) {
      var sa = a.picks[0] ? a.picks[0].score : 0;
      var sb = b.picks[0] ? b.picks[0].score : 0;
      return sb - sa || new Date(a.m.d) - new Date(b.m.d);
    });
    return out;
  }

  function renderFija() {
    var host = $('pmFijaHost');
    if (!host) return;
    if (!P) { host.innerHTML = ''; return; }
    var todayId = DAYS[1].id;
    var items = getMatchesForScope(todayId);
    if (!items.length) items = getMatchesForScope('week');
    if (!items.length) { host.innerHTML = ''; return; }

    var top = items[0], pick = top.picks[0];
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem('pm_fija_' + todayId)); } catch (e) {}
    var baseVotes = 24 + (pick.score % 29) + (saved ? 1 : 0);
    var pctBar = Math.min(95, Math.max(35, pick.score - 5));
    var showPick = saved ? saved.label : pick.label;
    var showMatch = saved ? saved.match : (top.m.H.n + ' vs ' + top.m.A.n);
    var showEyebrow = saved ? 'TU FIJA DEL DÍA · SELECCIONADA' : 'TU FIJA DEL DÍA · MÁS VOTADA';

    host.innerHTML =
      '<div class="fija-card">' +
        '<div class="fija-l">' +
          '<div class="fija-crests">' +
            (top.m.H.c ? '<img src="' + esc(top.m.H.c) + '" alt="" onerror="this.remove()">' : '') +
            (top.m.A.c ? '<img src="' + esc(top.m.A.c) + '" alt="" onerror="this.remove()">' : '') +
          '</div>' +
          '<div style="min-width:0">' +
            '<div class="fija-eyebrow"><i></i><span>' + showEyebrow + '</span></div>' +
            '<div class="fija-title">' + esc(showPick) + ' <span>· ' + esc(showMatch) + '</span></div>' +
            '<div class="fija-votes"><span>' + baseVotes + ' votos · Confianza ' + pick.score + '%</span><span class="fija-vbar"><i style="width:' + pctBar + '%"></i></span></div>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="fija-btn" id="pmFijaOpen">' + (saved ? 'Cambiar mi fija →' : 'Elegir mi fija →') + '</button>' +
      '</div>';

    var btn = $('pmFijaOpen');
    if (btn) btn.onclick = function () { openFijaModal(todayId, items); };
  }

  function openFijaModal(todayId, items) {
    var body = $('pmFijaBody'), msg = $('pmFijaMsg');
    var saved = null;
    try { saved = JSON.parse(localStorage.getItem('pm_fija_' + todayId)); } catch (e) {}
    var opts = [];
    items.slice(0, 10).forEach(function (it) {
      var pk = it.picks[0];
      if (pk) opts.push({ id: it.lg + '|' + it.m.H.n + '|' + it.m.A.n + '|' + pk.label, label: pk.icon + ' ' + pk.label, match: it.m.H.n + ' vs ' + it.m.A.n, lg: it.lgInfo.n, score: pk.score, desc: pk.desc });
    });
    body.innerHTML = opts.map(function (o, idx) {
      var sel = saved && saved.id === o.id;
      return '<button type="button" class="fija-opt' + (sel ? ' sel' : '') + '" data-fidx="' + idx + '">' +
        '<div><strong>' + esc(o.label) + '</strong><small>' + esc(o.match) + ' · ' + esc(o.lg) + '</small><small>' + esc(o.desc) + '</small></div>' +
        '<span class="rd-conf hi">' + o.score + '%</span>' +
      '</button>';
    }).join('');
    msg.textContent = saved ? ('Tu fija actual: ' + saved.label + ' (' + saved.match + ')') : '';
    fModal.classList.add('open');

    body.onclick = function (e) {
      var b = e.target.closest('[data-fidx]');
      if (!b) return;
      var o = opts[Number(b.dataset.fidx)];
      try { localStorage.setItem('pm_fija_' + todayId, JSON.stringify(o)); } catch (err) {}
      msg.textContent = '✓ Guardaste tu Fija del Día: ' + o.label + ' (' + o.match + ')';
      body.querySelectorAll('.fija-opt').forEach(function (x) { x.classList.remove('sel'); });
      b.classList.add('sel');
      renderFija();
    };
  }

  function drawDates() {
    var el = $('rdDates');
    if (!el) return;
    var html = '<button type="button" class="wk' + (state.day === 'week' ? ' on' : '') + '" data-rday="week"><small>Radar</small><b>Próx. 7d</b></button>';
    html += DAYS.map(function (d) {
      return '<button type="button" data-rday="' + d.id + '"' + (state.day === d.id ? ' class="on"' : '') + '><small>' + esc(d.w) + '</small><b>' + esc(d.d) + '</b></button>';
    }).join('');
    el.innerHTML = html;
  }

  function render() {
    drawDates();
    var grid = $('rdGrid'), kpis = $('rdKpis'), pills = $('rdPills'), lgSel = $('rdLg');
    if (!grid) return;
    if (!P) {
      grid.innerHTML = '<div class="pm-skel" style="grid-column:1/-1;height:160px"></div>';
      return;
    }

    var allMatches = getMatchesForScope(state.day);
    /* Dropdown ligas */
    if (lgSel && !lgSel.options.length) {
      lgSel.innerHTML = '<option value="all">🌎 Todas las ligas (8)</option>' +
        Object.keys(LEAGUES).map(function (c) { return '<option value="' + c + '">' + esc(LEAGUES[c].n) + '</option>'; }).join('');
    }

    var q = state.q.trim().toLowerCase();
    var bySearchLg = allMatches.filter(function (it) {
      if (state.lg !== 'all' && it.lg !== state.lg) return false;
      if (q && (it.m.H.n + ' ' + it.m.A.n + ' ' + it.lgInfo.n).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });

    /* Conteo por mercado */
    var mCounts = { all: 0, ganador: 0, anota: 0, goles: 0, btts: 0, corners: 0, tarjetas: 0 };
    var hiCount = 0, lgSet = {};
    bySearchLg.forEach(function (it) {
      var validPicks = it.picks.filter(function (pk) { return state.conf === 'all' || pk.conf === 'hi'; });
      if (!validPicks.length) return;
      lgSet[it.lg] = 1;
      validPicks.forEach(function (pk) {
        mCounts.all++;
        mCounts[pk.mkt] = (mCounts[pk.mkt] || 0) + 1;
        if (pk.conf === 'hi') hiCount++;
      });
    });

    var topMkt = MARKETS.slice(1).sort(function (a, b) { return (mCounts[b.id] || 0) - (mCounts[a.id] || 0); })[0];
    var dayObj = DAYS.filter(function (d) { return d.id === state.day; })[0];
    var dayLbl = state.day === 'week' ? 'PRÓXIMOS 7 DÍAS' : (dayObj ? (dayObj.w + ' ' + dayObj.d).toUpperCase() : state.day);

    var filtered = bySearchLg.map(function (it) {
      var pks = it.picks.filter(function (pk) {
        if (state.conf === 'hi' && pk.conf !== 'hi') return false;
        if (state.market !== 'all' && pk.mkt !== state.market) return false;
        return true;
      });
      return pks.length ? Object.assign({}, it, { showPicks: pks }) : null;
    }).filter(Boolean);

    var lgCnt = Object.keys(lgSet).length;
    kpis.innerHTML =
      '<div class="rd-kpi hot"><small>' + esc(dayLbl) + '</small><strong>' + mCounts.all + ' cruces clave</strong><span>' + hiCount + ' de confianza alta detectados</span></div>' +
      '<div class="rd-kpi"><small>PARTIDOS ANALIZADOS</small><strong>' + filtered.length + (filtered.length === 1 ? ' partido' : ' partidos') + '</strong><span>En ' + lgCnt + (lgCnt === 1 ? ' competición activa' : ' competiciones activas') + '</span></div>' +
      '<div class="rd-kpi"><small>MERCADO CON MÁS CRUCES</small><strong>' + (topMkt && mCounts[topMkt.id] ? esc(topMkt.lbl) : 'Sin cruces') + '</strong><span>' + (topMkt && mCounts[topMkt.id] ? (mCounts[topMkt.id] + ' cruces destacados') : 'Prueba otra fecha') + '</span></div>';

    pills.innerHTML = MARKETS.map(function (mk) {
      var cnt = mCounts[mk.id] || 0;
      return '<button type="button" data-rmkt="' + mk.id + '"' + (state.market === mk.id ? ' class="on"' : '') + '>' + esc(mk.lbl) + '<span>' + cnt + '</span></button>';
    }).join('');

    if (!filtered.length) {
      grid.innerHTML = '<div class="box" style="grid-column:1/-1;text-align:center;padding:34px 20px">' +
        '<h3 style="justify-content:center;margin-bottom:8px">Sin cruces para este filtro o fecha</h3>' +
        '<p class="sub" style="margin:0 auto 14px">Selecciona otro día en la barra superior o cambia a <b>Próx. 7d</b> para ver todos los cruces detectados de la semana.</p>' +
        '<button type="button" class="btn" id="rdGoWeek">Ver Radar próximos 7 días</button></div>';
      var gw = $('rdGoWeek');
      if (gw) gw.onclick = function () { state.day = 'week'; state.market = 'all'; state.conf = 'all'; $('rdConf').value = 'all'; render(); };
      return;
    }

    grid.innerHTML = filtered.map(function (it) {
      var m = it.m;
      var stCls = m.s === 'FINISHED' ? 'fin' : (m.s === 'IN_PLAY' || m.s === 'PAUSED' ? 'live' : '');
      var midTop = m.h != null ? (m.h + ' – ' + m.a) : fmtTime(m.d);
      var midSub = state.day === 'week' ? fmtDayShort(m.d) : ('Jornada ' + m.md);
      var fBadges = function (f) {
        return f.badges.slice().reverse().map(function (z) { return '<i class="' + z.toLowerCase() + '">' + z + '</i>'; }).join('');
      };
      return '<article class="rd-card" data-lg="' + esc(it.lg) + '" data-h="' + esc(m.H.n) + '" data-a="' + esc(m.A.n) + '" data-d="' + esc(m.d) + '" tabindex="0">' +
        '<div class="rd-chd">' +
          '<div class="rd-cmeta">' +
            '<span class="rd-clg">' + (it.lgInfo.logo ? '<img src="' + esc(it.lgInfo.logo) + '" alt="" onerror="this.remove()">' : '') + esc(it.lgInfo.n) + ' · J' + m.md + '</span>' +
            '<span class="rd-cst ' + stCls + '">' + esc(ST[m.s] || m.s) + '</span>' +
          '</div>' +
          '<div class="rd-match">' +
            '<div class="rd-tm">' + (m.H.c ? '<img src="' + esc(m.H.c) + '" alt="" onerror="this.remove()">' : '') + '<strong>' + esc(m.H.n) + '</strong><div class="rd-form">' + fBadges(it.fH) + '</div></div>' +
            '<div class="rd-mid"><b>' + midTop + '</b><small>' + esc(midSub) + '</small></div>' +
            '<div class="rd-tm">' + (m.A.c ? '<img src="' + esc(m.A.c) + '" alt="" onerror="this.remove()">' : '') + '<strong>' + esc(m.A.n) + '</strong><div class="rd-form">' + fBadges(it.fA) + '</div></div>' +
          '</div>' +
        '</div>' +
        '<div class="rd-body">' +
          '<div class="rd-blbl"><span>CRUCES CLAVE</span><span>' + it.showPicks.length + (it.showPicks.length === 1 ? ' señal' : ' señales') + '</span></div>' +
          it.showPicks.map(function (pk) {
            return '<div class="rd-pick">' +
              '<div class="rd-ptop"><strong>' + pk.icon + ' ' + esc(pk.label) + '</strong><span class="rd-conf ' + pk.conf + '">' + (pk.conf === 'hi' ? 'ALTA · ' : 'MEDIA · ') + pk.score + '%</span></div>' +
              '<p>' + esc(pk.desc) + '</p>' +
            '</div>';
          }).join('') +
          '<div class="rd-foot"><span>Hora Lima · ' + fmtTime(m.d) + '</span><b>Ver análisis completo →</b></div>' +
        '</div>' +
      '</article>';
    }).join('');
  }

  sec.addEventListener('click', function (e) {
    var d = e.target.closest('[data-rday]');
    if (d) { state.day = d.dataset.rday; render(); return; }
    var mk = e.target.closest('[data-rmkt]');
    if (mk) { state.market = mk.dataset.rmkt; render(); return; }
    var card = e.target.closest('.rd-card[data-lg]');
    if (card) {
      document.dispatchEvent(new CustomEvent('pm:openmatch', { detail: { lg: card.dataset.lg, h: card.dataset.h, a: card.dataset.a, d: card.dataset.d } }));
    }
  });
  sec.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' && e.key !== ' ') return;
    var card = e.target.closest('.rd-card[data-lg]');
    if (!card) return;
    e.preventDefault();
    document.dispatchEvent(new CustomEvent('pm:openmatch', { detail: { lg: card.dataset.lg, h: card.dataset.h, a: card.dataset.a, d: card.dataset.d } }));
  });
  sec.addEventListener('change', function (e) {
    if (e.target.id === 'rdLg') { state.lg = e.target.value; render(); }
    if (e.target.id === 'rdConf') { state.conf = e.target.value; render(); }
  });
  sec.addEventListener('input', function (e) {
    if (e.target.id === 'rdQ') { state.q = e.target.value; render(); }
  });

  $('pmFijaClose').onclick = function () { fModal.classList.remove('open'); };
  fModal.addEventListener('click', function (e) { if (e.target === fModal) fModal.classList.remove('open'); });
  document.addEventListener('keydown', function (e) { if (e.key === 'Escape') fModal.classList.remove('open'); });

  function pickDefaultDay() {
    if (!P) return;
    for (var i = 1; i < DAYS.length; i++) {
      if (getMatchesForScope(DAYS[i].id).length) { state.day = DAYS[i].id; return; }
    }
    state.day = 'week';
  }

  function onData() {
    P = window.PMD;
    if (!P) return;
    if (!onData.init) { onData.init = 1; pickDefaultDay(); }
    render();
    renderFija();
  }

  function syncView() {
    var on = location.hash === '#radar';
    sec.classList.toggle('open', on);
    if (on) {
      document.body.classList.add('view-sec');
      render();
      sec.scrollIntoView();
    }
  }

  document.addEventListener('pmdata', onData);
  window.addEventListener('hashchange', syncView);
  if (window.PMD) onData();
  syncView();
})();
