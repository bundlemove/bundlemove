// Finds loads that fit in one van. Plain arithmetic, no AI: same dates, enough
// space, and a shared trip that is clearly shorter than separate ones.
import { hop, km, tripKm } from './geo.mjs';
import { weight } from './move.mjs';
import { round, addDays, localDay } from './core.mjs';

/** What makes a good van. The owner can change it here; docs/agents.md explains it. */
export const RULES = {
  near_km: 25,       // pick-ups this close to each other, and deliveries too, are one stop area for a mover
  most: 12,          // people in a van whose loads start and end close together
  most_apart: 6,     // people in a van that has to drive around for them
  long_km: 300,      // from here on a trip is a long one, and a stop on the way costs a mover little
  long_stops: 4,     // so a long trip may take up to `most` people, as long as it has no more stop areas than this
  min_saving: 0.35,  // apart from each other, each load must save this share of its own trip
  full: 0.8,         // from here on movers are asked
  lead_days: 21,     // or this many days before the first possible day, with two people or more
};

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
const single = (b) => ({ loads: [b], km: solo(b) });
/** What a van is worth to a mover: how much it carries, times how far. */
const worth = (members) => members.reduce((s, b) => s + b.volume_m3 * solo(b), 0);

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

// ---- loads that start and end close together
const known = new Map();
const near = (a, b) => { const k = a < b ? `${a} ${b}` : `${b} ${a}`; if (!known.has(k)) { if (known.size > 50_000) known.clear(); known.set(k, a === b || km(a, b) <= RULES.near_km); } return known.get(k); };
const close = (a, b) => near(a.from.area, b.from.area) && near(a.to.area, b.to.area);
/** The fullest van out of loads that all fit together, with at most RULES.most of them. Counts in tenths of a cubic metre, rounded up, so it is never too full. */
function fill(loads, van) {
  const room = Math.floor(van * 10), best = Array.from({ length: RULES.most + 1 }, () => new Array(room + 1).fill(null)); best[0][0] = { i: -1 };
  loads.forEach((b, i) => { const v = Math.max(1, Math.ceil(b.volume_m3 * 10 - 1e-9)); for (let n = RULES.most; n > 0; n--) for (let m = room; m >= v; m--) if (!best[n][m] && best[n - 1][m - v]) best[n][m] = { i, before: best[n - 1][m - v] }; });
  // Of equally full vans the one with fewer people: fewer doors to stop at.
  for (let m = room; m > 0; m--) for (let n = 2; n <= RULES.most; n++) if (best[n][m]) { const out = []; for (let x = best[n][m]; x.i >= 0; x = x.before) out.unshift(loads[x.i]); return out; }
  return [];
}
/** Places a driver has to go to. Addresses close together count as one. */
const areas = (stops) => { const c = []; for (const s of stops) if (!c.some((a) => near(a, s.area))) c.push(s.area); return c.length; };
function closeBundles(pool, van) {
  const out = [], seen = new Map(); let rest = pool;
  while (rest.length > 1) {
    let best = null;
    // Requests for the same route and days lead to the same group, so one of them is enough. And a load that starts and ends like one in the group needs no second look.
    const seeds = new Map(), route = (b) => `${b.from.area} ${b.to.area}`; for (const b of rest) { const k = `${route(b)} ${b.date_from} ${b.date_to}`; if (!seeds.has(k)) seeds.set(k, b); }
    for (const seed of seeds.values()) for (const day of new Set(rest.map((b) => b.date_from).filter((d) => d >= seed.date_from && d <= seed.date_to))) {
      const group = [seed], routes = new Map([[route(seed), seed]]);
      for (const c of rest) if (c !== seed && c.date_from <= day && c.date_to >= day && (routes.has(route(c)) || [...routes.values()].every((g) => close(g, c)))) { group.push(c); routes.set(route(c), c); }
      if (group.length < 2) continue;
      const key = group.map((b) => b.id).sort().join(); if (!seen.has(key)) { const m = fill([...group].sort((a, b) => a.id.localeCompare(b.id)), van), p = m.length > 1 && planBundle(m, van); seen.set(key, p && p.saved_km > 0 ? { p, members: m, m3: Math.round(p.volume), areas: areas(p.stops) } : null); }
      const x = seen.get(key); if (x && (!best || x.m3 > best.m3 || (x.m3 === best.m3 && (x.areas < best.areas || (x.areas === best.areas && x.p.km < best.p.km))))) best = x;
    }
    if (!best) break;
    out.push({ ...best.p, close: true }); rest = rest.filter((b) => !best.members.includes(b));
  }
  return [out, rest];
}
/** What the owner needs to know about a van that is filling up. */
function judge(p, van, today) {
  const full = p.peak / van, soon = addDays(p.date_from, -RULES.lead_days) <= today;
  return { ...p, close: !!p.close, full: round(full), people: p.members.length, areas: areas(p.stops), ready: full >= RULES.full ? 'full' : soon ? 'date' : '', asks_on: addDays(p.date_from, -RULES.lead_days) };
}

