// The same lookup as site/country.php, for the local preview and the tests.
import fs from 'node:fs';
import path from 'node:path';
import net from 'node:net';
const read = (n) => fs.readFileSync(path.resolve(import.meta.dirname, `../site/ip/${n}.bin`));
export function countryOf(ip) {
  const kind = net.isIP(ip); if (!kind) return null;
  const n = kind === 4 ? 4 : 8, data = read(`ipv${kind}`), key = Buffer.alloc(n);
  if (kind === 4) ip.split('.').forEach((x, i) => { key[i] = +x; });
  else { const [a, b] = ip.split('::'), l = a ? a.split(':') : [], r = b ? b.split(':') : [], all = b === undefined ? l : [...l, ...Array(8 - l.length - r.length).fill('0'), ...r]; all.slice(0, 4).forEach((x, i) => key.writeUInt16BE(parseInt(x, 16), i * 2)); }
  let low = 0, high = data.length / (n + 2) - 1, found = null;
  while (low <= high) { const mid = (low + high) >> 1, at = mid * (n + 2); if (data.compare(key, 0, n, at, at + n) <= 0) { found = data.toString('latin1', at + n, at + n + 2); low = mid + 1; } else high = mid - 1; }
  return /^[A-Z]{2}$/.test(found || '') ? found : null;
}
