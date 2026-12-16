// rachas-data.js · Datos de EJEMPLO para la sección Rachas.
// Para conectar la API real, reemplaza solo getTeams(marketId) y devuelve filas con este mismo formato:
// { id, name, league, initials, streak, hits, total, pct, hist:[bool x10, del más antiguo al más reciente], next:{rival, date, home} }

export const UPDATED_AT = '2026-12-16T06:00:00Z'; // 01:00 a. m. hora Lima

export const MARKETS = [
  { id: 'btts', label: 'BTTS', icon: '⚽', unit: 'partidos seguidos' },
  { id: 'o25', label: 'Más de 2.5 goles', icon: '📈', unit: 'partidos seguidos' },
  { id: 'u25', label: 'Menos de 2.5 goles', icon: '📉', unit: 'partidos seguidos' },
  { id: 'win', label: 'Victoria', icon: '🏆', unit: 'victorias seguidas' },
  { id: 'homewin', label: 'Victoria local', icon: '🏠', unit: 'seguidas en casa' },
  { id: 'cs', label: 'Portería a cero', icon: '🧤', unit: 'partidos seguidos' },
  { id: 'cor', label: 'Más de 8.5 córners', icon: '🚩', unit: 'partidos seguidos' },
  { id: 'card', label: 'Más de 4.5 tarjetas', icon: '🟨', unit: 'partidos seguidos' }
];

const TEAMS = [
  ['Manchester City', 'Premier League'], ['Arsenal', 'Premier League'], ['Liverpool', 'Premier League'], ['Aston Villa', 'Premier League'],
  ['Barcelona', 'LaLiga'], ['Real Madrid', 'LaLiga'], ['Atlético de Madrid', 'LaLiga'], ['Villarreal', 'LaLiga'],
  ['Inter', 'Serie A'], ['Napoli', 'Serie A'], ['Atalanta', 'Serie A'], ['Lazio', 'Serie A'],
  ['Bayern München', 'Bundesliga'], ['Leverkusen', 'Bundesliga'], ['Dortmund', 'Bundesliga'], ['RB Leipzig', 'Bundesliga'],
  ['PSG', 'Ligue 1'], ['Marseille', 'Ligue 1'], ['Lyon', 'Ligue 1'], ['Monaco', 'Ligue 1'],
  ['Alianza Lima', 'Liga 1 Perú'], ['Universitario', 'Liga 1 Perú'], ['Sporting Cristal', 'Liga 1 Perú'], ['Melgar', 'Liga 1 Perú'],
  ['Flamengo', 'Brasileirão'], ['Palmeiras', 'Brasileirão']
];

export const LEAGUES = [...new Set(TEAMS.map((t) => t[1]))];

const hash = (s) => { let h = 7; for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619); return h; };
const rng = (seed) => () => {
  seed |= 0; seed = (seed + 0x6D2B79F5) | 0;
  let t = Math.imul(seed ^ (seed >>> 15), 1 | seed);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};
const initials = (n) => n.split(' ').filter(Boolean).slice(0, 2).map((w) => w[0]).join('').toUpperCase();

/** Equipos con racha activa (2 o más) para un mercado. Últimos 40 partidos de cada equipo. */
export function getTeams(marketId) {
  const rows = [];
  TEAMS.forEach(([name, league]) => {
    const r = rng(hash(name + marketId));
    const p = 0.35 + r() * 0.45;                                            // efectividad base
    const k = r() < 0.2 ? 0 : 1 + Math.floor(Math.pow(r(), 1.6) * 11);     // racha activa objetivo
    const seq = Array.from({ length: 40 }, () => r() < p);                  // seq[0] = partido más reciente
    for (let i = 0; i < k; i++) seq[i] = true;
    if (k < 40) seq[k] = false;
    let streak = 0; while (streak < 40 && seq[streak]) streak++;
    if (streak < 2) return;
    const hits = seq.filter(Boolean).length;
    const rivals = TEAMS.filter((t) => t[1] === league && t[0] !== name);
    const rival = rivals[Math.floor(r() * rivals.length)][0];
    const date = new Date(new Date(UPDATED_AT).getTime() + (1 + Math.floor(r() * 5)) * 864e5 + 13 * 36e5).toISOString();
    rows.push({
      id: hash(name).toString(36), name, league, initials: initials(name),
      streak, hits, total: 40, pct: Math.round((hits / 40) * 100),
      hist: seq.slice(0, 10).reverse(),
      next: { rival, date, home: r() < 0.5 }
    });
  });
  return rows;
}
