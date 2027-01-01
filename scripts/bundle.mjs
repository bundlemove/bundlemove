// npm run bundle: puts the app into one file, _bundle/bundlemove.mcpb, which Claude desktop opens and installs.
// It also writes the version and checksum into server.json, the entry for the MCP Registry. Nothing is sent.
// Without compression and with the same line ends, so the same version gives the same checksum on every computer.
import fs from 'node:fs';
import path from 'node:path';
import zlib from 'node:zlib';
import { createHash } from 'node:crypto';
import { fileURLToPath } from 'node:url';
import { TOOLS } from '../src/mcp.mjs';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..'), read = (f) => fs.readFileSync(path.join(ROOT, f));
const pkg = JSON.parse(read('package.json')), repo = 'https://github.com/bundlemove/bundlemove';

export const manifest = () => ({
  $schema: 'https://raw.githubusercontent.com/modelcontextprotocol/mcpb/main/schemas/mcpb-manifest-v0.3.schema.json',
  manifest_version: '0.3', name: 'bundlemove', display_name: 'Bundlemove', version: pkg.version,
  description: 'Plan a small move, ask movers near you for a price and compare their answers. Your name and street stay on your computer.',
  long_description: `Describe a small move in your own words. Bundlemove notes what goes where, asks what is missing and works out the volume, in every country where a van can drive. It calculates no prices: every price comes from a mover.\n\nYour agent can also ask movers for you: Bundlemove finds companies near both towns and writes the request, and the agent sends it from the mailbox you connected, after your yes. It then finds the answers there and notes the prices.\n\nYou choose the mover yourself, in the Bundlemove dashboard on your own computer. To open it you need [Node.js](https://nodejs.org) 22.13 or newer and Git: \`npx ${repo.replace('https://github.com/', 'github:')} start\`\n\nIn the dashboard you can find moving companies near you and send them your request from your own mailbox. Matching your load with other people's needs a service, and there is no public one yet: [run a service](${repo}/blob/main/docs/hub.md).`,
  author: { name: 'Bundlemove contributors', email: pkg.bugs.email, url: pkg.homepage },
  repository: { type: 'git', url: `${repo}.git` }, homepage: pkg.homepage, documentation: `${repo}#readme`, support: `${repo}/issues`,
  icon: 'icon.png',
  server: { type: 'node', entry_point: 'bin/bundlemove.mjs', mcp_config: { command: 'node', args: ['${__dirname}/bin/bundlemove.mjs', 'mcp'] } },
  tools: TOOLS.filter((t) => !t.owner).map((t) => ({ name: t.name, description: t.description.split(/(?<=\.) /)[0] })),
  keywords: ['moving', 'furniture transport', 'part load', 'backloading', 'groupage', 'Beiladung', 'privacy'], license: pkg.license,
  compatibility: { platforms: ['darwin', 'win32', 'linux'], runtimes: { node: '>=22.13.0' } },
});
/** Git on Windows may check text out with other line ends. */
export const plain = (name, data) => (/\.(png|gz)$/.test(name) ? data : Buffer.from(data.toString('utf8').replaceAll('\r\n', '\n')));
export function files() {
  const all = ['bin', 'reference', 'src', 'web'].flatMap((d) => fs.readdirSync(path.join(ROOT, d), { recursive: true, withFileTypes: true }).filter((e) => e.isFile()).map((e) => path.relative(ROOT, path.join(e.parentPath, e.name)).replaceAll('\\', '/')));
  return [['manifest.json', Buffer.from(JSON.stringify(manifest(), null, 2))], ['icon.png', read('site/icon.png')], ...['LICENSE', 'NOTICE', 'TERMS.md', 'package.json', ...all].sort().map((f) => [f, plain(f, read(f))])];
}
/** A plain ZIP file, without compression and with a fixed date. */
export function zip(entries) {
  const parts = [], list = []; let at = 0;
  for (const [name, data] of entries) {
    const n = Buffer.from(name), h = Buffer.alloc(30), c = Buffer.alloc(46), crc = zlib.crc32(data);
    h.writeUInt32LE(0x04034b50, 0); h.writeUInt16LE(20, 4); h.writeUInt16LE(0x800, 6); h.writeUInt16LE(0x21, 12); h.writeUInt32LE(crc, 14); h.writeUInt32LE(data.length, 18); h.writeUInt32LE(data.length, 22); h.writeUInt16LE(n.length, 26);
    c.writeUInt32LE(0x02014b50, 0); c.writeUInt16LE(0x314, 4); h.copy(c, 6, 4, 30); c.writeUInt32LE(((name.startsWith('bin/') ? 0o100755 : 0o100644) << 16) >>> 0, 38); c.writeUInt32LE(at, 42);
    parts.push(h, n, data); list.push(c, n); at += 30 + n.length + data.length;
  }
  const size = list.reduce((s, b) => s + b.length, 0), end = Buffer.alloc(22);
  end.writeUInt32LE(0x06054b50, 0); end.writeUInt16LE(entries.length, 8); end.writeUInt16LE(entries.length, 10); end.writeUInt32LE(size, 12); end.writeUInt32LE(at, 16);
  return Buffer.concat([...parts, ...list, end]);
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  const file = zip(files()), sum = createHash('sha256').update(file).digest('hex'), s = JSON.parse(read('server.json'));
  fs.mkdirSync(path.join(ROOT, '_bundle'), { recursive: true }); fs.writeFileSync(path.join(ROOT, '_bundle/bundlemove.mcpb'), file);
  s.version = pkg.version; s.packages[0].identifier = `${repo}/releases/download/v${pkg.version}/bundlemove.mcpb`; s.packages[0].fileSha256 = sum;
  fs.writeFileSync(path.join(ROOT, 'server.json'), JSON.stringify(s, null, 2) + '\n');
  console.log(`_bundle/bundlemove.mcpb, ${(file.length / 1e6).toFixed(1)} MB\n${sum}`);
}
