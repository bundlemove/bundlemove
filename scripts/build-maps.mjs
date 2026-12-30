// node scripts/build-maps.mjs <folder>: country outlines for the website, from Natural Earth (public domain).
// Needed only when the maps change; the results are in site/maps. The folder holds these files from
// https://github.com/nvkelso/natural-earth-vector (geojson): ne_10m_admin_0_countries as c10.json,
// ne_50m_admin_0_countries as c50.json, ne_10m_populated_places as p10.json.
import fs from 'node:fs';
import path from 'node:path';
import { regions } from '../src/core.mjs';

const src = process.argv[2], OUT = path.resolve(import.meta.dirname, '../site/maps');
const load = (f) => JSON.parse(fs.readFileSync(path.join(src, f), 'utf8')).features;
const fine = load('c10.json'), coarse = load('c50.json'), places = load('p10.json');
const iso = (p) => (/^[A-Z]{2}$/.test(p.ISO_A2) ? p.ISO_A2 : p.ISO_A2_EH);
const merc = ([lon, lat]) => [lon * Math.PI / 180, -Math.log(Math.tan(Math.PI / 4 + Math.max(-83, Math.min(83, lat)) * Math.PI / 360))];
const area = (r) => Math.abs(r.reduce((s, [x, y], i) => { const [a, b] = r[(i + 1) % r.length]; return s + x * b - a * y; }, 0) / 2);
const box = (rs) => { const p = rs.flat(); let [a, b, c, d] = [1e9, 1e9, -1e9, -1e9]; for (const [x, y] of p) { a = Math.min(a, x); b = Math.min(b, y); c = Math.max(c, x); d = Math.max(d, y); } return [a, b, c, d]; };
// Douglas-Peucker: keeps the shape, drops points nobody would see.
function thin(p, tol) {
  if (p.length < 3) return p;
  const [ax, ay] = p[0], [bx, by] = p.at(-1), len = Math.hypot(bx - ax, by - ay);
  let far = 0, at = 0;
  for (let i = 1; i < p.length - 1; i++) { const [x, y] = p[i], d = len ? Math.abs((bx - ax) * (ay - y) - (ax - x) * (by - ay)) / len : Math.hypot(x - ax, y - ay); if (d > far) { far = d; at = i; } }
  return far > tol ? [...thin(p.slice(0, at + 1), tol).slice(0, -1), ...thin(p.slice(at), tol)] : [p[0], p.at(-1)];
}
const index = [];
for (const c of coarse) {
  const code = iso(c.properties), g = (fine.find((f) => iso(f.properties) === code) || c).geometry;
  if (!/^[A-Z]{2}$/.test(code) || code === 'AQ' || index.some((x) => x.code === code)) continue;
  let rings = (g.type === 'Polygon' ? [g.coordinates] : g.coordinates).map((p) => p[0].map(merc)).sort((a, b) => area(b) - area(a));
  const [x0, y0, x1, y1] = box([rings[0]]), w0 = x1 - x0, h0 = y1 - y0, big = area(rings[0]);
  // The main land and what lies around it. Far-away parts would shrink the map to nothing.
  rings = rings.filter((r) => { const [a, b, d, e] = box([r]), k = area(r) > big * 0.03 ? 0.6 : 0.12; return area(r) > big * 0.0006 && a > x0 - w0 * k && d < x1 + w0 * k && b > y0 - h0 * k && e < y1 + h0 * k; });
  const [l, t, r, b] = box(rings), scale = 1000 / Math.max(r - l, b - t), at = (ll) => { const [x, y] = merc(ll); return [Math.round((x - l) * scale), Math.round((y - t) * scale)]; };
  const w = Math.round((r - l) * scale), h = Math.round((b - t) * scale);
  const d = rings.map((ring) => { const p = ring.map(([x, y]) => [(x - l) * scale, (y - t) * scale]), half = p.length >> 1; return [...thin(p.slice(0, half + 1), 1.1).slice(0, -1), ...thin(p.slice(half), 1.1)].map(([x, y]) => [Math.round(x), Math.round(y)]); }).filter((p) => p.length > 4)
    .map((p) => `M${p.map((q) => q.join(' ')).join('L')}Z`).join('');
  const name = { de: c.properties.NAME_DE, en: c.properties.NAME_EN };
  const map = { code, w, h, d };
  if (code === 'DE') map.regions = Object.fromEntries(Object.entries(regions).map(([k, v]) => [k, [...at([v.lon, v.lat]), v.name]]));
  else {
    const near = Math.max(w, h) * 0.09, cities = [];
    for (const p of places.filter((q) => q.properties.ISO_A2 === code || (code === 'FR' && q.properties.ADM0_A3 === 'FRA') || (code === 'NO' && q.properties.ADM0_A3 === 'NOR')).sort((a, z) => z.properties.POP_MAX - a.properties.POP_MAX)) {
      const [x, y] = at(p.geometry.coordinates);
      if (x < 0 || y < 0 || x > w || y > h || cities.some((q) => Math.hypot(q.x - x, q.y - y) < near)) continue;
      cities.push({ ...Object.fromEntries(['de', 'en', 'es', 'fr', 'ar'].map((l) => [l, p.properties[`NAME_${l.toUpperCase()}`] || p.properties.NAME])), x, y });
      if (cities.length === 9) break;
    }
    if (cities.length < 3) continue;
    map.cities = cities;
  }
  fs.writeFileSync(path.join(OUT, `${code.toLowerCase()}.json`), JSON.stringify(map));
  index.push({ code, name });
}
index.sort((a, b) => a.name.en.localeCompare(b.name.en));
const have = new Set(index.map((x) => x.code)), zones = {};
for (const { code } of index) for (const z of new Intl.Locale(`und-${code}`).getTimeZones?.() || []) zones[z] ??= code;

// Newer names for the same clocks, which some browsers report.
Object.assign(zones, { 'Asia/Kolkata': 'IN', 'Europe/Kyiv': 'UA', 'America/Argentina/Buenos_Aires': 'AR', 'Asia/Ho_Chi_Minh': 'VN', 'Asia/Kathmandu': 'NP', 'Asia/Yangon': 'MM', 'America/Indiana/Indianapolis': 'US' });
fs.writeFileSync(path.join(OUT, 'index.json'), JSON.stringify({ countries: index.map((x) => x.code), zones }));
const sizes = fs.readdirSync(OUT).map((f) => fs.statSync(path.join(OUT, f)).size);
console.log(have.size, 'countries, largest', Math.max(...sizes), 'bytes; zones', Object.keys(zones).length);
