/* PickMax · Inicio Premium Animado: Ticker en vivo, PickMax Pulse interactivo y Bento Grid */
(function () {
  var LEAGUES = {
    PL: 'Premier League', PD: 'LaLiga', SA: 'Serie A', FL1: 'Ligue 1',
    BL1: 'Bundesliga', PPL: 'Primeira Liga', BJL: '1A Pro League', AUL: 'A-League', SCO: 'Scottish Premiership',
    CL: 'Champions League', EL: 'Europa League', ECL: 'Conference League'
  };
  var TZ = 'America/Lima';
  var P = null, J = null;
  var curTab = 0, timer = null, hovered = false;

  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return '&#' + c.charCodeAt(0) + ';'; }); }
  function $(id) { return document.getElementById(id); }

  function getTopRadar() {
    if (!P || !P.L) return null;
    var best = null, today = new Date().toLocaleDateString('en-CA', { timeZone: TZ });
    Object.keys(LEAGUES).forEach(function (c) {
      var L = P.L[c]; if (!L || !L.ms || !L.table) return;
      L.ms.forEach(function (m) {
        var day = new Date(m.d).toLocaleDateString('en-CA', { timeZone: TZ });
        if (day < today) return;
        var rH = L.table.filter(function (x) { return x.t.n === m.H.n; })[0];
        var rA = L.table.filter(function (x) { return x.t.n === m.A.n; })[0];
        var ppgH = rH && rH.pj ? rH.pts / rH.pj : 1.2, ppgA = rA && rA.pj ? rA.pts / rA.pj : 1.2;
        var diff = Math.abs((ppgH + 0.22) - ppgA);
        var favHome = (ppgH + 0.22) >= ppgA;
        var pct = Math.min(93, Math.round(62 + diff * 25));
        if (!best || pct > best.pct) {
          best = {
            lg: c, lgName: LEAGUES[c], m: m, pct: pct,
            pick: (favHome ? 'Gana ' + m.H.n : 'Gana visita · ' + m.A.n),
            desc: (favHome ? m.H.n : m.A.n) + ' domina el cruce con ' + (favHome ? ppgH : ppgA).toFixed(2) + ' pts/pdo frente a ' + (favHome ? ppgA : ppgH).toFixed(2) + ' de su rival.'
          };
        }
      });
    });
    return best;
  }

  function getTopStreak() {
    if (!P || !P.L) return null;
    var best = null;
    Object.keys(LEAGUES).forEach(function (c) {
      var L = P.L[c]; if (!L || !L.ms || !L.table) return;
      L.table.forEach(function (row) {
        var fin = L.ms.filter(function (m) {
          return m.s === 'FINISHED' && m.h != null && (m.H.n === row.t.n || m.A.n === row.t.n);
        }).sort(function (a, b) { return new Date(a.d) - new Date(b.d); });
        if (fin.length < 4) return;
        var k = 0;
        for (var i = fin.length - 1; i >= 0; i--) {
          var m = fin[i], f = m.H.n === row.t.n ? m.h : m.a, g = m.H.n === row.t.n ? m.a : m.h;
          if (f > 0 && g > 0) k++; else break;
        }
        var ac = fin.filter(function (m) { return m.h > 0 && m.a > 0; }).length;
        var pct = Math.round(100 * ac / fin.length);
        if (!best || k > best.k || (k === best.k && pct > best.pct)) {
          best = { lg: c, lgName: LEAGUES[c], team: row.t, k: k, pct: pct, ac: ac, tot: fin.length };
        }
      });
    });
    return best;
  }

  function getTopPlayer() {
    if (!J || !J.ligas) return null;
    var best = null;
    Object.keys(J.ligas).forEach(function (c) {
      (J.ligas[c].jugadores || []).forEach(function (p) {
        if (p.pj < 5 || p.miss || !p.m || !p.m.length) return;
        var win = p.m.slice(-10);
        var racha = 0; for (var i = win.length - 1; i >= 0 && win[i][3] >= 1; i--) racha++;
        var hits = win.filter(function (x) { return x[3] >= 1; }).length;
        var pct = Math.round(100 * hits / win.length);
        var sc = racha * 10 + pct;
        if (!best || sc > best.sc) best = { cod: c, lgName: LEAGUES[c] || c, p: p, racha: racha, hits: hits, n: win.length, pct: pct, sc: sc };
      });
    });
    return best;
  }

  function renderPulse() {
    var body = $('pmPulseBody');
    if (!body) return;
    document.querySelectorAll('#pmPulseTabs button').forEach(function (b, idx) { b.classList.toggle('on', idx === curTab); });

    if (curTab === 0) {
      var r = getTopRadar();
      if (!r) { body.innerHTML = '<div class="pm-skel" style="height:160px"></div>'; return; }
      var dt = new Date(r.m.d).toLocaleDateString('es-PE', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' });
      var hr = new Date(r.m.d).toLocaleTimeString('es-PE', { timeZone: TZ, hour: '2-digit', minute: '2-digit', hour12: false });
      body.innerHTML =
        '<div><span class="pulse-ey">⚡ RADAR · SEÑAL DESTACADA · ' + esc(r.lgName) + '</span></div>' +
        '<div class="pulse-match">' +
          '<div class="pulse-crests">' +
            (r.m.H.c ? '<img src="' + esc(r.m.H.c) + '" alt="" onerror="this.remove()">' : '') +
            (r.m.A.c ? '<img src="' + esc(r.m.A.c) + '" alt="" onerror="this.remove()">' : '') +
          '</div>' +
          '<div style="text-align:right"><div class="pulse-big">' + r.pct + '%</div><small style="color:#9ca3af;font-size:.7rem;font-family:ui-monospace,monospace">CONFIANZA</small></div>' +
        '</div>' +
        '<div><h3 class="pulse-title">' + esc(r.pick) + '</h3><p class="pulse-desc">' + esc(r.m.H.n) + ' vs ' + esc(r.m.A.n) + ' · ' + esc(r.desc) + '</p></div>' +
        '<div class="pulse-foot"><small>' + esc(dt) + ' · ' + hr + ' LIMA</small><button type="button" class="pulse-act" id="pulseOpenMatch">Abrir análisis →</button></div>';
      var btn = $('pulseOpenMatch');
      if (btn) btn.onclick = function () { document.dispatchEvent(new CustomEvent('pm:openmatch', { detail: { lg: r.lg, h: r.m.H.n, a: r.m.A.n, d: r.m.d } })); };
    } else if (curTab === 1) {
      var st = getTopStreak();
      if (!st) { body.innerHTML = '<div class="pm-skel" style="height:160px"></div>'; return; }
      body.innerHTML =
        '<div><span class="pulse-ey">🔥 RACHA ACTIVA #1 · AMBOS MARCAN (BTTS)</span></div>' +
        '<div class="pulse-match">' +
          '<div class="pulse-crests">' + (st.team.c ? '<img src="' + esc(st.team.c) + '" alt="" onerror="this.remove()">' : '') + '</div>' +
          '<div style="text-align:right"><div class="pulse-big">🔥 ' + st.k + '</div><small style="color:#9ca3af;font-size:.7rem;font-family:ui-monospace,monospace">SEGUIDOS</small></div>' +
        '</div>' +
        '<div><h3 class="pulse-title">' + esc(st.team.n) + ' · ' + st.pct + '% BTTS</h3><p class="pulse-desc">' + esc(st.lgName) + ' · Cumplió ambos anotan en ' + st.ac + ' de ' + st.tot + ' encuentros esta temporada (cuota justa ' + (100 / Math.max(1, st.pct)).toFixed(2) + ').</p></div>' +
        '<div class="pulse-foot"><small>19 MERCADOS EN VIVO</small><a class="pulse-act" href="#rachas">Explorar Rachas →</a></div>';
    } else {
      var jp = getTopPlayer();
      if (!jp) { body.innerHTML = '<div class="pm-skel" style="height:160px"></div>'; return; }
      body.innerHTML =
        '<div><span class="pulse-ey">🎯 JUGADOR EN RACHA · 1+ TIRO AL ARCO</span></div>' +
        '<div class="pulse-match">' +
          '<div style="display:flex;align-items:center;gap:10px"><span style="width:44px;height:44px;border-radius:50%;background:rgba(48,209,88,.16);border:1px solid rgba(48,209,88,.4);display:grid;place-items:center;font-weight:800;color:#30d158">' + esc(jp.p.p) + '</span><div><strong style="color:#fff;display:block;font-size:1rem">' + esc(jp.p.n) + '</strong><small style="color:#9ca3af">' + esc(jp.p.t) + ' · ' + esc(jp.lgName) + '</small></div></div>' +
          '<div style="text-align:right"><div class="pulse-big">' + jp.pct + '%</div><small style="color:#9ca3af;font-size:.7rem;font-family:ui-monospace,monospace">' + jp.hits + ' DE ' + jp.n + '</small></div>' +
        '</div>' +
        '<div><h3 class="pulse-title">🔥 ' + jp.racha + ' partidos seguidos rematando al arco</h3><p class="pulse-desc">Suma ' + jp.p.tot.st + ' tiros a puerta y ' + jp.p.tot.g + ' goles en ' + jp.p.pj + ' partidos de la temporada.</p></div>' +
        '<div class="pulse-foot"><small>BASE DE 4,795 JUGADORES</small><a class="pulse-act" href="#rachas-jugadores">Ver Jugadores →</a></div>';
    }
  }

  function renderTickerAndKpis() {
    var totalMatches = 0, totalTeams = 0;
    if (P && P.L) {
      Object.keys(LEAGUES).forEach(function (c) {
        var L = P.L[c]; if (!L) return;
        totalMatches += (L.ms || []).filter(function (m) { return m.s === 'FINISHED'; }).length;
        totalTeams += (L.table || []).length;
      });
    }
    var totalJug = 0;
    if (J && J.ligas) Object.keys(J.ligas).forEach(function (c) { totalJug += (J.ligas[c].jugadores || []).length; });

    if ($('hmMatches') && totalMatches) $('hmMatches').textContent = totalMatches.toLocaleString('es-PE') + '+';
    if ($('hmPlayers') && totalJug) $('hmPlayers').textContent = totalJug.toLocaleString('es-PE');
    if ($('hmTeams') && totalTeams) $('hmTeams').textContent = totalTeams;

    var tk = $('pmTickerTrack');
    if (!tk || !P) return;
    var r = getTopRadar(), st = getTopStreak(), jp = getTopPlayer();
    var items = [
      { dot: 'red', html: '<b>RADAR EN VIVO</b> · Cruces de alta confianza por fecha', href: '#radar' },
      r ? { dot: '', html: '<b>TOP SEÑAL:</b> ' + esc(r.pick) + ' (' + r.pct + '%) · ' + esc(r.lgName), href: '#radar' } : null,
      st ? { dot: '', html: '<b>RACHA #1 BTTS:</b> ' + esc(st.team.n) + ' · 🔥 ' + st.k + ' seguidos (' + st.pct + '%)', href: '#rachas' } : null,
      jp ? { dot: 'blue', html: '<b>JUGADOR TOP:</b> ' + esc(jp.p.n) + ' (' + esc(jp.p.t) + ') · ' + jp.hits + '/' + jp.n + ' al arco', href: '#rachas-jugadores' } : null,
      totalJug ? { dot: 'blue', html: '<b>' + totalJug.toLocaleString('es-PE') + ' JUGADORES</b> · 8 competiciones europeas y UEFA', href: '#ligas' } : null,
      { dot: '', html: '<b>✨ LO MÁS PROBABLE:</b> Probabilidad y explicación en cada partido', href: '#hoy' }
    ].filter(Boolean);
    var chunk = items.map(function (it) {
      return '<a class="pm-tk-item" href="' + it.href + '"><i class="pm-tk-dot ' + it.dot + '"></i><span>' + it.html + '</span></a>';
    }).join('');
    tk.innerHTML = chunk + chunk;
  }

  function startCycle() {
    if (timer) clearInterval(timer);
    timer = setInterval(function () {
      if (hovered) return;
      curTab = (curTab + 1) % 3;
      renderPulse();
    }, 6500);
  }

  var pt = $('pmPulseTabs');
  if (pt) pt.addEventListener('click', function (e) {
    var b = e.target.closest('button[data-pt]');
    if (!b) return;
    curTab = Number(b.dataset.pt);
    renderPulse();
  });
  var pc = $('pmPulseCard');
  if (pc) {
    pc.addEventListener('mouseenter', function () { hovered = true; });
    pc.addEventListener('mouseleave', function () { hovered = false; });
  }

  function refresh() {
    renderTickerAndKpis();
    renderPulse();
  }
  document.addEventListener('pmdata', function () { P = window.PMD; refresh(); });
  document.addEventListener('pmjugadores', function () { J = window.PMJ; refresh(); });
  if (window.PMD) P = window.PMD;
  if (window.PMJ) J = window.PMJ;
  refresh();
  startCycle();
})();
