// rachas.js · Sección "Rachas" de PickMax. Calcula las rachas con los resultados de datos_ligas.json
(function () {
  const LIGAS = { PL: 'Premier League', PD: 'LaLiga', SA: 'Serie A', BL1: 'Bundesliga', FL1: 'Ligue 1' };
  // ok(golesPropios, golesRival) indica si el partido cumple el mercado
  const MERCADOS = {
    btts: { n: '🔁 BTTS', c: 'BTTS', ok: (f, c) => f > 0 && c > 0 },
    o25: { n: '📈 Más de 2.5 goles', c: '+2.5', ok: (f, c) => f + c > 2 },
    u25: { n: '📉 Menos de 2.5 goles', c: '-2.5', ok: (f, c) => f + c < 3 },
    win: { n: '🏆 Victoria', c: 'Victoria', ok: (f, c) => f > c },
    cs: { n: '🧤 Portería a cero', c: 'Portería 0', ok: (f, c) => c === 0 },
    gol: { n: '⚽ Marca gol', c: 'Marca', ok: (f) => f > 0 }
  };
  const s = { m: 'btts', liga: 'all', orden: 'racha', min: 1, pct: 0, q: '' };
  let equipos = [], actualizado = null;

  const esc = (t) => String(t).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
  const plano = (t) => t.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();
  const fecha = (d, o) => new Date(d).toLocaleString('es-PE', Object.assign({ timeZone: 'America/Lima' }, o));
  const porc = (l, ok) => l.length ? Math.round(100 * l.filter((p) => ok(p.f, p.c)).length / l.length) : null;

  function preparar(datos) {
    actualizado = datos.actualizado;
    const lista = [];
    for (const [cod, liga] of Object.entries(LIGAS)) {
      const partidos = datos[cod] && datos[cod].matches && datos[cod].matches.matches;
      if (!partidos) continue;
      const t = {};
      const eq = (e) => t[e.name] || (t[e.name] = { nombre: e.shortName || e.name, escudo: e.crest, liga, cod, jugados: [], prox: null });
      for (const p of [...partidos].sort((a, b) => a.utcDate.localeCompare(b.utcDate))) {
        const h = eq(p.homeTeam), a = eq(p.awayTeam), r = p.score.fullTime;
        if (p.status === 'FINISHED' && r.home != null) {
          h.jugados.push({ f: r.home, c: r.away, casa: true });
          a.jugados.push({ f: r.away, c: r.home, casa: false });
        } else if ((p.status === 'TIMED' || p.status === 'SCHEDULED') && new Date(p.utcDate) > Date.now()) {
          if (!h.prox) h.prox = { d: p.utcDate, rival: a.nombre, casa: true };
          if (!a.prox) a.prox = { d: p.utcDate, rival: h.nombre, casa: false };
        }
      }
      lista.push(...Object.values(t));
    }
    return lista;
  }

  function filas() {
    const ok = MERCADOS[s.m].ok, q = plano(s.q.trim());
    return equipos.map((e) => {
      const ult = e.jugados.slice(-40);
      let racha = 0;
      for (let i = ult.length - 1; i >= 0 && ok(ult[i].f, ult[i].c); i--) racha++;
      return Object.assign({}, e, {
        racha, total: ult.length, aciertos: ult.filter((p) => ok(p.f, p.c)).length, pct: porc(ult, ok),
        local: porc(ult.filter((p) => p.casa), ok), visita: porc(ult.filter((p) => !p.casa), ok)
      });
    }).filter((e) => e.total && e.racha >= s.min && e.pct >= s.pct && (s.liga === 'all' || e.cod === s.liga) &&
      (!q || plano(e.nombre + ' ' + e.liga).includes(q)))
      .sort((a, b) => s.orden === 'nombre' ? a.nombre.localeCompare(b.nombre, 'es')
        : s.orden === 'pct' ? b.pct - a.pct || b.racha - a.racha : b.racha - a.racha || b.pct - a.pct);
  }

  const CSS = `
#rachas{display:none}#rachas.open{display:block}
.rc-head{display:flex;justify-content:space-between;align-items:baseline;flex-wrap:wrap;gap:10px}.rc-head b{font-size:clamp(1.4rem,3.5vw,2.2rem)}
.rc-act{color:var(--mut);font-size:.86rem;margin:-18px 0 22px}.rc-act i{display:inline-block;width:8px;height:8px;border-radius:50%;background:var(--em);margin-right:8px}
.rc-f{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin-bottom:12px}
.rc-f select,.rc-f input{font:inherit;color:var(--tx);background:var(--card);border:1px solid var(--line);border-radius:10px;padding:11px 14px;width:100%;min-height:44px}
.rc-f .full{grid-column:1/-1}.rc-f .sec{background:var(--bg2)}.rc-f :hover{border-color:var(--em)}
#rachas table{min-width:760px}#rachas th{white-space:nowrap;cursor:default}#rachas td{white-space:nowrap}
#rachas td small{color:var(--mut);display:block}.rc-eq{display:flex;align-items:center;gap:10px}.rc-eq img{width:26px;height:26px;object-fit:contain;background:#eef3f1;border-radius:5px;padding:2px}
.rc-n{display:inline-block;background:rgba(245,184,46,.14);color:var(--am);border-radius:99px;padding:2px 12px;font-weight:800}`;

  const opciones = (l, v) => l.map(([k, t]) => `<option value="${k}"${k == v ? ' selected' : ''}>${esc(t)}</option>`).join('');
  const sel = (id, clave, cls, l, nombre) => `<select id="${id}" data-k="${clave}" class="${cls}" aria-label="${nombre}">${opciones(l, s[clave])}</select>`;
  const th = (t, ayuda) => `<th title="${ayuda}">${t} ⓘ</th>`;

  const sec = document.createElement('section');
  sec.id = 'rachas';
  sec.innerHTML = `<div class="wrap">
<div class="rc-head"><h2>Rachas</h2><b id="rcTotal" aria-live="polite"></b></div>
<p class="sub">Equipos con rachas activas cumpliendo condiciones de mercado en sus últimos 40 partidos como máximo. Selecciona un mercado para ver qué equipos están en racha.</p>
<p class="rc-act" id="rcAct">Cargando datos…</p>
<div class="rc-f">
${sel('rcM', 'm', 'full', Object.entries(MERCADOS).map(([k, v]) => [k, v.n]), 'Mercado')}
${sel('rcL', 'liga', '', [['all', '🌎 Todas las ligas'], ...Object.entries(LIGAS)], 'Liga')}
${sel('rcO', 'orden', '', [['racha', '📊 Orden: Racha'], ['pct', '📊 Orden: % Efectividad'], ['nombre', '📊 Orden: Equipo A-Z']], 'Orden')}
${sel('rcR', 'min', 'sec', [[1, '🔥 Racha: Todos'], [3, '🔥 Racha: 3+'], [5, '🔥 Racha: 5+'], [8, '🔥 Racha: 8+']], 'Racha mínima')}
${sel('rcP', 'pct', 'sec', [[0, '🎯 % Efectiv: Todos'], [50, '🎯 % Efectiv: 50%+'], [60, '🎯 % Efectiv: 60%+'], [70, '🎯 % Efectiv: 70%+'], [80, '🎯 % Efectiv: 80%+']], 'Efectividad mínima')}
<input id="rcQ" class="full" type="search" placeholder="🔍 Buscar equipo o liga…" aria-label="Buscar equipo o liga">
</div>
<div class="box scroll"><table><thead><tr><th>#</th><th>Equipos</th><th id="rcCol"></th>
${th('Racha activa', 'Partidos seguidos, hasta el último, en que se cumplió')}${th('Local/Visita', 'Efectividad en casa y fuera')}${th('Partidos', 'Partidos cumplidos sobre jugados')}<th>Próx. partido</th>
</tr></thead><tbody id="rcB"></tbody></table></div></div>`;

  document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);
  const ancla = document.getElementById('ligas');
  if (!ancla) return;
  ancla.before(sec);
  const $ = (id) => document.getElementById(id);
  const pc = (v) => v === null ? '—' : v + '%';

  function pintar() {
    const l = filas();
    $('rcCol').textContent = MERCADOS[s.m].c + ' %';
    $('rcTotal').textContent = l.length + (l.length === 1 ? ' Equipo' : ' Equipos');
    $('rcB').innerHTML = l.map((e, i) => `<tr><td>${i + 1}</td>
<td><div class="rc-eq"><img src="${esc(e.escudo || '')}" alt="" loading="lazy"><div>${esc(e.nombre)}<small>${esc(e.liga)}</small></div></div></td>
<td class="p">${e.pct}%</td><td><span class="rc-n">🔥 ${e.racha}</span></td>
<td>L ${pc(e.local)}<small>V ${pc(e.visita)}</small></td><td>${e.aciertos}/${e.total}</td>
<td>${e.prox ? `${e.prox.casa ? 'vs' : '@'} ${esc(e.prox.rival)}<small>${fecha(e.prox.d, { weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' })}</small>` : '—'}</td></tr>`).join('')
      || '<tr><td colspan="7">Ningún equipo cumple estos filtros.</td></tr>';
  }

  sec.addEventListener('input', (e) => {
    const k = e.target.id === 'rcQ' ? 'q' : e.target.dataset.k;
    s[k] = k === 'min' || k === 'pct' ? +e.target.value : e.target.value;
    pintar();
  });

  function vista() {
    const on = location.hash === '#rachas';
    sec.classList.toggle('open', on);
    if (on) { document.body.classList.add('view-sec'); sec.scrollIntoView(); }
  }
  window.addEventListener('hashchange', vista);
  vista();

  fetch('datos_ligas.json', { cache: 'no-cache' })
    .then((r) => { if (!r.ok) throw new Error(r.status); return r.json(); })
    .then((d) => {
      equipos = preparar(d);
      $('rcAct').innerHTML = '<i></i>Última actualización: ' + esc(fecha(actualizado, { day: 'numeric', month: 'short', year: 'numeric', hour: '2-digit', minute: '2-digit' })) + ' hora Lima';
      pintar();
    })
    .catch(() => { $('rcAct').textContent = 'No se pudieron cargar los datos. Recarga la página.'; });
})();
