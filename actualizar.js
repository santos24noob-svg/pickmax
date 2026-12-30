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
const LIGAS = { PL: 'E0', PD: 'SP1', SA: 'I1', FL1: 'F1', BL1: 'D1', PPL: 'P1' };
const ESPN_LIGAS_RESPALDO = { PL: 'eng.1', PD: 'esp.1', SA: 'ita.1', FL1: 'fra.1', BL1: 'ger.1', PPL: 'por.1' };
// Ligas adicionales vía ESPN + CSV de football-data.co.uk (si existe)
const ESPN_LIGAS = { BJL: { slug: 'bel.1', csv: 'B1' }, AUL: { slug: 'aus.1', csv: null }, SCO: { slug: 'sco.1', csv: 'SC0' } };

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

async function csv(codigo, carpeta = CARPETA) {
  const url = 'https://www.football-data.co.uk/mmz4281/' + carpeta + '/' + codigo + '.csv';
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
  'fc koln': 'fc cologne', 'bayern munich': 'bayern', 'aek athens': 'pae aek',
  'psv eindhoven': 'psv', 'slavia prague': 'slavia praha',
  'la coruna': 'deportivo', 'sp lisbon': 'sporting', 'sp braga': 'braga', 'guimaraes': 'vitoria',
  'st truiden': 'sint truiden', 'st gilloise': 'union st gilloise', 'standard': 'standard liege', 'oh leuven': 'leuven',
  'dundee united': 'dundee utd'
};

