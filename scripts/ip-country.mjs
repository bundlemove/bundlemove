// The same lookup as site/country.php, for the local preview and the tests.
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
const CITY = path.resolve(import.meta.dirname, '../site/ip-city'), LAND = path.resolve(import.meta.dirname, '../site/ip');
/** { country, at }: the country and, where the table knows it, latitude and longitude of the town. */
export function placeOf(ip, dir = fs.existsSync(CITY) ? CITY : LAND) {
  const none = { country: null, at: null }, kind = net.isIP(ip); if (!kind) return none;
  const n = kind === 4 ? 4 : 6, data = fs.readFileSync(path.join(dir, `ipv${kind}.bin`)), key = Buffer.alloc(n);
  if (kind === 4) ip.split('.').forEach((x, i) => { key[i] = +x; });
  else { const [a, b] = ip.split('::'), l = a ? a.split(':') : [], r = b ? b.split(':') : [], all = b === undefined ? l : [...l, ...Array(8 - l.length - r.length).fill('0'), ...r]; all.slice(0, 3).forEach((x, i) => key.writeUInt16BE(parseInt(x, 16), i * 2)); }
  let low = 0, high = data.length / (n + 3) - 1, found = 0;
  while (low <= high) { const mid = (low + high) >> 1, at = mid * (n + 3); if (data.compare(key, 0, n, at, at + n) <= 0) { found = data.readUIntBE(at + n, 3); low = mid + 1; } else high = mid - 1; }
  if (!found) return none;
  const t = fs.readFileSync(path.join(dir, 'towns.bin')).subarray(found * 6, found * 6 + 6), y = t.readUInt16BE(2), x = t.readUInt16BE(4);
  return { country: t.toString('latin1', 0, 2), at: y ? [Math.round((y / 364 - 90) * 1000) / 1000, Math.round((x / 182 - 180) * 1000) / 1000] : null };
}
