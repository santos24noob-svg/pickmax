// copas.js · Fase de liga de Champions, Europa League y Conference League (solo equipos).
// Lee Highlightly (clave en HIGHLIGHTLY_KEY) y genera datos_copas.json con el mismo formato de datos_ligas.json.
// Guarda cada partido ya descargado para no volver a pedirlo.
const fs = require('fs');

const KEY = process.env.HIGHLIGHTLY_KEY;
const COPAS = { CL: 2486, EL: 3337, ECL: 722432 };
const TEMPORADA = 2026;
const RESERVA = 5; // consultas del día que no se tocan
const ARCHIVO = 'datos_copas.json';

let previo = {};
try { previo = JSON.parse(fs.readFileSync(ARCHIVO, 'utf8')); } catch (e) { /* primera vez */ }

// Al ejecutarlo a mano incluye todo lo jugado hasta hoy. La ejecución diaria solo completa lo que quedó pendiente.
const manual = process.env.GITHUB_EVENT_NAME !== 'schedule';
const hasta = manual || !previo.hasta ? new Date().toISOString() : previo.hasta;

let quedan = 100;
async function api(ruta) {
  const r = await fetch('https://soccer.highlightly.net' + ruta, { headers: { 'x-rapidapi-key': KEY } });
  const h = r.headers.get('x-ratelimit-requests-remaining');
  quedan = h === null ? quedan - 1 : Number(h);
  if (!r.ok) throw new Error('Highlightly respondió ' + r.status + ' en ' + ruta);
  return r.json();
}

async function listar(id) {
  const todos = [];
  for (let offset = 0; ; offset += 100) {
    const j = await api(`/matches?leagueId=${id}&season=${TEMPORADA}&limit=100&offset=${offset}`);
    todos.push(...j.data);
    if (!j.data.length || offset + 100 >= j.pagination.totalCount) return todos;
  }
}

// Convierte la respuesta de estadísticas en números por equipo
function resumir(respuesta, idLocal) {
  const lado = (t) => {
    const v = {};
    for (const s of t.statistics) v[s.displayName] = s.value;
    const n = (k) => (typeof v[k] === 'number' ? v[k] : null);
    const suma = (...k) => (k.every((x) => n(x) === null) ? null : k.reduce((a, x) => a + (n(x) || 0), 0));
    return {
      s: suma('Shots on target', 'Shots off target', 'Blocked shots'), st: n('Shots on target'), c: n('Corners'),
      fa: n('Fouls'), of: n('Offsides'), t: suma('Yellow cards', 'Red cards')
    };
  };
  const l = respuesta.find((t) => t.team.id === idLocal), v = respuesta.find((t) => t.team.id !== idLocal);
  return l && v && l.statistics.length && v.statistics.length ? { L: lado(l), V: lado(v) } : null;
}

const equipo = (t) => ({ shortName: t.name, name: t.name, crest: t.logo });
const goles = (p) => p.state.score.current.split('-').map(Number);
const media = (a) => (a.length ? +(a.reduce((x, y) => x + y, 0) / a.length).toFixed(2) : undefined);

