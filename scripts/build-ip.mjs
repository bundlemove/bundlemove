// node scripts/build-ip.mjs <dbip-city-lite-YYYY-MM.csv.gz>: which country and town an IP address belongs to, for site/country.php.
// The free file comes from https://db-ip.com/db/download/ip-to-city-lite once a month (CC BY 4.0, DB-IP.com). Renew it a few times a year.
// Two results in the same format: site/ip knows countries only, is small and belongs to the repository. site/ip-city also knows towns,
// is about 50 MB and stays out of it (.gitignore). The build puts it on the website where it exists.
//   towns.bin  6 bytes each: country (2 letters), latitude and longitude (2 bytes each, both 0 when only the country is known)
//   ipv4.bin   7 bytes each: start address (4), number of the entry in towns.bin (3); sorted
//   ipv6.bin   9 bytes each: the first 6 bytes of the start address, number (3); sorted
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import readline from 'node:readline';
import { towns, plain } from '../src/places.mjs';

const SITE = path.resolve(import.meta.dirname, '../site'), PER_COUNTRY = 3000; // the same towns as on the website
export const pack = (lat, lon) => [Math.round((lat + 90) * 364) || 1, Math.round((lon + 180) * 182) || 1];

const known = {};
for (const p of towns()) { const c = (known[p.cc] ??= { list: [], names: new Map() }); if (c.list.length >= PER_COUNTRY) continue; c.list.push(p); for (const n of new Set([p.name, ...p.own.split('|')].filter(Boolean).map(plain))) (c.names.get(n) ?? c.names.set(n, []).get(n)).push(p); }
const km = (p, lat, lon) => Math.hypot((p.lat - lat) * 111, (p.lon - lon) * 111 * Math.cos((lat * Math.PI) / 180));
const nearest = (list, lat, lon, max) => { let best = null, d = max; for (const p of list) { if (Math.abs(p.lat - lat) * 111 > d) continue; const k = km(p, lat, lon); if (k < d) { d = k; best = p; } } return best; };
/** "Cologne (Ehrenfeld, Cologne)" is Cologne. A place we don't list goes to the nearest town within 12 km, or only names the country. */
function townFor(cc, city, lat, lon) {
  const c = known[cc]; if (!c || !city) return null;
  return nearest(c.names.get(plain(city.replace(/ \(.*/, ''))) || [], lat, lon, 60) || nearest(c.list, lat, lon, 12);
}

/** One table: entries for countries and towns, and where in the address space each begins. */
function table() {
  const entries = [Buffer.alloc(6)], numbers = new Map([['', 0]]), rows = { 4: [], 6: [] }, last = { 4: [null, -1], 6: [null, -1] };
  return {
    number(cc, p) {
      const k = p ? p.area : cc; if (numbers.has(k)) return numbers.get(k);
      const b = Buffer.alloc(6); b.write(cc, 0, 'latin1'); if (p) { const [y, x] = pack(p.lat, p.lon); b.writeUInt16BE(y, 2); b.writeUInt16BE(x, 4); }
      numbers.set(k, entries.length); return entries.push(b) - 1;
    },
    add(kind, key, n) {
      const [was, num] = last[kind]; if (n === num || was?.equals(key)) return; // smaller parts of one /48 count as the first of them
      const row = Buffer.alloc(key.length + 3); key.copy(row); row.writeUIntBE(n, key.length, 3); rows[kind].push(row); last[kind] = [key, n];
    },
    save(dir) {
      fs.mkdirSync(dir, { recursive: true }); fs.writeFileSync(path.join(dir, 'towns.bin'), Buffer.concat(entries));
      for (const kind of [4, 6]) fs.writeFileSync(path.join(dir, `ipv${kind}.bin`), Buffer.concat(rows[kind]));
      console.log(`${path.basename(dir)}: ${entries.length} countries and towns, ${rows[4].length} parts of IPv4, ${rows[6].length} parts of IPv6`);
    },
  };
}
const v4 = (ip) => { const b = Buffer.alloc(4); ip.split('.').forEach((x, i) => { b[i] = +x; }); return b; };
const v6 = (ip) => { const [a, z] = ip.split('::'), l = a ? a.split(':') : [], r = z ? z.split(':') : [], b = Buffer.alloc(6); [...l, ...Array(z === undefined ? 0 : 8 - l.length - r.length).fill('0'), ...r].slice(0, 3).forEach((x, i) => b.writeUInt16BE(parseInt(x, 16), i * 2)); return b; };
const CSV = /("(?:[^"]|"")*"|[^,]*)(?:,|$)/g, countries = table(), cities = table(), memo = new Map();
for await (const line of readline.createInterface({ input: fs.createReadStream(process.argv[2]).pipe(zlib.createGunzip()) })) {
  const [ip, , , cc, , city, lat, lon] = [...line.matchAll(CSV)].slice(0, 8).map((m) => m[1].replace(/^"|"$/g, '').replace(/""/g, '"')), kind = ip.includes(':') ? 6 : 4, k = `${cc}|${city}|${lat}|${lon}`;
  if (!memo.has(k)) { const real = /^[A-Z]{2}$/.test(cc) && cc !== 'ZZ' ? cc : ''; memo.set(k, [countries.number(real), cities.number(real, real && townFor(cc, city, +lat, +lon))]); }
  const key = kind === 4 ? v4(ip) : v6(ip), [a, b] = memo.get(k); countries.add(kind, key, a); cities.add(kind, key, b);
}
countries.save(path.join(SITE, 'ip')); cities.save(path.join(SITE, 'ip-city'));
