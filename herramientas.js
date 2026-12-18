/* PickMax · Herramientas: Gestor de Bank, Calculadora de Valor (Edge %) y Manual del Apostador */
(function () {
  var STORE_BANK = 'pm_bank_v1';
  var state = { tab: 'bank', manCat: 'all', manQ: '' };

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function $(id) { return document.getElementById(id); }

  function loadBank() {
    try {
      var d = JSON.parse(localStorage.getItem(STORE_BANK));
      if (d && Array.isArray(d.bets)) return d;
    } catch (e) {}
    return { initial: 1000, currency: 'S/', method: 'flat', stakePct: 2, bets: [] };
  }
  function saveBank(d) {
    try { localStorage.setItem(STORE_BANK, JSON.stringify(d)); } catch (e) {}
  }

  var MANUAL = [
    { cat: 'cuotas', t: 'Cuota justa (Fair Odds)', d: 'Es la cuota teórica sin margen de la casa: 100 ÷ probabilidad %. Si un evento tiene 60% de probabilidad real, su cuota justa es 1.67.' },
    { cat: 'cuotas', t: 'Probabilidad implícita', d: 'Es el porcentaje que la cuota exige acertar para no perder dinero: (1 ÷ cuota) × 100. Una cuota 2.00 implica 50%.' },
    { cat: 'cuotas', t: 'Edge % / Apuesta de valor (Value)', d: 'Existe valor cuando tu probabilidad estimada supera la probabilidad implícita de la casa. Fórmula: Edge = (Probabilidad × Cuota) − 1.' },
    { cat: 'cuotas', t: 'Overround / Margen de la casa', d: 'Es la comisión oculta en las cuotas. Si sumas las probabilidades implícitas de 1, X y 2, el exceso sobre 100% es el margen.' },
    { cat: 'tipos', t: 'Ambos Marcan (BTTS)', d: 'Ganas si los dos equipos anotan al menos un gol durante los 90 minutos reglamentarios, sin importar quién gane.' },
    { cat: 'tipos', t: 'Over / Under 2.5 goles', d: 'Over 2.5 requiere 3 o más goles totales en el partido; Under 2.5 gana con 0, 1 o 2 goles totales.' },
    { cat: 'tipos', t: 'Doble Oportunidad (1X / X2 / 12)', d: 'Cubre dos de los tres resultados posibles del 1X2. Reduce la cuota, pero disminuye la varianza en partidos apretados.' },
    { cat: 'tipos', t: 'Hándicap Asiático', d: 'Otorga ventaja o desventaja virtual de goles (ej. -0.5, -1.0, +0.25) eliminando el empate o devolviendo la apuesta en líneas enteras.' },
    { cat: 'stats', t: 'Local vs Visita (Splits)', d: 'Muchos equipos rinden distinto en casa y fuera en goles, córners y remates. En PickMax siempre puedes filtrar GRAL, LOCAL y VISITA.' },
    { cat: 'stats', t: 'Tiros al arco y precisión', d: 'Un alto volumen de remates totales sirve poco si no van a puerta. Compara tiros al arco y tasa de conversión para detectar ataques reales.' },
    { cat: 'stats', t: 'Córners combinados', d: 'Para proyectar córners totales cruza los córners a favor del local con los concedidos de la visita, y viceversa.' },
    { cat: 'stats', t: 'Rachas vs Regresión a la media', d: 'Una racha de 5+ aciertos señala tendencia, pero siempre revisa el % de temporada completa y el perfil del rival antes de decidir.' },
    { cat: 'bank', t: 'Flat Stake (Unidad fija)', d: 'Apostar siempre el mismo monto o porcentaje (ej. 1%–2% del bank inicial). Es el método más seguro y estable para empezar.' },
    { cat: 'bank', t: 'Porcentaje del Bank', d: 'Recalcula el stake en cada jugada según tu bank actual: protege en malas rachas y acelera crecimiento en buenas rachas.' },
    { cat: 'bank', t: 'Criterio de Kelly (y Kelly Fraccionado)', d: 'Calcula el % óptimo del bank según tu Edge y la cuota. En práctica se usa 1/4 o 1/2 Kelly para reducir la volatilidad.' },
    { cat: 'bank', t: 'ROI y Yield', d: 'El Yield mide la ganancia neta dividida entre el total apostado (%). Es la métrica real de calidad a largo plazo (muestra 200+ picks).' },
    { cat: 'psico', t: 'Evitar el Tilt y perseguir pérdidas', d: 'Subir el stake tras una pérdida para "recuperar rápido" destruye el bankroll. Respeta tu plan diario y toma pausas.' },
    { cat: 'psico', t: 'Juego responsable (+18)', d: 'Usa solo dinero destinado a entretenimiento. Ninguna estadística garantiza resultados futuros: analiza con disciplina y cabeza fría.' }
  ];

  var CATS = [
    ['all', 'Todas las categorías'],
    ['cuotas', 'Cuotas y probabilidad'],
    ['tipos', 'Tipos de apuesta'],
    ['stats', 'Estadísticas'],
    ['bank', 'Manejo de bank'],
    ['psico', 'Errores y psicología']
  ];

  var CSS = [
    '#herramientas{display:none;padding:42px 0 64px}#herramientas.open{display:block}',
    '.hr-tabs{display:grid;grid-template-columns:repeat(3,1fr);gap:12px;margin-bottom:20px}',
    '.hr-tab{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px;text-align:left;cursor:pointer;font:inherit;color:var(--tx);transition:.15s}',
    '.hr-tab strong{display:block;font-size:1rem;margin-bottom:4px;color:inherit}',
    '.hr-tab small{display:block;font-size:.8rem;color:var(--mut)}',
    '.hr-tab:hover{border-color:var(--em)}',
    '.hr-tab.on{background:#0a0a0b;border-color:#0a0a0b;color:#fff}',
    '.hr-tab.on small{color:#cbd5d1}',
    'html:not(.light) .hr-tab.on{background:var(--card);border-color:var(--em);color:var(--tx);box-shadow:0 0 0 1px var(--em) inset}',
    'html:not(.light) .hr-tab.on small{color:var(--mut)}',
    '.bk-kpis{display:grid;grid-template-columns:repeat(5,1fr);gap:10px;margin-bottom:16px}',
    '.bk-kpis div{background:var(--card);border:1px solid var(--line);border-radius:12px;padding:13px 14px}',
    '.bk-kpis small{display:block;font-size:.72rem;color:var(--mut);margin-bottom:4px;text-transform:uppercase;letter-spacing:.05em}',
    '.bk-kpis b{font-size:1.35rem;color:var(--tx)}',
    '.bk-kpis b.pos{color:var(--em)}.bk-kpis b.neg{color:#ef4444}',
    '.bk-form{display:grid;grid-template-columns:2fr 1.5fr .9fr .9fr 1fr auto;gap:8px;align-items:end}',
    '.bk-form label{display:block;font-size:.74rem;color:var(--mut);margin-bottom:4px}',
    '.bk-form input,.bk-form select{width:100%;font:inherit;font-size:.86rem;padding:9px 10px;border-radius:9px;border:1px solid var(--line);background:var(--bg2);color:var(--tx)}',
    '.bk-cfg{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:14px;padding:12px 14px;background:var(--bg2);border:1px solid var(--line);border-radius:12px;font-size:.84rem}',
    '.bk-cfg input,.bk-cfg select{font:inherit;padding:6px 10px;border-radius:8px;border:1px solid var(--line);background:var(--card);color:var(--tx)}',
    '.bk-st{font:inherit;font-size:.72rem;font-weight:700;padding:4px 8px;border-radius:7px;border:1px solid var(--line);background:var(--bg2);color:var(--tx);cursor:pointer}',
    '.bk-st.won{background:rgba(16,217,140,.15);border-color:var(--em);color:var(--em)}',
    '.bk-st.lost{background:rgba(239,68,68,.15);border-color:#ef4444;color:#ef4444}',
    '.ev-grid{display:grid;grid-template-columns:1fr 1fr;gap:16px}',
    '.ev-res{display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px}',
    '.ev-res div{background:var(--bg2);border:1px solid var(--line);border-radius:11px;padding:12px 14px}',
    '.ev-res small{display:block;font-size:.73rem;color:var(--mut);margin-bottom:3px}',
    '.ev-res b{font-size:1.3rem;color:var(--tx)}',
    '.man-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(270px,1fr));gap:12px}',
    '.man-card{background:var(--card);border:1px solid var(--line);border-radius:14px;padding:16px}',
    '.man-card small{display:inline-block;font-size:.68rem;font-weight:700;text-transform:uppercase;letter-spacing:.08em;color:var(--em);margin-bottom:6px}',
    '.man-card h4{margin:0 0 6px;font-size:.98rem;color:var(--tx)}',
    '.man-card p{margin:0;font-size:.84rem;color:var(--mut);line-height:1.5}',
    '@media(max-width:860px){.hr-tabs,.ev-grid{grid-template-columns:1fr}.bk-kpis{grid-template-columns:repeat(2,1fr)}.bk-form{grid-template-columns:1fr 1fr}}'
  ].join('\n');

  document.head.insertAdjacentHTML('beforeend', '<style>' + CSS + '</style>');

  var sec = document.createElement('section');
  sec.id = 'herramientas';
  sec.innerHTML =
    '<div class="wrap">' +
      '<h2>Herramientas</h2>' +
      '<p class="sub">Utilidades prácticas para gestionar tu bankroll, detectar apuestas con valor matemático (Edge %) y dominar los conceptos clave.</p>' +
      '<div class="hr-tabs" id="hrTabs">' +
        '<button type="button" class="hr-tab on" data-hr="bank"><strong>💼 Gestor de Bank</strong><small>Control de bankroll, ROI, Yield y registro de picks</small></button>' +
        '<button type="button" class="hr-tab" data-hr="calc"><strong>🧮 Calculadora de Valor (Edge %)</strong><small>Cuota justa, probabilidad implícita y Criterio de Kelly</small></button>' +
        '<button type="button" class="hr-tab" data-hr="manual"><strong>📘 Manual del Apostador</strong><small>Guía rápida con 18 conceptos esenciales por categoría</small></button>' +
      '</div>' +
      '<div id="hrBody"></div>' +
    '</div>';

  var anchor = document.getElementById('planes') || document.querySelector('footer');
  if (anchor) anchor.before(sec);

  function renderBank() {
    var d = loadBank();
    var staked = 0, profit = 0, won = 0, lost = 0;
    d.bets.forEach(function (b) {
      if (b.st === 'won') { staked += b.stake; profit += b.stake * (b.odds - 1); won++; }
      else if (b.st === 'lost') { staked += b.stake; profit -= b.stake; lost++; }
    });
    var cur = d.initial + profit;
    var yieldPct = staked > 0 ? (profit / staked * 100) : 0;
    var settled = won + lost;
    var winRate = settled > 0 ? Math.round(won / settled * 100) : 0;
    var recStake = d.method === 'pct' ? +(cur * (d.stakePct / 100)).toFixed(2) : +(d.initial * (d.stakePct / 100)).toFixed(2);
    var curSym = d.currency || 'S/';

    return '' +
      '<div class="bk-cfg">' +
        '<span>Bank inicial: <input id="bkInit" type="number" min="10" step="10" value="' + d.initial + '" style="width:95px"></span>' +
        '<span>Moneda: <select id="bkCur"><option value="S/"' + (curSym === 'S/' ? ' selected' : '') + '>S/ (PEN)</option><option value="$"' + (curSym === '$' ? ' selected' : '') + '>$ (USD)</option></select></span>' +
        '<span>Método: <select id="bkMet"><option value="flat"' + (d.method === 'flat' ? ' selected' : '') + '>Flat Stake (Fijo)</option><option value="pct"' + (d.method === 'pct' ? ' selected' : '') + '>% del Bank actual</option></select></span>' +
        '<span>Stake (%): <input id="bkPct" type="number" min="0.5" max="20" step="0.5" value="' + d.stakePct + '" style="width:70px"></span>' +
        '<span style="margin-left:auto;color:var(--em);font-weight:700">Stake sugerido: ' + esc(curSym) + ' ' + recStake.toFixed(2) + '</span>' +
      '</div>' +
      '<div class="bk-kpis">' +
        '<div><small>Bank actual</small><b class="' + (profit >= 0 ? 'pos' : 'neg') + '">' + esc(curSym) + ' ' + cur.toFixed(2) + '</b></div>' +
        '<div><small>Ganancia neta</small><b class="' + (profit >= 0 ? 'pos' : 'neg') + '">' + (profit >= 0 ? '+' : '') + esc(curSym) + ' ' + profit.toFixed(2) + '</b></div>' +
        '<div><small>Yield / ROI</small><b class="' + (yieldPct >= 0 ? 'pos' : 'neg') + '">' + (yieldPct >= 0 ? '+' : '') + yieldPct.toFixed(1) + '%</b></div>' +
        '<div><small>Win Rate</small><b>' + winRate + '%</b></div>' +
        '<div><small>Picks resueltos</small><b>' + won + 'G · ' + lost + 'P</b></div>' +
      '</div>' +
      '<div class="box" style="margin-bottom:16px">' +
        '<h3>Registrar jugada</h3>' +
        '<form id="bkForm" class="bk-form">' +
          '<div><label>Partido</label><input id="bkMatch" required placeholder="Ej: Arsenal vs Chelsea"></div>' +
          '<div><label>Mercado / Pick</label><input id="bkMkt" required placeholder="Ej: Over 2.5 goles"></div>' +
          '<div><label>Cuota</label><input id="bkOdds" type="number" step="0.01" min="1.01" value="1.85" required></div>' +
          '<div><label>Stake (' + esc(curSym) + ')</label><input id="bkStake" type="number" step="0.5" min="0.5" value="' + recStake + '" required></div>' +
          '<div><label>Estado</label><select id="bkSt"><option value="pending">Pendiente</option><option value="won">Ganada</option><option value="lost">Perdida</option><option value="void">Nula</option></select></div>' +
          '<button type="submit" class="btn" style="padding:9px 16px">+ Agregar</button>' +
        '</form>' +
      '</div>' +
      '<div class="box"><h3>Historial de jugadas (' + d.bets.length + ') ' + (d.bets.length ? '<button type="button" class="nv" id="bkClear">Limpiar todo</button>' : '') + '</h3>' +
        '<div class="scroll"><table><tr><th>Fecha</th><th>Partido</th><th>Mercado</th><th>Cuota</th><th>Stake</th><th>Resultado</th><th>Neto</th><th>Acciones</th></tr>' +
          (d.bets.map(function (b) {
            var net = b.st === 'won' ? b.stake * (b.odds - 1) : b.st === 'lost' ? -b.stake : 0;
            var netStr = b.st === 'pending' ? '—' : ((net >= 0 ? '+' : '') + esc(curSym) + ' ' + net.toFixed(2));
            return '<tr><td>' + esc(b.date) + '</td><td><b>' + esc(b.match) + '</b></td><td>' + esc(b.mkt) + '</td><td>' + Number(b.odds).toFixed(2) + '</td><td>' + esc(curSym) + ' ' + Number(b.stake).toFixed(2) + '</td>' +
              '<td><span class="bk-st ' + b.st + '">' + (b.st === 'won' ? 'Ganada' : b.st === 'lost' ? 'Perdida' : b.st === 'void' ? 'Nula' : 'Pendiente') + '</span></td>' +
              '<td class="' + (net > 0 ? 'p' : '') + '" style="' + (net < 0 ? 'color:#ef4444;font-weight:700' : '') + '">' + netStr + '</td>' +
              '<td style="white-space:nowrap">' +
                '<button type="button" class="bk-st won" data-bst="won" data-bid="' + b.id + '" title="Marcar ganada">✓</button> ' +
                '<button type="button" class="bk-st lost" data-bst="lost" data-bid="' + b.id + '" title="Marcar perdida">✕</button> ' +
                '<button type="button" class="bk-st" data-bdel="' + b.id + '" title="Eliminar">🗑</button>' +
              '</td></tr>';
          }).join('') || '<tr><td colspan="8" style="color:var(--mut)">Aún no registras jugadas. Agrega tu primer pick arriba para llevar control real de tu bankroll.</td></tr>') +
        '</table></div></div>';
  }

  function renderCalc() {
    return '<div class="ev-grid">' +
      '<div class="box">' +
        '<h3>Datos de la apuesta</h3>' +
        '<div class="pm-field"><label>Probabilidad estimada (%)</label><input id="evProb" type="number" min="1" max="99" step="1" value="62"></div>' +
        '<div class="pm-field"><label>Cuota ofrecida por la casa (decimal)</label><input id="evOdds" type="number" min="1.01" max="50" step="0.01" value="1.85"></div>' +
        '<div class="pm-field"><label>Tu bank actual (S/)</label><input id="evBank" type="number" min="10" step="10" value="1000"></div>' +
        '<div class="pm-field"><label>Fracción de Kelly</label><select id="evFrac" style="width:100%;padding:10px 12px;border-radius:9px;border:1px solid var(--line);background:var(--bg2);color:var(--tx);font:inherit"><option value="0.25" selected>1/4 Kelly (Conservador · recomendado)</option><option value="0.5">1/2 Kelly (Moderado)</option><option value="1">Kelly completo (Agresivo)</option></select></div>' +
      '</div>' +
      '<div class="box">' +
        '<h3>Diagnóstico de valor</h3>' +
        '<div id="evOut"></div>' +
      '</div>' +
    '</div>';
  }

  function updateCalc() {
    var out = $('evOut');
    if (!out) return;
    var p = Math.max(1, Math.min(99, Number($('evProb').value) || 50)) / 100;
    var o = Math.max(1.01, Number($('evOdds').value) || 1.5);
    var bank = Math.max(0, Number($('evBank').value) || 0);
    var frac = Number($('evFrac').value) || 0.25;

    var fair = 1 / p;
    var impl = (1 / o) * 100;
    var edge = (p * o - 1) * 100;
    var b = o - 1;
    var kelly = Math.max(0, ((b * p - (1 - p)) / b)) * frac;
    var stake = bank * kelly;
    var good = edge > 0;

    out.innerHTML =
      '<div class="pm-prob" style="margin-bottom:10px;border-color:' + (good ? 'var(--em)' : '#ef4444') + '">' +
        '<div><h4>' + (good ? '✅ Apuesta con Valor Positivo (+EV)' : '⚠️ Sin Valor Matemático (-EV)') + '</h4>' +
        '<p>' + (good ? 'La cuota de la casa (' + o.toFixed(2) + ') supera la cuota justa (' + fair.toFixed(2) + '). Ventaja teórica a favor.' : 'Necesitas una cuota mayor a ' + fair.toFixed(2) + ' para tener ventaja estadística a largo plazo.') + '</p></div>' +
        '<span class="pm-badge ' + (good ? 'hi' : 'lo') + '">' + (edge >= 0 ? '+' : '') + edge.toFixed(1) + '% Edge</span>' +
      '</div>' +
      '<div class="ev-res">' +
        '<div><small>Cuota Justa</small><b style="color:var(--em)">' + fair.toFixed(2) + '</b></div>' +
        '<div><small>Prob. Implícita Casa</small><b>' + impl.toFixed(1) + '%</b></div>' +
        '<div><small>% Bank sugerido (Kelly)</small><b style="color:var(--am)">' + (kelly * 100).toFixed(2) + '%</b></div>' +
        '<div><small>Stake sugerido</small><b style="color:var(--em)">S/ ' + stake.toFixed(2) + '</b></div>' +
      '</div>';
  }

  function renderManual() {
    var q = state.manQ.trim().toLowerCase();
    var list = MANUAL.filter(function (it) {
      if (state.manCat !== 'all' && it.cat !== state.manCat) return false;
      if (q && (it.t + ' ' + it.d).toLowerCase().indexOf(q) === -1) return false;
      return true;
    });
    var catName = {};
    CATS.forEach(function (c) { catName[c[0]] = c[1]; });
    return '' +
      '<div class="chips" style="margin-bottom:12px">' +
        CATS.map(function (c) { return '<button type="button" data-mcat="' + c[0] + '"' + (state.manCat === c[0] ? ' class="on"' : '') + '>' + esc(c[1]) + '</button>'; }).join('') +
      '</div>' +
      '<input id="manQ" class="hoy-search" type="search" value="' + esc(state.manQ) + '" placeholder="🔍 Buscar concepto en el manual...">' +
      '<div class="man-grid">' +
        (list.map(function (it) {
          return '<article class="man-card"><small>' + esc(catName[it.cat] || it.cat) + '</small><h4>' + esc(it.t) + '</h4><p>' + esc(it.d) + '</p></article>';
        }).join('') || '<p class="sub">No hay conceptos que coincidan con tu búsqueda.</p>') +
      '</div>';
  }

  function render() {
    var body = $('hrBody');
    if (!body) return;
    sec.querySelectorAll('.hr-tab').forEach(function (b) { b.classList.toggle('on', b.dataset.hr === state.tab); });
    if (state.tab === 'bank') body.innerHTML = renderBank();
    else if (state.tab === 'calc') { body.innerHTML = renderCalc(); updateCalc(); }
    else body.innerHTML = renderManual();
  }

  sec.addEventListener('click', function (e) {
    var tab = e.target.closest('[data-hr]');
    if (tab) { state.tab = tab.dataset.hr; render(); return; }
    var mc = e.target.closest('[data-mcat]');
    if (mc) { state.manCat = mc.dataset.mcat; render(); return; }
    var stBtn = e.target.closest('[data-bst]');
    if (stBtn) {
      var d = loadBank(), id = Number(stBtn.dataset.bid);
      d.bets.forEach(function (b) { if (b.id === id) b.st = stBtn.dataset.bst; });
      saveBank(d); render(); return;
    }
    var delBtn = e.target.closest('[data-bdel]');
    if (delBtn) {
      var d2 = loadBank(), did = Number(delBtn.dataset.bdel);
      d2.bets = d2.bets.filter(function (b) { return b.id !== did; });
      saveBank(d2); render(); return;
    }
    if (e.target.id === 'bkClear') {
      var d3 = loadBank(); d3.bets = []; saveBank(d3); render();
    }
  });

  sec.addEventListener('submit', function (e) {
    if (e.target.id !== 'bkForm') return;
    e.preventDefault();
    var d = loadBank();
    d.bets.unshift({
      id: Date.now(),
      date: new Date().toLocaleDateString('es-PE', { day: '2-digit', month: '2-digit' }),
      match: $('bkMatch').value.trim(),
      mkt: $('bkMkt').value.trim(),
      odds: Number($('bkOdds').value) || 1.8,
      stake: Number($('bkStake').value) || 10,
      st: $('bkSt').value
    });
    saveBank(d);
    render();
  });

  sec.addEventListener('input', function (e) {
    if (['evProb', 'evOdds', 'evBank', 'evFrac'].indexOf(e.target.id) !== -1) { updateCalc(); return; }
    if (e.target.id === 'manQ') {
      state.manQ = e.target.value;
      render();
      var inp = $('manQ');
      if (inp) { inp.focus(); inp.setSelectionRange(inp.value.length, inp.value.length); }
    }
  });

  sec.addEventListener('change', function (e) {
    if (['bkInit', 'bkCur', 'bkMet', 'bkPct'].indexOf(e.target.id) !== -1) {
      var d = loadBank();
      d.initial = Math.max(10, Number($('bkInit').value) || 1000);
      d.currency = $('bkCur').value;
      d.method = $('bkMet').value;
      d.stakePct = Math.max(0.5, Number($('bkPct').value) || 2);
      saveBank(d);
      render();
    }
    if (e.target.id === 'evFrac') updateCalc();
  });

  function syncView() {
    var on = location.hash === '#herramientas';
    sec.classList.toggle('open', on);
    if (on) {
      document.body.classList.add('view-sec');
      render();
      sec.scrollIntoView();
    }
  }
  window.addEventListener('hashchange', syncView);
  syncView();
})();
