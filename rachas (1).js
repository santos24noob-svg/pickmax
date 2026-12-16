// rachas.js · Sección "Rachas" de PickMax (JavaScript puro, sin build). Se carga como módulo.
import { MARKETS, LEAGUES, UPDATED_AT, getTeams } from './rachas-data.js';

const TZ = 'America/Lima';
const $ = (id) => document.getElementById(id);
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => '&#' + c.charCodeAt(0) + ';');
const plain = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase();
const state = { market: 'btts', league: 'all', sort: 'streak', min: 0, pct: 0, q: '' };

/* ---------- Lógica pura (fácil de reutilizar con la API real) ---------- */
export function applyFilters(rows, s) {
  const q = plain(s.q.trim());
  return rows
    .filter((t) => (s.league === 'all' || t.league === s.league) && t.streak >= s.min && t.pct >= s.pct)
    .filter((t) => !q || plain(t.name).includes(q) || plain(t.league).includes(q))
    .sort((a, b) => s.sort === 'name' ? a.name.localeCompare(b.name, 'es')
      : s.sort === 'pct' ? b.pct - a.pct || b.streak - a.streak
      : b.streak - a.streak || b.pct - a.pct);
}

function updatedLabel() {
  const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: TZ, day: 'numeric', month: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit', hour12: true })
    .formatToParts(new Date(UPDATED_AT)).map((x) => [x.type, x.value]));
  const meses = ['ene.', 'feb.', 'mar.', 'abr.', 'may.', 'jun.', 'jul.', 'ago.', 'sept.', 'oct.', 'nov.', 'dic.'];
  return `${p.day} ${meses[p.month - 1]} ${p.year}, ${p.hour}:${p.minute} ${p.dayPeriod === 'AM' ? 'a. m.' : 'p. m.'} hora Lima`;
}
function nextLabel(n) {
  const d = new Date(n.date).toLocaleDateString('es-PE', { timeZone: TZ, weekday: 'short', day: 'numeric', month: 'short' }).replace(/\./g, '');
  return `Próx.: ${n.home ? 'vs' : '@'} ${esc(n.rival)} · ${d} · ${n.home ? 'Local' : 'Visita'}`;
}

/* ---------- Componentes ---------- */
const Select = (id, cls, opts, val) =>
  `<select id="${id}" class="${cls}" aria-label="${esc(opts.find((o) => o[0] == val)[1])}">` +
  opts.map(([v, l]) => `<option value="${v}"${v == val ? ' selected' : ''}>${esc(l)}</option>`).join('') + '</select>';

function Filters() {
  const mk = MARKETS.map((m) => [m.id, m.label]);
  return `<div class="rc-filters">
    <div class="rc-line"><div class="rc-mkt"><span class="rc-ico" id="rcIco">${MARKETS[0].icon}</span>${Select('rcMkt', 'rc-dark rc-full', mk, state.market)}</div>
      <button class="rc-lupa" id="rcLupa" aria-label="Buscar equipo o liga" aria-expanded="false"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round"><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></svg></button></div>
    <input id="rcQ" class="rc-q" type="search" placeholder="Buscar equipo o liga…" aria-label="Buscar equipo o liga" hidden>
    <div class="rc-2">${Select('rcLg', 'rc-dark', [['all', 'Todas las ligas'], ...LEAGUES.map((l) => [l, l])], state.league)}
      ${Select('rcSort', 'rc-dark', [['streak', 'Orden: Racha'], ['pct', 'Orden: % Efectividad'], ['name', 'Orden: Equipo (A–Z)']], state.sort)}</div>
    <div class="rc-2">${Select('rcMin', 'rc-light', [[0, 'Racha: Todos'], [3, 'Racha: 3+'], [5, 'Racha: 5+'], [8, 'Racha: 8+']], state.min)}
      ${Select('rcPct', 'rc-light', [[0, '% Efectiv: Todos'], [60, '% Efectiv: 60%+'], [70, '% Efectiv: 70%+'], [80, '% Efectiv: 80%+']], state.pct)}</div>
  </div>`;
}

