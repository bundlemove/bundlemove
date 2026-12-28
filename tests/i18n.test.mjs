import { ROOT } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { TEXT } from '../web/i18n.js';

test('every text exists in English and German with the same blanks', () => {
  const blanks = (s) => (s.match(/\{\w+\}/g) || []).sort().join();
  for (const [k, v] of Object.entries(TEXT)) { assert.equal(v.length, 2, k); assert.ok(v[0] && v[1], k); assert.equal(blanks(v[0]), blanks(v[1]), k); }
});
test('every text the dashboard asks for exists', () => {
  const app = fs.readFileSync(path.join(ROOT, 'web/app.js'), 'utf8');
  for (const [, k] of app.matchAll(/\bt\('(\w+)'/g)) assert.ok(TEXT[k], k);
  const kinds = [...fs.readFileSync(path.join(ROOT, 'src/server.mjs'), 'utf8').matchAll(/kind: '(\w+)'/g)].map((m) => m[1]);
  assert.ok(kinds.length > 6); for (const k of kinds) assert.ok(TEXT[`n_${k}`], `n_${k}`);
});
test('every logged event has a text', () => {
  const kinds = new Set();
  for (const f of ['moves', 'operate', 'hub']) for (const [, k] of fs.readFileSync(path.join(ROOT, `src/${f}.mjs`), 'utf8').matchAll(/log\([^,]+, '(\w+)'/g)) kinds.add(k);
  assert.ok(kinds.size > 8); for (const k of kinds) assert.ok(TEXT[`ev_${k}`], k);
});
