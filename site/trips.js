// Simulated trips for the map and the moving list. The page build and the browser use the same code,
// so the page already shows the trips of its own country before any script runs.
/** The order of stops for loads that go the same way: along the common direction. */
export function order(list) {
  const dx = list.reduce((s, l) => s + l.b.x - l.a.x, 0), dy = list.reduce((s, l) => s + l.b.y - l.a.y, 0), at = (p) => p.x * dx + p.y * dy;
  const stops = list.flatMap((l) => [{ load: l.i, up: true, at: at(l.a) }, { load: l.i, up: false, at: at(l.b) }]).sort((a, b) => a.at - b.at || b.up - a.up);
  const ok = list.every((l) => at(l.a) < at(l.b));
  return ok ? stops : [...stops.filter((s) => s.up), ...stops.filter((s) => !s.up)];
}
const gap = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
/** Kilometres saved when these loads share a van, from distances on the map. */
export function saved(list, stops, unit) {
  const at = stops.map((s) => { const l = list.find((x) => x.i === s.load); return s.up ? l.a : l.b; });
  const alone = list.reduce((s, l) => s + gap(l.a, l.b), 0), shared = at.slice(1).reduce((s, p, i) => s + gap(at[i], p), 0);
  return Math.max(0, Math.round((alone - shared) * unit * 1.18));
}
/** Trips between the largest cities of a country: up to four vans that share, and three people still looking.
    With a home town every van starts or ends there. */
export function invent(map, samples, lang, town = null) {
  const home = town && { ...town, home: true }, big = map.cities.map((c) => ({ x: c.x, y: c.y, n: c[lang] }));
  const p = home ? [home, ...big.filter((c) => c.n !== home.n && gap(c, home) > 45)] : big, loads = [], vans = [], seen = new Map();
  const add = (a, b, van) => { const l = { ...samples[loads.length % samples.length], a, b, van, i: loads.length }; loads.push(l); for (const c of [a, b]) seen.set(c.n, (seen.get(c.n) || 0) + 1); return l; };
  const taken = (a, b) => loads.some((l) => (l.a === a && l.b === b) || (l.a === b && l.b === a));
  const pairs = p.flatMap((a, i) => p.slice(i + 1).map((b) => [a, b])).sort((x, y) => gap(...y) - gap(...x)), far = gap(...pairs[0]);
  if (p.length < 3 && home) return invent(map, samples, lang);
  /** Only trips of the home town; every second one leads back to it. */
  const ours = (v, [a, b]) => (home && (v % 2 ? a === home : b === home) ? [b, a] : [a, b]), pool = home ? pairs.filter((x) => x.includes(home)) : pairs;
  // Cities that lie on the way, so sharing makes sense.
  const way = (a, b) => p.filter((c) => c !== a && c !== b && gap(a, c) + gap(c, b) < gap(a, b) * 1.3).sort((x, y) => gap(a, x) - gap(a, y));
  const fresh = ([a, b]) => (seen.get(a.n) || 0) + (seen.get(b.n) || 0);
  for (let v = 0; v < 4; v++) {
    const [a, b] = ours(v, pool.filter(([x, y]) => !taken(x, y) && (gap(x, y) > far * 0.35 || !v)).sort((x, y) => fresh(x) - fresh(y) || way(...y).length - way(...x).length || gap(...y) - gap(...x))[0] || []);
    if (!a) break;
    const w = way(a, b).filter((c) => !taken(a, c) || !taken(c, b)), list = [add(a, b, v)];
    if (w.length > 1) list.push(add(a, w.at(-1), v), add(w[0], b, v)); else if (w.length) list.push(add(w[0], b, v)); else list.push(add(a, b, v));
    const stops = order(list); vans.push({ stops, saved: saved(list, stops, map.u) });
    if (loads.length > 9) break;
  }
  const left = pool.filter(([x, y]) => !taken(x, y)); for (const [a, b] of (left.length ? left : pairs.filter(([x, y]) => !taken(x, y))).sort((x, y) => fresh(x) - fresh(y)).slice(0, 3)) add(b, a, null);
  return { loads, vans };
}
/** What the list shows first: trips that came earlier, then the first van's own requests. */
export function opening(scene, rows) {
  const first = new Set(scene.vans[0].stops.map((s) => s.load)), stages = ['moving', 'done', 'done'];
  return [...scene.loads.filter((l) => !first.has(l.i)), ...scene.loads.filter((l) => first.has(l.i))].slice(0, rows).map((l) => [l, l.van === null || first.has(l.i) ? 'open' : stages[l.van % 3]]);
}
