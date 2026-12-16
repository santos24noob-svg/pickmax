// actualizar.js · Node 18 o superior · sin dependencias
// Uso: FD_TOKEN=tu_token node actualizar.js   (genera datos_ligas.json)
//
// Fuentes gratuitas:
//  - football-data.org: calendario, resultados, tabla y goleadores (plan gratis, 10 solicitudes por minuto)
//  - football-data.co.uk: estadísticas por partido (remates, tiros al arco, córners, faltas, tarjetas, offsides si vienen)
const fs = require('fs');

const TOKEN = process.env.FD_TOKEN;
if (!TOKEN) { console.error('Falta la variable FD_TOKEN (tu token de football-data.org).'); process.exit(1); }

// código football-data.org -> código del CSV en football-data.co.uk
const LIGAS = { PL: 'E0', PD: 'SP1', SA: 'I1', FL1: 'F1', BL1: 'D1' };

const hoy = new Date();
const YR = hoy.getUTCMonth() >= 6 ? hoy.getUTCFullYear() : hoy.getUTCFullYear() - 1; // la temporada empieza en agosto
const CARPETA = String(YR).slice(2) + String(YR + 1).slice(2); // 2026 -> "2627"
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function fd(path) {
  const r = await fetch('https://api.football-data.org/v4' + path, { headers: { 'X-Auth-Token': TOKEN } });
  if (!r.ok) throw new Error('football-data.org respondió ' + r.status + ' en ' + path);
  const j = await r.json();
  await sleep(6500); // respeta el límite del plan gratis
  return j;
}

function partirCsv(l) {
  const o = []; let cur = '', q = false;
  for (const ch of l) {
    if (ch === '"') q = !q;
    else if (ch === ',' && !q) { o.push(cur); cur = ''; }
    else cur += ch;
  }
  o.push(cur);
  return o;
}

async function csv(codigo) {
  const url = 'https://www.football-data.co.uk/mmz4281/' + CARPETA + '/' + codigo + '.csv';
  const r = await fetch(url);
  if (!r.ok) throw new Error('CSV ' + r.status + ' en ' + url);
  const lineas = (await r.text()).replace(/^\uFEFF/, '').split(/\r?\n/).filter(Boolean);
  const cab = partirCsv(lineas[0]);
  return lineas.slice(1).map((l) => { const c = partirCsv(l), o = {}; cab.forEach((h, i) => (o[h] = c[i])); return o; });
}

