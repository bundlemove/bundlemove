import { ROOT, tmp } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';
import { files, manifest, plain, zip } from '../scripts/bundle.mjs';
import { TOOLS } from '../src/mcp.mjs';

const json = (f) => JSON.parse(fs.readFileSync(path.join(ROOT, f), 'utf8'));
test('the entry for the MCP Registry fits its rules and the version', () => {
  const s = json('server.json'), { version } = json('package.json'), p = s.packages[0];
  assert.ok(s.description.length <= 100); assert.equal(s.version, version); assert.equal(s.name, 'io.github.bundlemove/bundlemove');
  assert.equal(p.identifier, `https://github.com/bundlemove/bundlemove/releases/download/v${version}/bundlemove.mcpb`); assert.match(p.fileSha256, /^[0-9a-f]{64}$/);
  assert.ok(fs.readFileSync(path.join(ROOT, 'CITATION.cff'), 'utf8').includes(`\nversion: ${version}\n`)); assert.ok(fs.readFileSync(path.join(ROOT, 'CHANGELOG.md'), 'utf8').includes(`\n## ${version}`));
});
test('the file for Claude desktop is a sound ZIP and holds only the app', () => {
  const list = files(), z = zip(list), names = list.map(([n]) => n); assert.ok(z.equals(zip(files())), 'the same every time');
  assert.equal(names[0], 'manifest.json'); assert.equal(new Set(names).size, names.length); assert.ok(names.includes(manifest().server.entry_point));
  for (const n of names) assert.match(n, /^(manifest\.json|icon\.png|LICENSE|NOTICE|TERMS\.md|package\.json|(bin|reference|src|web)\/[\w./-]+)$/);
  assert.equal(z.readUInt32LE(0), 0x04034b50); assert.equal(z.readUInt16LE(z.length - 12), list.length); assert.equal(z.readUInt32LE(z.readUInt32LE(z.length - 6)), 0x02014b50);
  assert.equal(String(plain('LICENSE', Buffer.from('a\r\nb\n'))), 'a\nb\n'); assert.equal(plain('x.gz', Buffer.from('\r\n')).length, 2);
  for (const [n, d] of list) if (!/\.(png|gz)$/.test(n)) assert.ok(!d.includes('\r\n'), n);
  for (const t of manifest().tools) assert.ok(t.description.length > 10);
  // Directories show only the first sentence, so it has to say what a tool saves.
  for (const t of TOOLS.filter((x) => !x.readOnly)) assert.match(t.description.split(/(?<=\.) /)[0], /\b(save|update|add)\b/i, t.name);
});
test('the unpacked file answers an agent, in a folder with a space and without the project around it', () => {
  const dir = path.join(tmp(), 'Claude Extensions'); for (const [n, d] of files()) { const f = path.join(dir, n); fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, d); }
  const say = (id, method, params) => JSON.stringify({ jsonrpc: '2.0', id, method, params }), { command, args } = manifest().server.mcp_config; assert.equal(command, 'node');
  const input = [say(1, 'initialize', { protocolVersion: '2025-06-18' }), say(2, 'tools/list'), say(3, 'tools/call', { name: 'start_move', arguments: { said: 'A sofa and six boxes from Leeds to London on 20 May 2027' } })].join('\n') + '\n';
  const r = spawnSync(process.execPath, args.map((a) => a.replace('${__dirname}', dir)), { input, encoding: 'utf8', cwd: tmp(), env: { ...process.env, BUNDLEMOVE_HOME: tmp() }, timeout: 30_000 });
  const out = r.stdout.trim().split('\n').map((l) => JSON.parse(l)); // nothing but answers may be on this channel
  assert.deepEqual(out.map((o) => o.id), [1, 2, 3]); assert.equal(out[1].result.tools.length, manifest().tools.length); assert.match(out[2].result.content[0].text, /Only movers name prices/);
});
