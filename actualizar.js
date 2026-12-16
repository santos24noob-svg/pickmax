// actualizar.js · Node 18 o superior · sin dependencias
// Uso: FD_TOKEN=tu_token node actualizar.js   (genera datos_ligas.json)
//
// Fuentes gratuitas:
//  - football-data.org: calendario, resultados, tabla y goleadores (plan gratis, 10 solicitudes por minuto)
//  - football-data.co.uk: estadísticas por partido (remates, tiros al arco, córners, faltas, tarjetas, offsides si vienen)
const fs = require('fs');

const TOKEN = process.env.FD_TOKEN;
const HL_KEY = process.env.HIGHLIGHTLY_KEY;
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
const norm = (s) => s.normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[øØ]/g, 'o').toLowerCase()
  .replace(/[.'’]/g, '').replace(/[-&/]/g, ' ').replace(/\s+/g, ' ').trim();

// Nombre del CSV / ESPN (normalizado) -> texto que aparece en football-data.org. Si ves una advertencia, agrega aquí el equipo.
const ALIAS = {
  'man city': 'manchester city', 'man united': 'manchester united', 'nottm forest': 'nottingham forest',
  'wolves': 'wolverhampton', 'ath madrid': 'atletico', 'ath bilbao': 'athletic', 'sociedad': 'real sociedad',
  'vallecano': 'rayo', 'espanol': 'espanyol', 'inter': 'internazionale', 'paris sg': 'paris saint germain',
  'st etienne': 'saint etienne', 'mgladbach': 'monchengladbach', 'ein frankfurt': 'frankfurt',
  'fc koln': 'koln', 'bayern munich': 'bayern', 'aek athens': 'pae aek',
  'psv eindhoven': 'psv', 'slavia prague': 'slavia praha'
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

const ESPN_COPAS = { CL: 'uefa.champions', EL: 'uefa.europa', ECL: 'uefa.europa.conf' };
const ESPN_ST = { STATUS_FULL_TIME: 'FINISHED', STATUS_IN_PROGRESS: 'IN_PLAY', STATUS_FIRST_HALF: 'IN_PLAY', STATUS_SECOND_HALF: 'IN_PLAY', STATUS_HALFTIME: 'PAUSED', STATUS_POSTPONED: 'POSTPONED', STATUS_CANCELED: 'CANCELLED' };

async function enLotes(items, size, fn) {
  const out = [];
  for (let i = 0; i < items.length; i += size) {
    out.push(...(await Promise.all(items.slice(i, i + size).map(fn))));
  }
  return out;
}

async function espnEventos(slug) {
  const tj = await fetch('https://site.api.espn.com/apis/site/v2/sports/soccer/' + slug + '/teams').then((r) => r.json());
  const teams = (tj.sports?.[0]?.leagues?.[0]?.teams || []).map((x) => x.team);
  const evMap = new Map();
  await enLotes(teams, 12, async (t) => {
    try {
      const r = await fetch('https://site.api.espn.com/apis/site/v2/sports/soccer/' + slug + '/teams/' + t.id + '/schedule');
      if (!r.ok) return;
      const j = await r.json();
      for (const ev of j.events || []) evMap.set(ev.id, ev);
    } catch (_) { /* ignora equipo individual si falla */ }
  });
  return [...evMap.values()].sort((a, b) => new Date(a.date) - new Date(b.date));
}

async function espnFilasStats(slug, events) {
  const fin = events.filter((ev) => ev.competitions?.[0]?.status?.type?.name === 'STATUS_FULL_TIME');
  const statVal = (stats, name) => {
    const v = (stats || []).find((s) => s.name === name)?.displayValue;
    return v != null && v !== '' ? Number(v) : '';
  };
  const filas = await enLotes(fin, 15, async (ev) => {
    try {
      const r = await fetch('https://site.api.espn.com/apis/site/v2/sports/soccer/' + slug + '/summary?event=' + ev.id);
      if (!r.ok) return null;
      const sum = await r.json();
      const comp = ev.competitions?.[0];
      const hc = comp?.competitors?.find((c) => c.homeAway === 'home');
      const ac = comp?.competitors?.find((c) => c.homeAway === 'away');
      const bt = sum.boxscore?.teams || [];
      const hBox = bt.find((x) => x.homeAway === 'home' || x.team?.id === hc?.team?.id) || bt[1];
      const aBox = bt.find((x) => x.homeAway === 'away' || x.team?.id === ac?.team?.id) || bt[0];
      if (!hc || !ac || !hBox?.statistics?.length || !aBox?.statistics?.length) return null;
      const hs = hBox.statistics, as = aBox.statistics;
      return {
        HomeTeam: hc.team.displayName || hc.team.shortDisplayName,
        AwayTeam: ac.team.displayName || ac.team.shortDisplayName,
        FTHG: Number(hc.score?.value ?? hc.score), FTAG: Number(ac.score?.value ?? ac.score),
        HS: statVal(hs, 'totalShots'), AS: statVal(as, 'totalShots'),
        HST: statVal(hs, 'shotsOnTarget'), AST: statVal(as, 'shotsOnTarget'),
        HC: statVal(hs, 'wonCorners'), AC: statVal(as, 'wonCorners'),
        HF: statVal(hs, 'foulsCommitted'), AF: statVal(as, 'foulsCommitted'),
        HO: statVal(hs, 'offsides'), AO: statVal(as, 'offsides'),
        HY: statVal(hs, 'yellowCards'), AY: statVal(as, 'yellowCards'),
        HR: statVal(hs, 'redCards'), AR: statVal(as, 'redCards')
      };
    } catch (_) { return null; }
  });
  return filas.filter(Boolean);
}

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

  const evs = await espnEventos(slug);
  let md = 1, prevTime = null;
  const ms = [];
  for (const ev of evs) {
    const comp = ev.competitions?.[0];
    const hc = comp?.competitors?.find((c) => c.homeAway === 'home');
    const ac = comp?.competitors?.find((c) => c.homeAway === 'away');
    if (!hc || !ac) continue;
    const t = new Date(ev.date).getTime();
    if (prevTime != null && t - prevTime > 4 * 864e5) md++;
    prevTime = t;
    const status = ESPN_ST[comp?.status?.type?.name || ev.status?.type?.name] || 'SCHEDULED';
    const hasScore = status === 'FINISHED' || status === 'IN_PLAY' || status === 'PAUSED';
    const hs = Number(hc.score?.value ?? hc.score), as = Number(ac.score?.value ?? ac.score);
    ms.push({
      matchday: Number(ev.week?.number || md),
      utcDate: ev.date,
      status,
      score: { fullTime: hasScore && Number.isFinite(hs) && Number.isFinite(as) ? { home: hs, away: as } : { home: null, away: null } },
      homeTeam: { shortName: hc.team.shortDisplayName || hc.team.displayName, name: hc.team.displayName, crest: hc.team.logo || hc.team.logos?.[0]?.href || '' },
      awayTeam: { shortName: ac.team.shortDisplayName || ac.team.displayName, name: ac.team.displayName, crest: ac.team.logo || ac.team.logos?.[0]?.href || '' }
    });
  }

  const equipos = table.map((x) => ({
    key: x.team.shortName || x.team.name,
    cands: [norm(x.team.name), norm(x.team.shortName || '')].filter(Boolean)
  }));
  const sinPareja = new Set();
  const filas = await espnFilasStats(slug, evs);
  const { stats, kpi } = filas.length ? calcular(filas, equipos, sinPareja) : statsDesdePartidos(ms);
  if (sinPareja.size) console.warn('  ⚠ Equipos sin pareja (' + slug + '):', [...sinPareja].join(', '));
  return { standings: { season: { startDate: YR + '-09-01' }, standings: [{ table }] }, matches: { matches: ms }, scorers: null, stats, kpi };
}

const HL_NOMBRES = {
  CL: ['uefa champions league', 'champions league'],
  EL: ['uefa europa league', 'europa league'],
  ECL: ['uefa conference league', 'uefa europa conference league', 'conference league']
};

async function hl(path) {
  const r = await fetch('https://soccer.highlightly.net' + path, {
    headers: { 'x-rapidapi-key': HL_KEY, 'x-rapid-api': HL_KEY }
  });
  if (!r.ok) throw new Error('Highlightly ' + r.status + ' en ' + path);
  const j = await r.json();
  await sleep(350);
  return j;
}

async function hlBuscarLigas() {
  const res = {};
  const j = await hl('/leagues?leagueName=UEFA&limit=100');
  const list = j.data || j || [];
  for (const [code, names] of Object.entries(HL_NOMBRES)) {
    const found = list.find((l) => names.includes(String(l.name || '').toLowerCase().trim()));
    if (found) res[code] = found.id;
  }
  return res;
}

async function hlTodosPartidos(leagueId) {
  const all = [];
  for (let offset = 0; offset < 500; offset += 100) {
    const j = await hl('/matches?leagueId=' + leagueId + '&season=' + YR + '&limit=100&offset=' + offset);
    const batch = j.data || j || [];
    all.push(...batch);
    if (batch.length < 100) break;
  }
  // Fase de liga: excluir rondas previas (qualifying / preliminary)
  const liga = all.filter((m) => {
    const rnd = String(m.round || m.stage || '');
    if (/qualif|prelim/i.test(rnd)) return false;
    return !rnd || /league|group|matchday|jornada|round\s*\d/i.test(rnd) || new Date(m.date || 0) >= new Date(YR + '-09-01');
  });
  return liga.sort((a, b) => new Date(a.date) - new Date(b.date));
}

async function cargarHighlightly(code, leagueId) {
  // 1. Tabla de posiciones (fase de liga)
  const stJ = await hl('/standings?leagueId=' + leagueId + '&season=' + YR);
  const grp = stJ.groups?.[0] || stJ.data?.[0] || stJ;
  const rawTable = grp.standings || grp.table || [];
  const table = rawTable.map((x, i) => ({
    position: Number(x.position || i + 1),
    team: { shortName: x.team?.shortName || x.team?.name || '', name: x.team?.name || '', crest: x.team?.logo || '' },
    playedGames: Number(x.total?.games ?? x.played ?? 0),
    won: Number(x.total?.wins ?? x.wins ?? 0),
    draw: Number(x.total?.draws ?? x.draws ?? 0),
    lost: Number(x.total?.loses ?? x.losses ?? 0),
    goalsFor: Number(x.total?.scoredGoals ?? x.goalsFor ?? 0),
    goalsAgainst: Number(x.total?.receivedGoals ?? x.goalsAgainst ?? 0),
    goalDifference: Number(x.total?.scoredGoals != null ? x.total.scoredGoals - x.total.receivedGoals : (x.goalDifference ?? 0)),
    points: Number(x.points ?? 0)
  }));

  // 2. Partidos de fase de liga y estadísticas de equipos
  const rawMs = await hlTodosPartidos(leagueId);
  let md = 1, prevTime = null;
  const ms = [];
  const finIds = [];
  const stMap = { Finished: 'FINISHED', FT: 'FINISHED', 'In progress': 'IN_PLAY', Live: 'IN_PLAY', Halftime: 'PAUSED', Postponed: 'POSTPONED', Cancelled: 'CANCELLED' };
  for (const m of rawMs) {
    const t = new Date(m.date).getTime();
    if (prevTime != null && t - prevTime > 4 * 864e5) md++;
    prevTime = t;
    const desc = m.state?.description || m.status || '';
    const status = stMap[desc] || (/finish|ft/i.test(desc) ? 'FINISHED' : 'SCHEDULED');
    const sc = String(m.state?.score?.current || m.score?.fullTime || '').match(/^(\d+)\s*[-:]\s*(\d+)$/);
    const hs = sc ? Number(sc[1]) : (m.state?.score?.home ?? null);
    const as = sc ? Number(sc[2]) : (m.state?.score?.away ?? null);
    const mdNum = Number(String(m.round || '').match(/\d+/)?.[0] || md);
    if (status === 'FINISHED' && m.id) finIds.push({ id: m.id, h: m.homeTeam?.name, a: m.awayTeam?.name, hs, as });
    ms.push({
      matchday: mdNum,
      utcDate: m.date,
      status,
      score: { fullTime: hs != null && as != null ? { home: hs, away: as } : { home: null, away: null } },
      homeTeam: { shortName: m.homeTeam?.shortName || m.homeTeam?.name || '', name: m.homeTeam?.name || '', crest: m.homeTeam?.logo || '' },
      awayTeam: { shortName: m.awayTeam?.shortName || m.awayTeam?.name || '', name: m.awayTeam?.name || '', crest: m.awayTeam?.logo || '' }
    });
  }

  const statPick = (arr, names) => {
    const it = (arr || []).find((s) => names.includes(String(s.displayName || s.name || s.type || '').toLowerCase()));
    return it && it.value != null && it.value !== '' ? Number(String(it.value).replace('%', '')) : '';
  };
  const filas = (await enLotes(finIds, 5, async (fm) => {
    try {
      const sj = await hl('/statistics/' + fm.id);
      const arr = sj.data || sj || [];
      const hObj = arr.find((x) => norm(x.team?.name || '') === norm(fm.h)) || arr[0];
      const aObj = arr.find((x) => norm(x.team?.name || '') === norm(fm.a)) || arr[1];
      if (!hObj?.statistics || !aObj?.statistics) return null;
      const hs = hObj.statistics, as = aObj.statistics;
      return {
        HomeTeam: fm.h, AwayTeam: fm.a, FTHG: fm.hs, FTAG: fm.as,
        HS: statPick(hs, ['total shots', 'shots total']), AS: statPick(as, ['total shots', 'shots total']),
        HST: statPick(hs, ['shots on goal', 'shots on target']), AST: statPick(as, ['shots on goal', 'shots on target']),
        HC: statPick(hs, ['corner kicks', 'corners']), AC: statPick(as, ['corner kicks', 'corners']),
        HF: statPick(hs, ['fouls', 'fouls committed']), AF: statPick(as, ['fouls', 'fouls committed']),
        HO: statPick(hs, ['offsides']), AO: statPick(as, ['offsides']),
        HY: statPick(hs, ['yellow cards']), AY: statPick(as, ['yellow cards']),
        HR: statPick(hs, ['red cards']), AR: statPick(as, ['red cards'])
      };
    } catch (_) { return null; }
  })).filter(Boolean);

  const equipos = table.map((x) => ({
    key: x.team.shortName || x.team.name,
    cands: [norm(x.team.name), norm(x.team.shortName || '')].filter(Boolean)
  }));
  const sinPareja = new Set();
  const { stats, kpi } = filas.length ? calcular(filas, equipos, sinPareja) : statsDesdePartidos(ms);
  if (sinPareja.size) console.warn('  ⚠ Equipos sin pareja Highlightly (' + code + '):', [...sinPareja].join(', '));

  // 3. Jugadores / goleadores (después de equipos)
  let scorers = null;
  try {
    const pj = await hl('/top-scorers?leagueId=' + leagueId + '&season=' + YR);
    const list = pj.data || pj || [];
    if (list.length) {
      scorers = {
        scorers: list.slice(0, 20).map((x) => ({
          player: { name: x.player?.name || x.name || '' },
          team: { shortName: x.team?.shortName || x.team?.name || '', name: x.team?.name || '', crest: x.team?.logo || '' },
          playedMatches: x.games?.appearences ?? x.playedMatches ?? null,
          goals: x.goals?.total ?? x.goals ?? 0,
          assists: x.goals?.assists ?? x.assists ?? null,
          penalties: x.penalty?.scored ?? x.penalties ?? null
        }))
      };
    }
  } catch (e) { console.warn('  sin jugadores Highlightly (' + code + '):', e.message); }

  return { standings: { season: { startDate: YR + '-09-01' }, standings: [{ table }] }, matches: { matches: ms }, scorers, stats, kpi };
}

(async () => {
  let previo = {};
  try { previo = JSON.parse(fs.readFileSync('datos_ligas.json', 'utf8')); } catch (e) { /* primera vez */ }
  const out = { actualizado: new Date().toISOString() };

  for (const [code, csvCode] of Object.entries(LIGAS)) {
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
      const equipos = standings.standings[0].table.map((x) => ({
        key: x.team.shortName || x.team.name,
        cands: [norm(x.team.name), norm(x.team.shortName || '')].filter(Boolean)
      }));
      const sinPareja = new Set();
      try { ({ stats, kpi } = calcular(await csv(csvCode), equipos, sinPareja)); } catch (e) { console.warn('  sin estadísticas de partido:', e.message); }
      if (sinPareja.size) console.warn('  ⚠ Equipos sin pareja (agrégalos a ALIAS):', [...sinPareja].join(', '));

      out[code] = { standings, matches: { matches: msClean }, scorers, stats, kpi };
    } catch (e) {
      console.warn('  ✗ ' + code + ' falló (' + e.message + '). Se conservan los datos anteriores.');
      if (previo[code]) out[code] = previo[code];
    }
  }

  let hlIds = {};
  if (HL_KEY) {
    try { hlIds = await hlBuscarLigas(); console.log('Highlightly IDs:', hlIds); }
    catch (e) { console.warn('Highlightly ligas falló (' + e.message + '), se usará ESPN como respaldo.'); }
  }

  for (const [code, slug] of Object.entries(ESPN_COPAS)) {
    console.log('→', code, hlIds[code] ? '(Highlightly ID ' + hlIds[code] + ')' : '(ESPN respaldo: ' + slug + ')');
    try {
      if (hlIds[code]) {
        try {
          out[code] = await cargarHighlightly(code, hlIds[code]);
          continue;
        } catch (e) {
          console.warn('  ⚠ Highlightly falló para ' + code + ' (' + e.message + '), usando ESPN como respaldo.');
        }
      }
      out[code] = await cargarEspn(slug, previo[code]?.matches?.matches);
    } catch (e) {
      console.warn('  ✗ ' + code + ' falló (' + e.message + '). Se conservan los datos anteriores.');
      if (previo[code]) out[code] = previo[code];
    }
  }

  fs.writeFileSync('datos_ligas.json', JSON.stringify(out));
  console.log('Listo: datos_ligas.json');
})();