function TeamRow(t, m) {
  const dots = t.hist.map((h, i) => `<span class="rc-d ${h ? 'y' : 'n'}" aria-hidden="true">${h ? '✓' : '✕'}</span>`).join('');
  const label = 'Últimos 10 partidos, de más antiguo a más reciente: ' + t.hist.map((h) => (h ? 'cumplido' : 'no cumplido')).join(', ');
  return `<article class="rc-team">
    <div class="rc-id"><span class="rc-badge" style="background:hsl(${hashHue(t.name)} 45% 30%)">${esc(t.initials)}</span><div><b>${esc(t.name)}</b><small>${esc(t.league)}</small></div></div>
    <div class="rc-streak"><span class="rc-flame">🔥 ${t.streak}</span><small>${m.unit}</small></div>
    <div class="rc-eff"><div><b>${t.pct}%</b> <small>${t.hits}/${t.total}</small></div><div class="rc-bar"><i style="width:${t.pct}%"></i></div></div>
    <div class="rc-hist" role="img" aria-label="${label}">${dots}</div>
    <div class="rc-next">${nextLabel(t.next)}</div>
  </article>`;
}
const hashHue = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return Math.abs(h) % 360; };

/* ---------- Montaje ---------- */
const CSS = `
#rachas{display:none}#rachas.open{display:block}
.rc-head{display:flex;justify-content:space-between;align-items:baseline;gap:12px;flex-wrap:wrap}.rc-head h2{margin:0 0 10px}
.rc-count{font-weight:800;color:var(--em);font-size:1.05rem}
.rc-status{display:flex;align-items:center;gap:8px;flex-wrap:wrap;color:var(--mut);font-size:.88rem;margin:-14px 0 22px}
.rc-dot{width:9px;height:9px;border-radius:50%;background:var(--em);box-shadow:0 0 0 4px rgba(16,217,140,.18)}
.rc-filters{display:grid;gap:10px;margin-bottom:22px}.rc-2{display:grid;grid-template-columns:1fr 1fr;gap:10px}
.rc-line{display:flex;gap:10px}.rc-mkt{position:relative;flex:1}.rc-ico{position:absolute;left:14px;top:50%;transform:translateY(-50%);pointer-events:none;font-size:1.05rem}
.rc-filters select,.rc-q{font:inherit;color:var(--tx);border-radius:10px;padding:12px 14px;width:100%;min-height:46px}
.rc-dark{background:var(--card);border:1px solid var(--line)}.rc-full{padding-left:42px!important;font-weight:700}
.rc-light{background:transparent;border:1px solid #4b5a5f}.rc-light:hover,.rc-dark:hover{border-color:var(--em)}
.rc-lupa{flex:0 0 46px;border:1px solid var(--line);background:var(--card);color:var(--tx);border-radius:10px;cursor:pointer;display:grid;place-items:center}
.rc-lupa:hover,.rc-lupa[aria-expanded=true]{border-color:var(--em);color:var(--em)}
.rc-q{background:var(--bg2);border:1px solid var(--em)}
.rc-team{display:grid;grid-template-columns:minmax(190px,1.4fr) 120px 140px minmax(190px,1.2fr) minmax(190px,1.3fr);gap:14px;align-items:center;background:var(--card);border:1px solid var(--line);border-radius:14px;padding:14px 16px;margin-bottom:10px}
.rc-team:hover{border-color:var(--em)}.rc-team small{color:var(--mut);display:block}
.rc-id{display:flex;gap:12px;align-items:center;min-width:0}.rc-id b{display:block}
.rc-badge{flex:0 0 40px;height:40px;border-radius:50%;display:grid;place-items:center;font-weight:800;font-size:.8rem;color:#fff;border:1px solid rgba(255,255,255,.18)}
.rc-flame{display:inline-block;background:rgba(245,184,46,.14);color:var(--am);border:1px solid rgba(245,184,46,.45);border-radius:99px;padding:3px 12px;font-weight:800}
.rc-eff b{font-size:1.15rem;color:var(--em)}.rc-eff small{display:inline}.rc-bar{height:6px;border-radius:4px;background:var(--line);margin-top:6px;overflow:hidden}.rc-bar i{display:block;height:100%;background:var(--em)}
.rc-hist{display:flex;gap:4px}.rc-d{width:22px;height:22px;border-radius:6px;display:grid;place-items:center;font-size:.7rem;font-weight:800}
.rc-d.y{background:var(--em);color:#04150e}.rc-d.n{background:#2c3437;color:#b4c0bb}
.rc-next{font-size:.85rem;color:var(--mut)}
.rc-empty{text-align:center;padding:40px 16px;background:var(--card);border:1px dashed var(--line);border-radius:14px;color:var(--mut)}.rc-empty button{margin-top:12px}
@media(max-width:1000px){.rc-team{grid-template-columns:1fr 1fr}.rc-id{grid-column:1/-1}.rc-hist,.rc-next{grid-column:1/-1}}
@media(max-width:480px){.rc-2{grid-template-columns:1fr}}`;

