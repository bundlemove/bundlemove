// node scripts/build-ip.mjs <folder>: which country an IP address was given to, for site/country.php.
// Run it a few times a year. The folder holds the public lists of the five address registries, saved as
// <name>.txt, from their delegated-<name>-extended-latest files: ripencc, arin, apnic, lacnic, afrinic.
// Result: sorted entries of start address (4 bytes, for IPv6 the first 8) and country (2 letters, or 2 zero bytes for none).
import fs from 'node:fs';
import path from 'node:path';

const src = process.argv[2], OUT = path.resolve(import.meta.dirname, '../site/ip');
const v4 = (ip) => ip.split('.').reduce((n, x) => n * 256n + BigInt(x), 0n);
const v6 = (ip) => { const [a, b = ''] = ip.split('::'), l = a ? a.split(':') : [], r = b ? b.split(':') : []; return [...l, ...Array(Math.max(0, 8 - l.length - r.length)).fill('0'), ...r].slice(0, 4).reduce((n, x) => n * 65536n + BigInt(parseInt(x, 16)), 0n); };
const lists = { ipv4: [], ipv6: [] };
for (const f of ['ripencc', 'arin', 'apnic', 'lacnic', 'afrinic']) for (const line of fs.readFileSync(path.join(src, `${f}.txt`), 'utf8').split('\n')) {
  const [, cc, type, start, size, , state] = line.split('|');
  if (!lists[type] || !/^[A-Z]{2}$/.test(cc) || !/^(allocated|assigned)/.test(state)) continue;
  const from = type === 'ipv4' ? v4(start) : v6(start);
  lists[type].push([from, from + (type === 'ipv4' ? BigInt(size) : 1n << BigInt(Math.max(0, 64 - size))), cc]);
}
for (const [type, bytes] of [['ipv4', 4], ['ipv6', 8]]) {
  const out = []; let end = 0n, last = '\0\0';
  const put = (at, cc) => { if (cc !== last) { const b = Buffer.alloc(bytes + 2); bytes === 4 ? b.writeUInt32BE(Number(at)) : b.writeBigUInt64BE(at); b.write(cc, bytes, 'latin1'); out.push(b); last = cc; } };
  for (const [from, to, cc] of lists[type].sort((a, b) => (a[0] < b[0] ? -1 : a[0] > b[0] ? 1 : 0))) { if (from < end) continue; if (from > end) put(end, '\0\0'); put(from, cc); end = to; }
  if (end < 1n << BigInt(bytes * 8)) put(end, '\0\0');
  fs.writeFileSync(path.join(OUT, `${type}.bin`), Buffer.concat(out));
  console.log(type, out.length, 'entries');
}
