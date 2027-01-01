import { ROOT } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { faq, readme } from '../docs/content.mjs';

const md = ['README.md', 'README.de.md', 'CONTRIBUTING.md', 'AGENTS.md', ...fs.readdirSync(path.join(ROOT, 'docs')).filter((f) => f.endsWith('.md')).map((f) => `docs/${f}`)];
const slug = (h) => h.trim().toLowerCase().replace(/[^\p{L}\p{N}\s-]/gu, '').replace(/\s/g, '-');
test('every link and picture in the docs exists', () => {
  for (const f of md) {
    const s = fs.readFileSync(path.join(ROOT, f), 'utf8'), heads = [...s.matchAll(/^#+ (.+)$/gm)].map((m) => slug(m[1]));
    for (const m of s.matchAll(/\]\(([^)]+)\)|(?:src|srcset)="([^"]+)"/g)) {
      const t = m[1] || m[2]; if (/^https?:/.test(t)) continue;
      if (t.startsWith('#')) { assert.ok(heads.includes(t.slice(1)), `${f}: ${t}`); continue; }
      assert.ok(fs.existsSync(path.join(ROOT, path.dirname(f), t.split('#')[0])), `${f}: ${t}`);
    }
  }
});
test('the READMEs carry the current questions and answers', () => {
  assert.equal(faq.en.length, faq.de.length);
  for (const [l, f] of [['en', 'README.md'], ['de', 'README.de.md']]) { const s = fs.readFileSync(path.join(ROOT, f), 'utf8'); assert.doesNotMatch(s, /[€£]\s?\d+ (?:to|bis)|\d+ (?:to|bis) \d+ €/, `${f} shows no calculated price`); for (const [q, a] of readme[l]) assert.ok(s.includes(`### ${q}`) && s.includes(a), `${f}: ${q}. Run: npm run site`); }
});