function mount() {
  const anchor = $('ligas');
  if (!anchor) return;
  document.head.insertAdjacentHTML('beforeend', `<style>${CSS}</style>`);
  const sec = document.createElement('section');
  sec.id = 'rachas';
  sec.innerHTML = `<div class="wrap">
    <div class="rc-head"><h2>Rachas</h2><span class="rc-count" id="rcCount" aria-live="polite"></span></div>
    <p class="sub">Equipos con rachas activas cumpliendo condiciones de mercado en sus últimos 40 partidos. Selecciona un mercado para ver qué equipos están en racha.</p>
    <p class="rc-status"><i class="rc-dot"></i><span>Última actualización: ${updatedLabel()}</span><span class="pill">Datos de ejemplo</span></p>
    ${Filters()}<div id="rcList"></div></div>`;
  anchor.parentNode.insertBefore(sec, anchor);

  const draw = () => {
    const m = MARKETS.find((x) => x.id === state.market);
    const rows = applyFilters(getTeams(state.market), state);
    $('rcIco').textContent = m.icon;
    $('rcCount').textContent = `${rows.length} ${rows.length === 1 ? 'Equipo' : 'Equipos'}`;
    $('rcList').innerHTML = rows.length ? rows.map((t) => TeamRow(t, m)).join('')
      : `<div class="rc-empty">Ningún equipo cumple estos filtros.<br><button class="btn ghost" id="rcClear">Limpiar filtros</button></div>`;
  };
  const bind = (id, key, num) => $(id).addEventListener('change', (e) => { state[key] = num ? +e.target.value : e.target.value; draw(); });
  bind('rcMkt', 'market'); bind('rcLg', 'league'); bind('rcSort', 'sort'); bind('rcMin', 'min', 1); bind('rcPct', 'pct', 1);
  $('rcQ').addEventListener('input', (e) => { state.q = e.target.value; draw(); });
  $('rcQ').addEventListener('keydown', (e) => { if (e.key === 'Escape') toggleSearch(false); });
  $('rcLupa').addEventListener('click', () => toggleSearch($('rcQ').hidden));
  $('rcList').addEventListener('click', (e) => {
    if (!e.target.closest('#rcClear')) return;
    Object.assign(state, { league: 'all', sort: 'streak', min: 0, pct: 0, q: '' });
    $('rcLg').value = 'all'; $('rcSort').value = 'streak'; $('rcMin').value = 0; $('rcPct').value = 0; $('rcQ').value = '';
    draw();
  });
  function toggleSearch(open) {
    $('rcQ').hidden = !open; $('rcLupa').setAttribute('aria-expanded', open);
    if (open) $('rcQ').focus(); else { $('rcQ').value = ''; state.q = ''; draw(); }
  }

  // Vista propia: se abre con #rachas (la barra de navegación ya tiene ese enlace)
  const sync = () => {
    const on = location.hash === '#rachas';
    sec.classList.toggle('open', on);
    if (on) { document.body.classList.add('view-sec'); sec.scrollIntoView(); }
  };
  window.addEventListener('hashchange', sync);
  draw(); sync();
}
mount();