// Los dos sitios escriben distinto los nombres de los equipos. Esto los une.
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase()
  .replace(/[.'’]/g, '').replace(/[-&]/g, ' ').replace(/\s+/g, ' ').trim();

// Nombre del CSV (normalizado) -> texto que aparece en football-data.org. Si ves una advertencia, agrega aquí el equipo.
const ALIAS = {
  'man city': 'manchester city', 'man united': 'manchester united', 'nottm forest': 'nottingham forest',
  'wolves': 'wolverhampton', 'ath madrid': 'atletico', 'ath bilbao': 'athletic', 'sociedad': 'real sociedad',
  'vallecano': 'rayo', 'espanol': 'espanyol', 'inter': 'internazionale', 'paris sg': 'paris saint germain',
  'st etienne': 'saint etienne', 'mgladbach': 'monchengladbach', 'ein frankfurt': 'frankfurt',
  'fc koln': 'koln', 'bayern munich': 'bayern'
};

function emparejar(nombreCsv, equipos) {
  const k = ALIAS[norm(nombreCsv)] || norm(nombreCsv), kt = k.split(' ');
  let mejor = null, ms = 0;
  for (const e of equipos) for (const c of e.cands) {
    const ct = c.split(' ');
    let s = 0;
    if (c === k) s = 4;
    else if (kt.every((t) => ct.includes(t))) s = 3 - ct.length / 100;
    else if (k.length >= 4 && c.includes(k)) s = 2;
    if (s > ms) { ms = s; mejor = e; }
  }
  return mejor;
}

const STATS = ['S', 'ST', 'C', 'F', 'O']; // remates, tiros al arco, córners, faltas, offsides (columnas HS/AS, HST/AST...)
const CLAVES = { S: ['s', 'sa'], ST: ['st', 'sta'], C: ['c', 'ca'], F: ['fa', 'fas'], O: ['of', 'ofr'] };
const num = (v) => (v === undefined || v === '' ? NaN : Number(v));

function calcular(filas, equipos, sinPareja) {
  const T = {}, cache = {}, K = { c: [0, 0], t: [0, 0] };
  const clave = (n) => (n in cache ? cache[n] : (cache[n] = (emparejar(n, equipos) || {}).key || (sinPareja.add(n), null)));
  const equipo = (k) => T[k] || (T[k] = { pj: 0, o25: 0, bt: 0, gf: 0, ga: 0, sum: {}, cnt: {} });
  const sumar = (t, k, v) => { if (Number.isFinite(v)) { t.sum[k] = (t.sum[k] || 0) + v; t.cnt[k] = (t.cnt[k] || 0) + 1; } };
  const tarj = (r, l) => num(r[l + 'Y']) + (num(r[l + 'R']) || 0);

  for (const r of filas) {
    if (!r.HomeTeam) continue;
    const gh = num(r.FTHG), ga = num(r.FTAG);
    if (!Number.isFinite(gh) || !Number.isFinite(ga)) continue; // partido sin jugar
    const kh = clave(r.HomeTeam), ka = clave(r.AwayTeam);
    if (!kh || !ka) continue;
    for (const [k, m, o, gf, gc] of [[kh, 'H', 'A', gh, ga], [ka, 'A', 'H', ga, gh]]) {
      const t = equipo(k);
      t.pj++; t.gf += gf; t.ga += gc;
      if (gf + gc > 2) t.o25++;
      if (gf > 0 && gc > 0) t.bt++;
      for (const s of STATS) { sumar(t, CLAVES[s][0], num(r[m + s])); sumar(t, CLAVES[s][1], num(r[o + s])); }
      sumar(t, 't', tarj(r, m)); sumar(t, 'tr', tarj(r, o));
      // remates por condición: local (L) o visita (V)
      sumar(t, m === 'H' ? 'sL' : 'sV', num(r[m + 'S']));
      sumar(t, m === 'H' ? 'saL' : 'saV', num(r[o + 'S']));
      // tiros al arco por condición: local (L) o visita (V)
      sumar(t, m === 'H' ? 'stL' : 'stV', num(r[m + 'ST']));
      sumar(t, m === 'H' ? 'staL' : 'staV', num(r[o + 'ST']));
      // córners, faltas y tarjetas por condición: local (L) o visita (V)
      const cond = m === 'H' ? 'L' : 'V';
      sumar(t, 'c' + cond, num(r[m + 'C'])); sumar(t, 'ca' + cond, num(r[o + 'C']));
      sumar(t, 'fa' + cond, num(r[m + 'F'])); sumar(t, 'fas' + cond, num(r[o + 'F']));
      sumar(t, 't' + cond, tarj(r, m)); sumar(t, 'tr' + cond, tarj(r, o));
    }
    const c = num(r.HC) + num(r.AC), t = tarj(r, 'H') + tarj(r, 'A');
    if (Number.isFinite(c)) { K.c[0] += c; K.c[1]++; }
    if (Number.isFinite(t)) { K.t[0] += t; K.t[1]++; }
  }

  const stats = {};
  for (const [k, t] of Object.entries(T)) {
    const o = { pj: t.pj, o25: Math.round((100 * t.o25) / t.pj), bt: Math.round((100 * t.bt) / t.pj), g: +(t.gf / t.pj).toFixed(2), gc: +(t.ga / t.pj).toFixed(2) };
    for (const c of ['s', 'sa', 'st', 'sta', 'c', 'ca', 'fa', 'fas', 'of', 'ofr', 't', 'tr', 'sL', 'saL', 'sV', 'saV', 'stL', 'staL', 'stV', 'staV',
      'cL', 'caL', 'cV', 'caV', 'faL', 'fasL', 'faV', 'fasV', 'tL', 'trL', 'tV', 'trV']) {
      if (t.cnt[c]) o[c] = +(t.sum[c] / t.cnt[c]).toFixed(2);
    }
    if (t.cnt.sL) o.pjL = t.cnt.sL;
    if (t.cnt.sV) o.pjV = t.cnt.sV;
    if (t.cnt.stL) o.pjStL = t.cnt.stL; // partidos con datos de tiros al arco
    if (t.cnt.stV) o.pjStV = t.cnt.stV;
    if (t.cnt.cL) o.pjCL = t.cnt.cL; // partidos con datos de córners
    if (t.cnt.cV) o.pjCV = t.cnt.cV;
    if (t.cnt.faL) o.pjFL = t.cnt.faL; // partidos con datos de faltas
    if (t.cnt.faV) o.pjFV = t.cnt.faV;
    if (t.cnt.tL) o.pjTL = t.cnt.tL; // partidos con datos de tarjetas
    if (t.cnt.tV) o.pjTV = t.cnt.tV;
    stats[k] = o;
  }
  const kpi = { c: K.c[1] ? +(K.c[0] / K.c[1]).toFixed(2) : null, t: K.t[1] ? +(K.t[0] / K.t[1]).toFixed(2) : null };
  return { stats, kpi };
}

const equipoLite = (t) => ({ shortName: t.shortName, name: t.name, crest: t.crest });

// Calcula métricas básicas (goles, +2.5, BTTS) desde partidos finalizados cuando no hay CSV
function statsDesdePartidos(ms) {
  const T = {};
  const get = (k) => T[k] || (T[k] = { pj: 0, o25: 0, bt: 0, gf: 0, ga: 0 });
  for (const m of ms) {
    if (m.status !== 'FINISHED' || m.score?.fullTime?.home == null || m.score?.fullTime?.away == null) continue;
    const gh = Number(m.score.fullTime.home), ga = Number(m.score.fullTime.away);
    const kh = m.homeTeam.shortName || m.homeTeam.name, ka = m.awayTeam.shortName || m.awayTeam.name;
    for (const [k, gf, gc] of [[kh, gh, ga], [ka, ga, gh]]) {
      const t = get(k);
      t.pj++; t.gf += gf; t.ga += gc;
      if (gf + gc > 2) t.o25++;
      if (gf > 0 && gc > 0) t.bt++;
    }
  }
  const stats = {};
  for (const [k, t] of Object.entries(T)) {
    stats[k] = { pj: t.pj, o25: Math.round((100 * t.o25) / t.pj), bt: Math.round((100 * t.bt) / t.pj), g: +(t.gf / t.pj).toFixed(2), gc: +(t.ga / t.pj).toFixed(2) };
  }
  return { stats, kpi: { c: null, t: null } };
}

const ESPN_COPAS = { EL: 'uefa.europa', ECL: 'uefa.europa.conf' };
const ESPN_ST = { STATUS_FULL_TIME: 'FINISHED', STATUS_IN_PROGRESS: 'IN_PLAY', STATUS_FIRST_HALF: 'IN_PLAY', STATUS_SECOND_HALF: 'IN_PLAY', STATUS_HALFTIME: 'PAUSED', STATUS_POSTPONED: 'POSTPONED', STATUS_CANCELED: 'CANCELLED' };

async function cargarEspn(slug, prevMatches) {
  const stRes = await fetch('https://site.api.espn.com/apis/v2/sports/soccer/' + slug + '/standings');
  if (!stRes.ok) throw new Error('ESPN standings ' + stRes.status);
  const stJson = await stRes.json();
  const entries = stJson.children?.[0]?.standings?.entries || [];
  const val = (e, name) => Number((e.stats || []).find((s) => s.name === name)?.value || 0);
  const table = entries.map((e, i) => ({
    position: val(e, 'rank') || (i + 1),
    team: { shortName: e.team.shortDisplayName || e.team.displayName, name: e.team.displayName, crest: e.team.logos?.[0]?.href || '' },
    playedGames: val(e, 'gamesPlayed'), won: val(e, 'wins'), draw: val(e, 'ties'), lost: val(e, 'losses'),
    goalsFor: val(e, 'pointsFor'), goalsAgainst: val(e, 'pointsAgainst'), goalDifference: val(e, 'pointDifferential'), points: val(e, 'points')
  }));

  const map = new Map();
  for (const pm of prevMatches || []) {
    map.set(pm.utcDate + '|' + pm.homeTeam.name + '|' + pm.awayTeam.name, pm);
  }
  // Consulta la jornada actual y una ventana de fechas recientes/próximas
  const urls = ['https://site.api.espn.com/apis/site/v2/sports/soccer/' + slug + '/scoreboard'];
  for (let d = -10; d <= 10; d++) {
    const dt = new Date(Date.now() + d * 864e5).toISOString().slice(0, 10).replace(/-/g, '');
    urls.push('https://site.api.espn.com/apis/site/v2/sports/soccer/' + slug + '/scoreboard?dates=' + dt);
  }
  for (const u of urls) {
    try {
      const r = await fetch(u);
      if (!r.ok) continue;
      const j = await r.json();
      for (const ev of j.events || []) {
        const comp = ev.competitions?.[0];
        const hc = comp?.competitors?.find((c) => c.homeAway === 'home');
        const ac = comp?.competitors?.find((c) => c.homeAway === 'away');
        if (!hc || !ac) continue;
        const status = ESPN_ST[ev.status?.type?.name] || 'SCHEDULED';
        const hasScore = status === 'FINISHED' || status === 'IN_PLAY' || status === 'PAUSED';
        const m = {
          matchday: Number(ev.week?.number || 1),
          utcDate: ev.date,
          status,
          score: { fullTime: hasScore ? { home: Number(hc.score), away: Number(ac.score) } : { home: null, away: null } },
          homeTeam: { shortName: hc.team.shortDisplayName || hc.team.displayName, name: hc.team.displayName, crest: hc.team.logo || '' },
          awayTeam: { shortName: ac.team.shortDisplayName || ac.team.displayName, name: ac.team.displayName, crest: ac.team.logo || '' }
        };
        map.set(m.utcDate + '|' + m.homeTeam.name + '|' + m.awayTeam.name, m);
      }
    } catch (_) { /* ignora día individual si falla */ }
  }
  const ms = [...map.values()].sort((a, b) => new Date(a.utcDate) - new Date(b.utcDate));
  const { stats, kpi } = statsDesdePartidos(ms);
  return { standings: { season: { startDate: YR + '-09-01' }, standings: [{ table }] }, matches: { matches: ms }, scorers: null, stats, kpi };
}

(async () => {
  let previo = {};
  try { previo = JSON.parse(fs.readFileSync('datos_ligas.json', 'utf8')); } catch (e) { /* primera vez */ }
  const out = { actualizado: new Date().toISOString() };

  for (const [code, csvCode] of Object.entries({ ...LIGAS, CL: null })) {
    console.log('→', code, 'temporada', YR);
    try {
      const standings = await fd('/competitions/' + code + '/standings?season=' + YR);
      const matches = await fd('/competitions/' + code + '/matches?season=' + YR);
      let scorers = null;
      try { scorers = await fd('/competitions/' + code + '/scorers?limit=20&season=' + YR); } catch (e) { console.warn('  sin goleadores:', e.message); }

      const msClean = matches.matches.map((m) => ({
        matchday: m.matchday, utcDate: m.utcDate, status: m.status,
        score: { fullTime: m.score.fullTime },
        homeTeam: equipoLite(m.homeTeam), awayTeam: equipoLite(m.awayTeam)
      }));

      let stats = {}, kpi = {};
      if (csvCode) {
        const equipos = standings.standings[0].table.map((x) => ({
          key: x.team.shortName || x.team.name,
          cands: [norm(x.team.name), norm(x.team.shortName || '')].filter(Boolean)
        }));
        const sinPareja = new Set();
        try { ({ stats, kpi } = calcular(await csv(csvCode), equipos, sinPareja)); } catch (e) { console.warn('  sin estadísticas de partido:', e.message); }
        if (sinPareja.size) console.warn('  ⚠ Equipos sin pareja (agrégalos a ALIAS):', [...sinPareja].join(', '));
      } else {
        ({ stats, kpi } = statsDesdePartidos(msClean));
      }

      out[code] = { standings, matches: { matches: msClean }, scorers, stats, kpi };
    } catch (e) {
      console.warn('  ✗ ' + code + ' falló (' + e.message + '). Se conservan los datos anteriores.');
      if (previo[code]) out[code] = previo[code];
    }
  }

  for (const [code, slug] of Object.entries(ESPN_COPAS)) {
    console.log('→', code, '(ESPN:', slug + ')');
    try {
      out[code] = await cargarEspn(slug, previo[code]?.matches?.matches);
    } catch (e) {
      console.warn('  ✗ ' + code + ' falló (' + e.message + '). Se conservan los datos anteriores.');
      if (previo[code]) out[code] = previo[code];
    }
  }

  fs.writeFileSync('datos_ligas.json', JSON.stringify(out));
  console.log('Listo: datos_ligas.json');
})();
