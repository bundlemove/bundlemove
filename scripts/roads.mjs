// node scripts/roads.mjs: distance, driving time, motorways and cities on the way for the routes on the website, into site/roads.json.
// Source: OpenStreetMap (ODbL), routed by the public OSRM server, one request a second. Only pairs that are missing are asked for; --all asks again.
import fs from 'node:fs';
import { towns, label } from '../src/places.mjs';
import { pricing } from '../src/core.mjs';
import { regionOf, areaOf } from '../src/geo.mjs';
import { tripKm } from '../site/estimate.js';
import { ROUTES, endsOf, pair } from '../site/routes.mjs';
import { cities } from '../site/cities.mjs';

const FILE = new URL('../site/roads.json', import.meta.url), kept = process.argv.includes('--all') || !fs.existsSync(FILE) ? {} : JSON.parse(fs.readFileSync(FILE, 'utf8'));
const all = towns().filter((p) => p.cc === 'DE').slice(0, 3000).map((p) => { const at = regionOf(areaOf(p)); return { n: label(p, 'de'), at: [p.lat, p.lon], lat: at.lat, lon: at.lon }; });
const find = (n) => { const t = all.find((x) => x.n === n || `${x.n} am Main` === n); if (!t) throw new Error(`No town ${n}`); return t; };
const crow = (a, b) => Math.hypot((a[0] - b[0]) * 111.2, (a[1] - b[1]) * 111.2 * Math.cos((a[0] * Math.PI) / 180));
/** Large towns, without the boroughs of a larger one that the list holds as places of their own. */
const large = []; for (const t of all.slice(0, 220)) if (large.every((x) => crow(x.at, t.at) > 14)) large.push(t);
const want = new Map(); for (const [a, b] of ROUTES) want.set(pair(a, b), [find(a), find(b), true]);
for (const c of cities) { const a = find(c.city); for (const b of endsOf(a, all, (x, y) => tripKm(x, y, pricing))) if (!want.has(pair(a.n, b.n))) want.set(pair(a.n, b.n), [a, b, false]); }

const out = {};
for (const [k, [x, y, page]] of [...want].sort(([a], [b]) => a.localeCompare(b, 'de'))) {
  const [a, b] = k.split('|')[0] === x.n ? [x, y] : [y, x]; if (kept[k]?.via) { out[k] = kept[k]; continue; }
  const r = await fetch(`https://router.project-osrm.org/route/v1/driving/${a.at[1]},${a.at[0]};${b.at[1]},${b.at[0]}?overview=full&geometries=geojson&steps=true`, { headers: { 'user-agent': 'moving-website-build' }, signal: AbortSignal.timeout(30_000) });
  if (!r.ok) throw new Error(`${k}: ${r.status}`); const { routes: [w] } = await r.json(), line = w.geometry.coordinates.map(([lon, lat]) => [lat, lon]), roads = {};
  for (const s of w.legs[0].steps) for (const m of new Set((s.ref || '').match(/\bA \d+/g))) roads[m] = (roads[m] || 0) + s.distance / 1000;
  const n = page ? 24 : 12, short = Array.from({ length: n + 1 }, (_, i) => line[Math.round((i * (line.length - 1)) / n)].map((v) => +v.toFixed(2)));
  out[k] = { km: Math.round(w.distance / 1000), min: Math.round(w.duration / 60), roads: Object.entries(roads).filter(([, km]) => km >= 15).sort((p, q) => q[1] - p[1]).slice(0, 4).map(([m]) => m), line: short };
  {
    // The eight largest cities within 13 km of the road and more than 30 km from both ends.
    let way = 0; const along = line.map((p, i) => (way += i ? crow(line[i - 1], p) : 0));
    out[k].via = large.filter((t) => crow(t.at, a.at) > 30 && crow(t.at, b.at) > 30).map((t) => { let d = 1e9, i = 0; line.forEach((p, j) => { const x = crow(p, t.at); if (x < d) { d = x; i = j; } }); return { n: t.n, d, km: Math.round((along[i] / way) * w.distance / 1000) }; }).filter((v) => v.d <= 13).slice(0, 8).sort((p, q) => p.km - q.km).map((v) => [v.n, v.km]);
  }
  await new Promise((done) => setTimeout(done, 1100));
}
fs.writeFileSync(FILE, `{\n${Object.entries(out).map(([k, v]) => ` ${JSON.stringify(k)}:${JSON.stringify(v)}`).join(',\n')}\n}\n`); console.log(`${Object.keys(out).length} routes`);