/** At most so many requests at once, or the sums take too long. Every route gets its turn, so that a hundred invented requests for one route cannot push out everybody else. */
function fair(list, most) {
  if (list.length <= most) return list;
  const turn = new Map(), at = (b) => { const k = `${b.from.area} ${b.to.area}`, n = turn.get(k) || 0; turn.set(k, n + 1); return n; };
  return list.map((b, i) => [at(b), i, b]).sort((a, b) => a[0] - b[0] || a[1] - b[1]).slice(0, most).sort((a, b) => a[1] - b[1]).map((x) => x[2]);
}
/** Vans from the open requests: first loads that start and end close together, then those that share a longer trip. The same requests always give the same vans. */
export function findBundles(briefs, van = 20, today = localDay()) {
  const some = briefs.filter((b) => b.volume_m3 > 0 && b.volume_m3 <= van).sort((a, b) => a.date_from.localeCompare(b.date_from) || a.id.localeCompare(b.id)), all = fair(some, 150);
  const byId = new Map(all.map((b) => [b.id, b])), of = (p) => p.members.map((id) => byId.get(id)), far = (a, b) => worth(of(b)) - worth(of(a)) || a.members[0].localeCompare(b.members[0]);
  const [close, left] = closeBundles(all, van), full = (p) => p.peak >= RULES.full * van, out = close.filter(full);
  let rest = left, open = close.filter((p) => !full(p)).sort(far);
  // A van that is not full yet also takes loads on its way. Otherwise the space stays empty and those people wait for nothing.
  // Movers want long trips, so the van that carries most over the longest way chooses first. It may take in a smaller van
  // that lies on its way, but only with everybody in it, so that nobody is left behind.
  while (open.length) {
    const p = open.shift(), members = of(p), g = grow({ members, stops: p.stops, km: p.km, from: p.date_from, to: p.date_to }, [...rest.map(single), ...open.map((o) => ({ loads: of(o), km: o.km }))], van);
    if (g.members.length === members.length) { out.push(p); continue; }
    const taken = new Set(g.members); rest = rest.filter((b) => !taken.has(b)); open = open.filter((o) => !taken.has(byId.get(o.members[0]))); out.push(done(g));
  }
  return [...out, ...apart(rest, van)].sort(far).map((p) => judge(p, van, today));
}
/** So many people are fine for a van that has to drive around, more of them on a long trip with few places to stop. */
const roomy = (members, stops) => members.length <= RULES.most_apart || (members.length <= RULES.most && members.some((b) => solo(b) >= RULES.long_km) && areas(stops) <= RULES.long_stops);
/** Takes in one more load after the other, the one that saves most first, as long as each is worth the detour. The pool holds single loads and whole small vans, each with the way it drives without this van. */
function grow(g, pool, van) {
  while (g.members.length < RULES.most) {
    let step = null;
    for (const c of pool) {
      if (g.members.includes(c.loads[0]) || g.members.length + c.loads.length > RULES.most) continue;
      let r = g, { from, to } = g;
      for (const b of c.loads) { from = from > b.date_from ? from : b.date_from; to = to < b.date_to ? to : b.date_to; r = from <= to && insert(r.stops, b, van); if (!r) break; }
      if (!r) continue;
      const saved = c.km - (r.km - g.km), members = [...g.members, ...c.loads];
      if (saved < RULES.min_saving * c.km || !roomy(members, r.stops)) continue;
      if (!step || saved > step.saved) step = { saved, members, stops: r.stops, km: r.km, from, to };
    }
    if (!step) break;
    g = step;
  }
  return g;
}
const done = (g) => plan(g.members, g.stops, g.km, g.from, g.to);
function apart(pool, van) {
  const out = [];
  while (pool.length > 1) {
    let best = null; const each = pool.map(single);
    for (const seed of pool) {
      const g = grow({ members: [seed], ...insert([], seed, van), from: seed.date_from, to: seed.date_to }, each, van);
      if (g.members.length < 2) continue;
      const p = done(g);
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
  const w = briefs.map(weight);
  const sum = w.reduce((a, b) => a + b, 0);
  const raw = w.map((x) => (cents * x) / sum);
  const out = raw.map(Math.floor);
  const order = raw.map((r, i) => [r - out[i], i]).sort((a, b) => b[0] - a[0]);
  for (let rest = cents - out.reduce((a, b) => a + b, 0), i = 0; rest > 0; rest--, i++) out[order[i][1]]++;
  return Object.fromEntries(briefs.map((b, i) => [b.id, out[i]]));
}
