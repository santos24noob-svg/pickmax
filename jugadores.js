// jugadores.js · Node 18+ · sin dependencias ni claves de pago
// Recopila estadísticas reales de jugadores (partido a partido y totales) y métricas avanzadas de equipos
// desde la API pública de ESPN para las 8 competiciones de PickMax -> genera datos_jugadores.json.
const fs = require('fs');

const SLUGS = {
  PL: 'eng.1',
  PD: 'esp.1',
  SA: 'ita.1',
  FL1: 'fra.1',
  BL1: 'ger.1',
  PPL: 'por.1',
  BJL: 'bel.1',
  AUL: 'aus.1',
  SCO: 'sco.1',
  CL: 'uefa.champions',
  EL: 'uefa.europa',
  ECL: 'uefa.europa.conf'
};

const norm = (s) => String(s || '')
  .normalize('NFD').replace(/[\u0300-\u036f]/g, '')
  .replace(/[øØ]/g, 'o').replace(/[łŁ]/g, 'l').replace(/[ß]/g, 'ss')
  .toLowerCase().replace(/[.'’`]/g, '').replace(/[-&/]/g, ' ')
  .replace(/\b(fc|cf|sc|ac|as|rc|cd|ud|sd|rcd|ca|ssc|us|sv|tsg|vfb|vfl|fsv|bsc|afc|fk|sk|nk|pae|olympique|de|del|la|le|les)\b/g, ' ')
  .replace(/\s+/g, ' ').trim();

const ALIAS = {
  'man utd': 'manchester united',
  'man united': 'manchester united',
  'man city': 'manchester city',
  'nottm forest': 'nottingham forest',
  'wolves': 'wolverhampton',
  'spurs': 'tottenham',
  'brighton hove albion': 'brighton',
  'west ham united': 'west ham',
  'newcastle united': 'newcastle',
  'ath madrid': 'atletico madrid',
  'atletico': 'atletico madrid',
  'ath bilbao': 'athletic',
  'athletic club': 'athletic',
  'alaves': 'alaves',
  'deportivo alaves': 'alaves',
  'celta vigo': 'celta',
  'real betis': 'betis',
  'rayo vallecano': 'rayo',
  'espanyol': 'espanyol',
  'inter': 'internazionale',
  'inter milan': 'internazionale',
  'hellas verona': 'verona',
  'paris sg': 'paris saint germain',
  'psg': 'paris saint germain',
  'st etienne': 'saint etienne',
  'monchengladbach': 'borussia monchengladbach',
  'mgladbach': 'borussia monchengladbach',
  'gladbach': 'borussia monchengladbach',
  'bayern munich': 'bayern',
  'bayern munchen': 'bayern',
  'ein frankfurt': 'frankfurt',
  'eintracht frankfurt': 'frankfurt',
  'koln': 'koln',
  'cologne': 'koln',
  'mainz 05': 'mainz',
  'bayer leverkusen': 'leverkusen',
  'rb leipzig': 'leipzig',
  'borussia dortmund': 'dortmund',
  'st pauli': 'pauli',
  'slavia prague': 'slavia praha',
  'sparta prague': 'sparta praha',
  'psv eindhoven': 'psv',
  'ajax amsterdam': 'ajax',
  'sporting cp': 'sporting',
  'red star belgrade': 'crvena zvezda'
};

function matchTeamKey(espnNames, refTeams) {
  if (!refTeams || !refTeams.length) return espnNames[0] || '';
  let best = null, bestScore = 0;
  for (const raw of espnNames) {
    if (!raw) continue;
    const n0 = norm(raw);
    const k = ALIAS[n0] || n0;
    const kt = k.split(' ').filter(Boolean);
    for (const ref of refTeams) {
      for (const c of ref.cands) {
        if (!c) continue;
        const ct = c.split(' ').filter(Boolean);
        let sc = 0;
        if (c === k) sc = 5;
        else if (kt.length && kt.every((t) => ct.includes(t))) sc = 4 - Math.abs(ct.length - kt.length) * 0.1;
        else if (ct.length && ct.every((t) => kt.includes(t))) sc = 3.5 - Math.abs(ct.length - kt.length) * 0.1;
        else if (k.length >= 4 && (c.includes(k) || k.includes(c))) sc = 2.5;
        else {
          const overlap = kt.filter((t) => t.length >= 3 && ct.includes(t)).length;
          if (overlap) sc = overlap / Math.max(kt.length, ct.length) * 2;
        }
        if (sc > bestScore) { bestScore = sc; best = ref.key; }
      }
    }
  }
  return bestScore >= 1.2 ? best : (espnNames[0] || '');
}

function posCode(abbr) {
  const a = String(abbr || '').toUpperCase();
  if (!a) return 'MED';
  if (a === 'G' || a === 'GK') return 'ARQ';
  if (/^(D|CD|CB|LB|RB|WB|SW|LWB|RWB)/.test(a)) return 'DEF';
  if (/^(F|ST|CF|LW|RW|W|LF|RF|SS)/.test(a)) return 'DEL';
  return 'MED';
}

async function fetchJson(url, retries = 2) {
  for (let i = 0; i <= retries; i++) {
    try {
      const r = await fetch(url);
      if (!r.ok) throw new Error('HTTP ' + r.status);
      return await r.json();
    } catch (e) {
      if (i === retries) return null;
      await new Promise((ok) => setTimeout(ok, 350 * (i + 1)));
    }
  }
  return null;
}

async function enLotes(items, size, fn) {
  const out = [];
  for (let i = 0; i < items.length; i += size) {
    const res = await Promise.all(items.slice(i, i + size).map(fn));
    out.push(...res);
  }
  return out;
}

function mean(arr, dec = 1) {
  if (!arr.length) return null;
  return Number((arr.reduce((a, b) => a + b, 0) / arr.length).toFixed(dec));
}
function safeLine80(arr) {
  if (!arr.length) return null;
  const s = arr.slice().sort((a, b) => a - b);
  const idx = Math.min(s.length - 1, Math.floor(s.length * 0.2));
  return s[idx];
}
function pctGe(arr, th) {
  if (!arr.length) return null;
  return Math.round(100 * arr.filter((v) => v >= th).length / arr.length);
}
function statNum(stats, name) {
  const item = (stats || []).find((s) => s.name === name);
  if (!item) return null;
  const v = item.value != null ? Number(item.value) : Number(item.displayValue);
  return Number.isFinite(v) ? v : null;
}

async function collectLeague(code, slug, refTeams) {
  const tj = await fetchJson('https://site.api.espn.com/apis/site/v2/sports/soccer/' + slug + '/teams');
  const teams = (tj?.sports?.[0]?.leagues?.[0]?.teams || []).map((x) => x.team);
  if (!teams.length) return null;

  const evMap = new Map();
  await enLotes(teams, 12, async (t) => {
    const sch = await fetchJson('https://site.api.espn.com/apis/site/v2/sports/soccer/' + slug + '/teams/' + t.id + '/schedule');
    for (const ev of sch?.events || []) {
      if (ev.competitions?.[0]?.status?.type?.completed) evMap.set(ev.id, ev);
    }
  });

  const finished = [...evMap.values()].sort((a, b) => new Date(a.date) - new Date(b.date));
  const summaries = await enLotes(finished, 20, async (ev) => {
    const sum = await fetchJson('https://site.api.espn.com/apis/site/v2/sports/soccer/' + slug + '/summary?event=' + ev.id);
    return sum ? { ev, sum } : null;
  });

  const teamLogs = {};   // teamKey -> list of match boxscores
  const teamLastEv = {}; // teamKey -> latest finished eventId
  const players = {};    // athleteId -> player record

  const getTeamLog = (k) => teamLogs[k] || (teamLogs[k] = []);

  for (const item of summaries) {
    if (!item) continue;
    const { ev, sum } = item;
    const comp = ev.competitions?.[0];
    const hc = comp?.competitors?.find((c) => c.homeAway === 'home');
    const ac = comp?.competitors?.find((c) => c.homeAway === 'away');
    if (!hc || !ac) continue;

    const hKey = matchTeamKey([hc.team?.shortDisplayName, hc.team?.displayName], refTeams);
    const aKey = matchTeamKey([ac.team?.shortDisplayName, ac.team?.displayName], refTeams);
    teamLastEv[hKey] = ev.id;
    teamLastEv[aKey] = ev.id;

    /* 1. Goles 1T y 2T desde keyEvents */
    let h1t = 0, h2t = 0, a1t = 0, a2t = 0;
    const scoring = (sum.keyEvents || []).filter((e) => e.scoringPlay);
    const hScore = Number(hc.score?.value ?? hc.score ?? 0);
    const aScore = Number(ac.score?.value ?? ac.score ?? 0);
    let parsedGoals = 0;
    for (const g of scoring) {
      const tid = g.team?.id;
      const min = Number(String(g.clock?.displayValue || '').match(/\d+/)?.[0] || 0);
      const is1T = g.period?.number === 1 || (g.period?.number == null && min > 0 && min <= 45 && !String(g.clock?.displayValue || '').startsWith('46'));
      if (tid === hc.team?.id) { if (is1T) h1t++; else h2t++; parsedGoals++; }
      else if (tid === ac.team?.id) { if (is1T) a1t++; else a2t++; parsedGoals++; }
    }
    const hasHalves = parsedGoals === (hScore + aScore);

    /* 2. Team boxscores (remates, tiros al arco, córners, amarillas, rojas, faltas) */
    const bt = sum.boxscore?.teams || [];
    const hBox = bt.find((x) => x.homeAway === 'home' || x.team?.id === hc.team?.id) || bt[0];
    const aBox = bt.find((x) => x.homeAway === 'away' || x.team?.id === ac.team?.id) || bt[1];
    if (hBox?.statistics?.length && aBox?.statistics?.length) {
      const hs = hBox.statistics, as = aBox.statistics;
      const pushBox = (key, oppName, cond, gf, ga, mine, opp, g1, g2) => {
        const s = statNum(mine, 'totalShots');
        const sa = statNum(opp, 'totalShots');
        const st = statNum(mine, 'shotsOnTarget');
        const sta = statNum(opp, 'shotsOnTarget');
        const cf = statNum(mine, 'wonCorners');
        const ca = statNum(opp, 'wonCorners');
        const y = statNum(mine, 'yellowCards');
        const ya = statNum(opp, 'yellowCards');
        const r = statNum(mine, 'redCards');
        const rr = statNum(opp, 'redCards');
        const f = statNum(mine, 'foulsCommitted');
        const fa = statNum(opp, 'foulsCommitted');
        const of = statNum(mine, 'offsides');
        const ofr = statNum(opp, 'offsides');
        const t = (y != null ? y : 0) + (r != null ? r : 0);
        const tr = (ya != null ? ya : 0) + (rr != null ? rr : 0);
        const d = String(ev.date || '').slice(0, 10);
        getTeamLog(key).push({ d, opp: oppName, cond, gf, ga, s, sa, st, sta, cf, ca, y, r, rr, t: (y != null || r != null) ? t : null, tr: (ya != null || rr != null) ? tr : null, f, fa, of, ofr, g1: hasHalves ? g1 : null, g2: hasHalves ? g2 : null });
      };
      const hOpp = ac.team?.shortDisplayName || ac.team?.displayName || aKey;
      const aOpp = hc.team?.shortDisplayName || hc.team?.displayName || hKey;
      pushBox(hKey, hOpp, 'L', hScore, aScore, hs, as, h1t, h2t);
      pushBox(aKey, aOpp, 'V', aScore, hScore, as, hs, a1t, a2t);
    }

    /* 3. Player rosters (boxscores por jugador por partido) */
    for (const ros of sum.rosters || []) {
      const isHome = ros.homeAway === 'home' || ros.team?.id === hc.team?.id;
      const tKey = isHome ? hKey : aKey;
      for (const entry of ros.roster || []) {
        const played = entry.starter || entry.subbedIn || statNum(entry.stats, 'appearances') > 0;
        if (!played) continue;
        const aid = String(entry.athlete?.id || entry.athlete?.displayName || '');
        if (!aid) continue;
        const name = entry.athlete?.displayName || entry.athlete?.shortName || '';
        if (!name) continue;
        const st = entry.stats || [];
        const g = statNum(st, 'totalGoals') || 0;
        const a = statNum(st, 'goalAssists') || 0;
        const sh = statNum(st, 'totalShots') || 0;
        const sot = statNum(st, 'shotsOnTarget') || 0;
        const fc = statNum(st, 'foulsCommitted') || 0;
        const fs = statNum(st, 'foulsSuffered') || 0;
        const yc = statNum(st, 'yellowCards') || 0;
        const rc = statNum(st, 'redCards') || 0;
        const of = statNum(st, 'offsides') || 0;
        const sv = statNum(st, 'saves') || 0;
        const pid = tKey + '|' + aid;
        if (!players[pid]) {
          players[pid] = {
            n: name, t: tKey, p: posCode(entry.position?.abbreviation),
            pj: 0, stN: 0, lastEv: null,
            tot: { g: 0, a: 0, s: 0, st: 0, fc: 0, fs: 0, y: 0, r: 0, of: 0, sv: 0 },
            m: []
          };
        }
        const rec = players[pid];
        rec.pj++;
        if (entry.starter) rec.stN++;
        rec.lastEv = ev.id;
        rec.tot.g += g; rec.tot.a += a; rec.tot.s += sh; rec.tot.st += sot;
        rec.tot.fc += fc; rec.tot.fs += fs; rec.tot.y += yc; rec.tot.r += rc;
        rec.tot.of += of; rec.tot.sv += sv;
        rec.m.push([g, a, sh, sot, fc, fs, yc, rc, of, sv]);
      }
    }
  }

  /* Agregar métricas avanzadas por equipo (GRAL / LOCAL / VISITA) igual a DashFut */
  const equipos = {};
  for (const [k, logs] of Object.entries(teamLogs)) {
    const loc = logs.filter((x) => x.cond === 'L');
    const vis = logs.filter((x) => x.cond === 'V');
    const tri = (fn) => [fn(logs), fn(loc), fn(vis)];
    const nums = (list, prop) => list.map((x) => x[prop]).filter((v) => v != null);

    equipos[k] = {
      pj: [logs.length, loc.length, vis.length],
      g1t: tri((l) => mean(nums(l, 'g1'), 1)),
      g2t: tri((l) => mean(nums(l, 'g2'), 1)),
      rem: {
        tot: tri((l) => mean(nums(l, 's'), 1)),
        st: tri((l) => mean(nums(l, 'st'), 1)),
        acc: tri((l) => {
          const ts = nums(l, 's').reduce((a, b) => a + b, 0);
          const tt = nums(l, 'st').reduce((a, b) => a + b, 0);
          return ts > 0 ? Math.round(100 * tt / ts) : null;
        }),
        l80: tri((l) => safeLine80(nums(l, 's'))),
        p10: tri((l) => pctGe(nums(l, 's'), 10)),
        p15: tri((l) => pctGe(nums(l, 's'), 15))
      },
      cor: {
        fav: tri((l) => mean(nums(l, 'cf'), 1)),
        con: tri((l) => mean(nums(l, 'ca'), 1)),
        tot: tri((l) => mean(l.filter((x) => x.cf != null && x.ca != null).map((x) => x.cf + x.ca), 1)),
        l80: tri((l) => safeLine80(l.filter((x) => x.cf != null && x.ca != null).map((x) => x.cf + x.ca))),
        p8: tri((l) => pctGe(l.filter((x) => x.cf != null && x.ca != null).map((x) => x.cf + x.ca), 8)),
        p10: tri((l) => pctGe(l.filter((x) => x.cf != null && x.ca != null).map((x) => x.cf + x.ca), 10))
      },
      ama: {
        xp: tri((l) => mean(nums(l, 'y'), 1)),
        l80: tri((l) => safeLine80(nums(l, 'y'))),
        p2: tri((l) => pctGe(nums(l, 'y'), 2)),
        p3: tri((l) => pctGe(nums(l, 'y'), 3))
      },
      roj: {
        xp: tri((l) => mean(nums(l, 'r'), 1)),
        riv: tri((l) => mean(nums(l, 'rr'), 1)),
        p1: tri((l) => pctGe(l.filter((x) => x.r != null && x.rr != null).map((x) => x.r + x.rr), 1))
      },
      fal: {
        xp: tri((l) => mean(nums(l, 'f'), 1)),
        l80: tri((l) => safeLine80(nums(l, 'f'))),
        p10: tri((l) => pctGe(nums(l, 'f'), 10)),
        p14: tri((l) => pctGe(nums(l, 'f'), 14))
      },
      hist: logs.slice().sort((a, b) => String(b.d).localeCompare(String(a.d))).slice(0, 20)
        .map((x) => [x.d, x.opp, x.cond, x.gf, x.ga, x.s, x.sa, x.st, x.sta, x.cf, x.ca, x.f, x.fa, x.t, x.tr, x.of, x.ofr])
    };
  }

  const jugList = Object.values(players).map((rec) => ({
    n: rec.n,
    t: rec.t,
    p: rec.p,
    pj: rec.pj,
    stN: rec.stN,
    miss: teamLastEv[rec.t] ? rec.lastEv !== teamLastEv[rec.t] : false,
    tot: rec.tot,
    m: rec.m.slice(-20)
  })).sort((a, b) => (b.tot.g + b.tot.a) - (a.tot.g + a.tot.a) || b.tot.st - a.tot.st || b.pj - a.pj);

  return { partidos: finished.length, equipos, jugadores: jugList };
}

(async () => {
  let ligasJson = {};
  try { ligasJson = JSON.parse(fs.readFileSync('datos_ligas.json', 'utf8')); } catch (e) {}

  const out = { actualizado: new Date().toISOString(), ligas: {} };
  let totalJug = 0, totalPart = 0;

  for (const [code, slug] of Object.entries(SLUGS)) {
    const tbl = ligasJson[code]?.standings?.standings?.[0]?.table || [];
    const refTeams = tbl.map((x) => {
      const key = x.team.shortName || x.team.name;
      return { key, cands: [norm(x.team.name), norm(x.team.shortName || '')].filter(Boolean) };
    });
    console.log('→ Recopilando jugadores y boxscores:', code, '(' + slug + ')...');
    try {
      const data = await collectLeague(code, slug, refTeams);
      if (data) {
        out.ligas[code] = data;
        totalJug += data.jugadores.length;
        totalPart += data.partidos;
        console.log('  ✓', code, ':', data.partidos, 'partidos,', Object.keys(data.equipos).length, 'equipos,', data.jugadores.length, 'jugadores');
      }
    } catch (e) {
      console.warn('  ✗', code, 'falló:', e.message);
    }
  }

  fs.writeFileSync('datos_jugadores.json', JSON.stringify(out));
  const kb = Math.round(fs.statSync('datos_jugadores.json').size / 1024);
  console.log('Listo: datos_jugadores.json ·', totalPart, 'partidos ·', totalJug, 'jugadores ·', kb, 'KB');
})();