function armar(partidos, cache) {
  const T = {}, matches = [], kc = [], kt = [];
  const eq = (e) => T[e.id] || (T[e.id] = { team: equipo(e), res: [], est: [] });
  for (const p of [...partidos].sort((a, b) => a.date.localeCompare(b.date))) {
    const [gl, gv] = goles(p), md = Number(p.round.split('-')[1]);
    matches.push({ matchday: md, utcDate: p.date, status: 'FINISHED', score: { fullTime: { home: gl, away: gv } }, homeTeam: equipo(p.homeTeam), awayTeam: equipo(p.awayTeam) });
    const h = eq(p.homeTeam), a = eq(p.awayTeam), s = cache[p.id];
    h.res.push({ f: gl, c: gv }); a.res.push({ f: gv, c: gl });
    if (!s) continue;
    h.est.push({ cond: 'L', yo: s.L, rival: s.V }); a.est.push({ cond: 'V', yo: s.V, rival: s.L });
    if (s.L.c !== null && s.V.c !== null) kc.push(s.L.c + s.V.c);
    if (s.L.t !== null && s.V.t !== null) kt.push(s.L.t + s.V.t);
  }

  const table = Object.values(T).map(({ team, res }) => {
    const w = res.filter((r) => r.f > r.c).length, d = res.filter((r) => r.f === r.c).length;
    const gf = res.reduce((a, r) => a + r.f, 0), ga = res.reduce((a, r) => a + r.c, 0);
    return { team, playedGames: res.length, won: w, draw: d, lost: res.length - w - d, points: 3 * w + d, goalsFor: gf, goalsAgainst: ga, goalDifference: gf - ga,
      form: res.slice(-5).map((r) => (r.f > r.c ? 'W' : r.f === r.c ? 'D' : 'L')).join(',') };
  }).sort((a, b) => b.points - a.points || b.goalDifference - a.goalDifference || b.goalsFor - a.goalsFor || a.team.name.localeCompare(b.team.name))
    .map((x, i) => Object.assign({ position: i + 1 }, x));

  // nombre de la estadística -> [dato, propio o del rival]
  const CAMPOS = { s: ['s', 'yo'], sa: ['s', 'rival'], st: ['st', 'yo'], sta: ['st', 'rival'], c: ['c', 'yo'], ca: ['c', 'rival'],
    fa: ['fa', 'yo'], fas: ['fa', 'rival'], of: ['of', 'yo'], ofr: ['of', 'rival'], t: ['t', 'yo'], tr: ['t', 'rival'] };
  const CONTEO = { s: 'pj', st: 'pjSt', c: 'pjC', fa: 'pjF', t: 'pjT' };
  const stats = {};
  for (const { team, res, est } of Object.values(T)) {
    if (!est.length) continue;
    const o = { pj: est.length, o25: Math.round((100 * res.filter((r) => r.f + r.c > 2).length) / res.length),
      bt: Math.round((100 * res.filter((r) => r.f > 0 && r.c > 0).length) / res.length), g: media(res.map((r) => r.f)), gc: media(res.map((r) => r.c)) };
    for (const [clave, [dato, quien]] of Object.entries(CAMPOS)) {
      for (const cond of ['', 'L', 'V']) {
        const valores = est.filter((e) => !cond || e.cond === cond).map((e) => e[quien][dato]).filter((v) => v !== null);
        if (!valores.length) continue;
        o[clave + cond] = media(valores);
        if (cond && CONTEO[clave]) o[CONTEO[clave] + cond] = valores.length;
      }
    }
    stats[team.name] = o;
  }

  const jornada = Math.max(1, ...matches.map((m) => m.matchday));
  return {
    actualizado: new Date().toISOString(),
    standings: { season: { startDate: TEMPORADA + '-09-01', currentMatchday: jornada }, standings: [{ table }] },
    matches: { matches }, stats, kpi: { c: media(kc) || null, t: media(kt) || null }
  };
}

(async () => {
  if (!KEY) throw new Error('Falta el secreto HIGHLIGHTLY_KEY');
  if (!manual && previo.completo) { console.log('Nada pendiente.'); return; }

  const cache = previo.cache || {}, listas = {};
  for (const [code, id] of Object.entries(COPAS)) {
    listas[code] = (await listar(id)).filter((p) => /^League Stage - \d+$/.test(p.round) && /^finished/i.test(p.state.description) && p.date <= hasta);
    console.log(code, listas[code].length, 'partidos de fase de liga jugados');
  }

  const faltan = Object.values(listas).flat().filter((p) => !(p.id in cache)).sort((a, b) => b.date.localeCompare(a.date));
  let fallos = 0;
  for (const p of faltan) {
    if (quedan <= RESERVA || fallos >= 3) break;
    try {
      const r = resumir(await api('/statistics/' + p.id), p.homeTeam.id);
      // Si un partido reciente aún no tiene datos, se vuelve a pedir otro día
      if (r || Date.parse(hasta) - Date.parse(p.date) > 3 * 864e5) cache[p.id] = r;
    } catch (e) { console.warn(e.message); fallos++; if (/ 429 /.test(e.message)) break; }
    await new Promise((ok) => setTimeout(ok, 300));
  }

  const pendientes = faltan.filter((p) => !(p.id in cache)).length;
  const out = { actualizado: new Date().toISOString(), hasta, completo: pendientes === 0 };
  for (const [code, lista] of Object.entries(listas)) if (lista.length) out[code] = armar(lista, cache);
  out.cache = cache;
  fs.writeFileSync(ARCHIVO, JSON.stringify(out));
  console.log('Partidos pendientes:', pendientes, '· consultas restantes hoy:', quedan);
})().catch((e) => { console.error(e.message); process.exit(1); });
