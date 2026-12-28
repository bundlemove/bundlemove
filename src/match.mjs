// Finds loads that fit in one van. Plain arithmetic, no AI: same dates, enough
// space, and a shared trip that is clearly shorter than separate ones.
import { hop, tripKm } from './geo.mjs';
import { estimate } from './move.mjs';
import { round } from './core.mjs';

const MIN_SAVING = 0.35;  // each load must save this share of its own trip
const MAX_LOADS = 6;

export function routeKm(stops) {
  let d = 0;
  for (let i = 1; i < stops.length; i++) d += hop(stops[i - 1].area, stops[i].area);
  return Math.max(12, Math.round(d));
}
export function peakLoad(stops) {
  let load = 0, peak = 0;
  for (const s of stops) { load += s.type === 'pickup' ? s.m3 : -s.m3; peak = Math.max(peak, load); }
  return round(peak);
}
const ends = (b) => [
  { type: 'pickup', id: b.id, area: b.from.area, region: b.from.region, m3: b.volume_m3 },
  { type: 'dropoff', id: b.id, area: b.to.area, region: b.to.region, m3: b.volume_m3 },
];
/** Cheapest place to put one more load into a route, keeping everyone's order. */
function insert(stops, b, van) {
  const [p, d] = ends(b);
  let best = null;
  for (let i = 0; i <= stops.length; i++) for (let j = i; j <= stops.length; j++) {
    const next = [...stops.slice(0, i), p, ...stops.slice(i, j), d, ...stops.slice(j)];
    if (peakLoad(next) > van) continue;
    const km = routeKm(next);
    if (!best || km < best.km) best = { stops: next, km };
  }
  return best;
}
const solo = (b) => tripKm(b.from.area, b.to.area);

function plan(members, stops, km, from, to) {
  const soloKm = members.reduce((s, b) => s + solo(b), 0);
  return { members: members.map((b) => b.id), stops, km, solo_km: soloKm, saved_km: soloKm - km,
    volume: round(members.reduce((s, b) => s + b.volume_m3, 0)), peak: peakLoad(stops), date_from: from, date_to: to };
}

/** Builds one bundle from loads someone picked by hand. Throws nothing: returns null if they can't share. */
export function planBundle(briefs, van = 20) {
  let stops = [], km = 0, from = '0000', to = '9999';
  for (const b of briefs) {
    from = from > b.date_from ? from : b.date_from; to = to < b.date_to ? to : b.date_to;
    const best = insert(stops, b, van);
    if (!best || from > to) return null;
    ({ stops, km } = best);
  }
  return briefs.length ? plan(briefs, stops, km, from, to) : null;
}

export function findBundles(briefs, van = 20) {
  let pool = briefs.filter((b) => b.volume_m3 > 0 && b.volume_m3 <= van).slice(0, 150);
  const out = [];
  while (pool.length > 1) {
    let best = null;
    for (const seed of pool) {
      const first = insert([], seed, van);
      let g = { members: [seed], ...first, from: seed.date_from, to: seed.date_to };
      for (;;) {
        let step = null;
        if (g.members.length < MAX_LOADS) for (const c of pool) {
          if (g.members.includes(c)) continue;
          const from = g.from > c.date_from ? g.from : c.date_from, to = g.to < c.date_to ? g.to : c.date_to;
          if (from > to) continue;
          const r = insert(g.stops, c, van);
          if (!r) continue;
          const saved = solo(c) - (r.km - g.km);
          if (saved < MIN_SAVING * solo(c)) continue;
          if (!step || saved > step.saved) step = { saved, members: [...g.members, c], stops: r.stops, km: r.km, from, to };
        }
        if (!step) break;
        g = step;
      }
      if (g.members.length < 2) continue;
      const p = plan(g.members, g.stops, g.km, g.from, g.to);
      if (!best || p.saved_km > best.p.saved_km) best = { p, members: g.members };
    }
    if (!best) break;
    out.push(best.p);
    pool = pool.filter((b) => !best.members.includes(b));
  }
  return out;
}

/** Splits a mover's price in proportion to what each load would cost alone. Adds up to the cent. */
export function split(cents, briefs) {
  const w = briefs.map((b) => estimate(b)?.mid || 1);
  const sum = w.reduce((a, b) => a + b, 0);
  const raw = w.map((x) => (cents * x) / sum);
  const out = raw.map(Math.floor);
  const order = raw.map((r, i) => [r - out[i], i]).sort((a, b) => b[0] - a[0]);
  for (let rest = cents - out.reduce((a, b) => a + b, 0), i = 0; rest > 0; rest--, i++) out[order[i][1]]++;
  return Object.fromEntries(briefs.map((b, i) => [b.id, out[i]]));
}