function emparejar(nombreCsv, equipos) {
  const raw = norm(nombreCsv), al = ALIAS[raw];
  const keys = al && al !== raw ? [raw, al] : [raw];
  let mejor = null, ms = 0;
  for (const k of keys) {
    const kt = k.split(' ');
    for (const e of equipos) for (const c of e.cands) {
      const ct = c.split(' ');
      let s = 0;
      if (c === k) s = 4;
      else if (kt.every((t) => ct.includes(t))) s = 3 - ct.length / 100;
      else if (k.length >= 4 && c.includes(k)) s = 2;
      if (s > ms) { ms = s; mejor = e; }
    }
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

function calcRefs(filas) {
  const R = {};
  for (const r of filas) {
    const ref = (r.Referee || '').trim();
    if (!ref) continue;
    const hy = num(r.HY), ay = num(r.AY);
    if (!Number.isFinite(hy) || !Number.isFinite(ay)) continue;
    const hr = num(r.HR) || 0, ar = num(r.AR) || 0;
    const y = hy + ay, tot = y + hr + ar;
    const o = R[ref] || (R[ref] = { n: ref, pj: 0, y: 0, t: 0, p3: 0, p4: 0 });
    o.pj++; o.y += y; o.t += tot;
    if (y >= 3) o.p3++;
    if (y >= 4) o.p4++;
  }
  return Object.values(R)
    .filter((o) => o.pj >= 2)
    .map((o) => ({
      n: o.n, pj: o.pj,
      y: +(o.y / o.pj).toFixed(2), t: +(o.t / o.pj).toFixed(2),
      p3: Math.round((100 * o.p3) / o.pj), p4: Math.round((100 * o.p4) / o.pj)
    }))
    .sort((a, b) => b.y - a.y);
}

async function cargarH2H(csvCode, equipos) {
  if (!csvCode) return [];
  const prevCarp = [
    String(YR - 1).slice(2) + String(YR).slice(2),
    String(YR - 2).slice(2) + String(YR - 1).slice(2)
  ];
  const cache = {}, clave = (n) => (n in cache ? cache[n] : (cache[n] = (emparejar(n, equipos) || {}).key || null));
  const out = [];
  for (const c of prevCarp) {
    try {
      const filas = await csv(csvCode, c);
      for (const r of filas) {
        const gh = num(r.FTHG), ga = num(r.FTAG);
        if (!Number.isFinite(gh) || !Number.isFinite(ga)) continue;
        const kh = clave(r.HomeTeam), ka = clave(r.AwayTeam);
        if (!kh || !ka) continue;
        const hc = num(r.HC), ac = num(r.AC);
        const hy = num(r.HY), ay = num(r.AY), hr = num(r.HR) || 0, ar = num(r.AR) || 0;
        out.push([
          r.Date || '', kh, ka, gh, ga,
          Number.isFinite(hc) ? hc : null, Number.isFinite(ac) ? ac : null,
          Number.isFinite(hy) ? hy + hr : null, Number.isFinite(ay) ? ay + ar : null
        ]);
      }
    } catch (_) { /* ignora temporada si no existe */ }
  }
  return out;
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
  // Complementa con todas las fechas del calendario oficial del scoreboard de ESPN (pasadas y futuras)
  try {
    const sb0 = await fetch('https://site.api.espn.com/apis/site/v2/sports/soccer/' + slug + '/scoreboard').then((r) => r.ok ? r.json() : null);
    for (const ev of sb0?.events || []) evMap.set(ev.id, ev);
    const cal = sb0?.leagues?.[0]?.calendar || [];
    await enLotes(cal, 6, async (d) => {
      try {
        const ymd = String(d).slice(0, 10).replace(/-/g, '');
        if (!ymd) return;
        const r = await fetch('https://site.api.espn.com/apis/site/v2/sports/soccer/' + slug + '/scoreboard?dates=' + ymd);
        if (!r.ok) return;
        const j = await r.json();
        for (const ev of j.events || []) evMap.set(ev.id, ev);
      } catch (_) { /* ignora fecha individual si falla */ }
    });
  } catch (_) { /* ignora si scoreboard falla */ }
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

async function cargarEspn(slug, prevMatches, csvCode) {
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
  let filas = [];
  if (csvCode) {
    try { filas = await csv(csvCode); } catch (e) { console.warn('  sin CSV ' + csvCode + ':', e.message); }
  }
  if (!filas.length) filas = await espnFilasStats(slug, evs);
  const { stats, kpi } = filas.length ? calcular(filas, equipos, sinPareja) : statsDesdePartidos(ms);
  const refs = filas.length ? calcRefs(filas) : [];
  const h2h = await cargarH2H(csvCode, equipos);
  if (sinPareja.size) console.warn('  ⚠ Equipos sin pareja (' + slug + '):', [...sinPareja].join(', '));
  return { standings: { season: { startDate: YR + '-09-01' }, standings: [{ table }] }, matches: { matches: ms }, scorers: null, stats, kpi, refs, h2h };
}

const HL_IDS = { CL: 2486, EL: 3337, ECL: 722432 };

async function hl(path) {
  const r = await fetch('https://soccer.highlightly.net' + path, {
    headers: { 'x-rapidapi-key': HL_KEY, 'x-rapid-api': HL_KEY }
  });
  if (r.status === 429) throw new Error('Highlightly 429 (límite diario alcanzado)');
  if (!r.ok) throw new Error('Highlightly ' + r.status + ' en ' + path);
  const j = await r.json();
  await sleep(250);
  return j;
}

async function hlTodosPartidos(leagueId) {
  const all = [];
  for (let offset = 0; offset < 500; offset += 100) {
    const j = await hl('/matches?leagueId=' + leagueId + '&season=' + YR + '&limit=100&offset=' + offset);
    const batch = j.data || j || [];
    all.push(...batch);
    if (batch.length < 100) break;
  }
  // Solo fase de liga (sin rondas previas)
  return all.filter((m) => /^league stage/i.test(String(m.round || ''))).sort((a, b) => new Date(a.date) - new Date(b.date));
}

async function cargarHighlightly(code, leagueId, hlCache) {
  // 1. Tabla de posiciones (fase de liga)
  const stJ = await hl('/standings?leagueId=' + leagueId + '&season=' + YR);
  const rawTable = stJ.groups?.[0]?.standings || [];
  const table = rawTable.map((x, i) => ({
    position: Number(x.position || i + 1),
    team: { shortName: x.team?.shortName || x.team?.name || '', name: x.team?.name || '', crest: x.team?.logo || '' },
    playedGames: Number(x.total?.games ?? 0),
    won: Number(x.total?.wins ?? 0),
    draw: Number(x.total?.draws ?? 0),
    lost: Number(x.total?.loses ?? 0),
    goalsFor: Number(x.total?.scoredGoals ?? 0),
    goalsAgainst: Number(x.total?.receivedGoals ?? 0),
    goalDifference: Number((x.total?.scoredGoals ?? 0) - (x.total?.receivedGoals ?? 0)),
    points: Number(x.points ?? 0)
  }));

  // 2. Partidos de fase de liga (equipos primero)
  const rawMs = await hlTodosPartidos(leagueId);
  let md = 1, prevTime = null;
  const ms = [], finIds = [];
  const stMap = { Finished: 'FINISHED', FT: 'FINISHED', 'In progress': 'IN_PLAY', Live: 'IN_PLAY', Halftime: 'PAUSED', Postponed: 'POSTPONED', Cancelled: 'CANCELLED' };
  for (const m of rawMs) {
    const t = new Date(m.date).getTime();
    if (prevTime != null && t - prevTime > 4 * 864e5) md++;
    prevTime = t;
    const desc = m.state?.description || '';
    const status = stMap[desc] || (/finish|ft/i.test(desc) ? 'FINISHED' : 'SCHEDULED');
    const sc = String(m.state?.score?.current || '').match(/^(\d+)\s*[-:]\s*(\d+)$/);
    const hs = sc ? Number(sc[1]) : null, as = sc ? Number(sc[2]) : null;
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
    const it = (arr || []).find((s) => names.includes(String(s.displayName || s.name || '').toLowerCase()));
    return it && it.value != null && it.value !== '' ? Number(String(it.value).replace('%', '')) : NaN;
  };
  const totalShots = (arr) => {
    const direct = statPick(arr, ['total shots', 'shots total']);
    if (Number.isFinite(direct)) return direct;
    const on = statPick(arr, ['shots on target', 'shots on goal']) || 0;
    const off = statPick(arr, ['shots off target']) || 0;
    const blk = statPick(arr, ['blocked shots']) || 0;
    return Number.isFinite(statPick(arr, ['shots on target', 'shots on goal'])) ? on + off + blk : '';
  };

  const idToName = {};
  for (const x of rawTable) { if (x.team?.id) idToName[x.team.id] = x.team.name; }

  // Un solo request por partido (/matches/{id}) con caché incremental en hl_cache.json
  let nuevos = 0;
  for (const fm of finIds) {
    if (hlCache[fm.id] || nuevos >= 25) continue; // máx 25 partidos nuevos por copa/día para cuidar la cuota
    try {
      const mj = await hl('/matches/' + fm.id);
      const det = Array.isArray(mj) ? mj[0] : mj;
      if (!det) continue;
      const arr = det.statistics || [];
      const hObj = arr.find((x) => x.team?.id === det.homeTeam?.id || norm(x.team?.name || '') === norm(fm.h)) || arr[0];
      const aObj = arr.find((x) => x.team?.id === det.awayTeam?.id || norm(x.team?.name || '') === norm(fm.a)) || arr[1];
      let row = null;
      if (hObj?.statistics?.length && aObj?.statistics?.length) {
        const hs = hObj.statistics, as = aObj.statistics;
        const val = (s, ns) => { const v = statPick(s, ns); return Number.isFinite(v) ? v : ''; };
        row = {
          hid: det.homeTeam?.id, aid: det.awayTeam?.id,
          HomeTeam: idToName[det.homeTeam?.id] || fm.h, AwayTeam: idToName[det.awayTeam?.id] || fm.a, FTHG: fm.hs, FTAG: fm.as,
          HS: totalShots(hs), AS: totalShots(as),
          HST: val(hs, ['shots on target', 'shots on goal']), AST: val(as, ['shots on target', 'shots on goal']),
          HC: val(hs, ['corners', 'corner kicks']), AC: val(as, ['corners', 'corner kicks']),
          HF: val(hs, ['fouls', 'fouls committed']), AF: val(as, ['fouls', 'fouls committed']),
          HO: val(hs, ['offsides']), AO: val(as, ['offsides']),
          HY: val(hs, ['yellow cards']), AY: val(as, ['yellow cards']),
          HR: val(hs, ['red cards']), AR: val(as, ['red cards'])
        };
      }
      const evs = (det.events || []).filter((e) => /goal|penalty/i.test(String(e.type || '')) && !/own|missed/i.test(String(e.type || '')));
      hlCache[fm.id] = { row, evs };
      nuevos++;
    } catch (e) {
      if (String(e.message).includes('429')) { console.warn('  ⚠ Cuota Highlightly alcanzada en ' + code + ' (cacheados: ' + nuevos + ')'); break; }
    }
  }

  const filas = [];
  const ply = {};
  const addPly = (id, name, team) => {
    if (!name) return null;
    const k = id || name;
    return ply[k] || (ply[k] = { player: { name }, team: { shortName: team?.name || '', name: team?.name || '', crest: team?.logo || '' }, playedMatches: null, goals: 0, assists: 0, penalties: 0 });
  };

  for (const fm of finIds) {
    const c = hlCache[fm.id];
    if (!c) continue;
    if (c.row) {
      filas.push({ ...c.row, HomeTeam: idToName[c.row.hid] || c.row.HomeTeam, AwayTeam: idToName[c.row.aid] || c.row.AwayTeam });
    }
    for (const ev of c.evs || []) {
      const p = addPly(ev.playerId, ev.player, ev.team);
      if (p) { p.goals++; if (/penalty/i.test(String(ev.type || ''))) p.penalties++; }
      if (ev.assist) {
        const ap = addPly(ev.assistingPlayerId, ev.assist, ev.team);
        if (ap) ap.assists++;
      }
    }
  }

  const equipos = table.map((x) => ({
    key: x.team.shortName || x.team.name,
    cands: [norm(x.team.name), norm(x.team.shortName || '')].filter(Boolean)
  }));
  const sinPareja = new Set();
  const { stats, kpi } = filas.length ? calcular(filas, equipos, sinPareja) : statsDesdePartidos(ms);
  if (sinPareja.size) console.warn('  ⚠ Equipos sin pareja Highlightly (' + code + '):', [...sinPareja].join(', '));

  // 3. Jugadores / goleadores
  const topScorers = Object.values(ply).sort((a, b) => b.goals - a.goals || b.assists - a.assists).slice(0, 20);
  const scorers = topScorers.length ? { scorers: topScorers } : null;

  return { standings: { season: { startDate: YR + '-09-01' }, standings: [{ table }] }, matches: { matches: ms }, scorers, stats, kpi };
}

(async () => {
  let previo = {}, hlCache = {};
  try { previo = JSON.parse(fs.readFileSync('datos_ligas.json', 'utf8')); } catch (e) { /* primera vez */ }
  try { hlCache = JSON.parse(fs.readFileSync('hl_cache.json', 'utf8')); } catch (e) { /* primera vez */ }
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

      let stats = {}, kpi = {}, refs = [], h2h = [];
      const equipos = standings.standings[0].table.map((x) => ({
        key: x.team.shortName || x.team.name,
        cands: [norm(x.team.name), norm(x.team.shortName || '')].filter(Boolean)
      }));
      const sinPareja = new Set();
      try {
        const filas = await csv(csvCode);
        ({ stats, kpi } = calcular(filas, equipos, sinPareja));
        refs = calcRefs(filas);
      } catch (e) { console.warn('  sin estadísticas de partido:', e.message); }
      h2h = await cargarH2H(csvCode, equipos);
      if (sinPareja.size) console.warn('  ⚠ Equipos sin pareja (agrégalos a ALIAS):', [...sinPareja].join(', '));

      out[code] = { standings, matches: { matches: msClean }, scorers, stats, kpi, refs, h2h };
    } catch (e) {
      console.warn('  ✗ ' + code + ' falló en football-data.org (' + e.message + '). Usando respaldo ESPN + CSV ' + csvCode);
      try {
        const espnData = await cargarEspn(ESPN_LIGAS_RESPALDO[code], previo[code]?.matches?.matches, csvCode);
        if (!espnData.scorers && previo[code]?.scorers) espnData.scorers = previo[code].scorers;
        out[code] = espnData;
      } catch (e2) {
        console.warn('  ✗ Respaldo ESPN también falló para ' + code + ' (' + e2.message + '). Se conservan los datos anteriores.');
        if (previo[code]) out[code] = previo[code];
      }
    }
  }

  for (const [code, cfg] of Object.entries(ESPN_LIGAS)) {
    console.log('→', code, '(ESPN ' + cfg.slug + ' + CSV ' + cfg.csv + ')');
    try {
      out[code] = await cargarEspn(cfg.slug, previo[code]?.matches?.matches, cfg.csv);
    } catch (e) {
      console.warn('  ✗ ' + code + ' falló en football-data.org (' + e.message + '). Usando respaldo ESPN + CSV ' + csvCode);
      try {
        const espnData = await cargarEspn(ESPN_LIGAS_RESPALDO[code], previo[code]?.matches?.matches, csvCode);
        if (!espnData.scorers && previo[code]?.scorers) espnData.scorers = previo[code].scorers;
        out[code] = espnData;
      } catch (e2) {
        console.warn('  ✗ Respaldo ESPN también falló para ' + code + ' (' + e2.message + '). Se conservan los datos anteriores.');
        if (previo[code]) out[code] = previo[code];
      }
    }
  }

  for (const [code, slug] of Object.entries(ESPN_COPAS)) {
    const hlId = HL_KEY ? HL_IDS[code] : null;
    console.log('→', code, hlId ? '(Highlightly ID ' + hlId + ')' : '(ESPN respaldo: ' + slug + ')');
    try {
      if (hlId) {
        try {
          out[code] = await cargarHighlightly(code, hlId, hlCache);
          continue;
        } catch (e) {
          console.warn('  ⚠ Highlightly falló para ' + code + ' (' + e.message + '), usando ESPN como respaldo.');
        }
      }
      out[code] = await cargarEspn(slug, previo[code]?.matches?.matches);
    } catch (e) {
      console.warn('  ✗ ' + code + ' falló en football-data.org (' + e.message + '). Usando respaldo ESPN + CSV ' + csvCode);
      try {
        const espnData = await cargarEspn(ESPN_LIGAS_RESPALDO[code], previo[code]?.matches?.matches, csvCode);
        if (!espnData.scorers && previo[code]?.scorers) espnData.scorers = previo[code].scorers;
        out[code] = espnData;
      } catch (e2) {
        console.warn('  ✗ Respaldo ESPN también falló para ' + code + ' (' + e2.message + '). Se conservan los datos anteriores.');
        if (previo[code]) out[code] = previo[code];
      }
    }
  }

  fs.writeFileSync('hl_cache.json', JSON.stringify(hlCache));
  fs.writeFileSync('datos_ligas.json', JSON.stringify(out));
  console.log('Listo: datos_ligas.json');
})();
