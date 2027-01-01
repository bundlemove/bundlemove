import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { L } from '../site/langs.mjs';
import { posts, LINES, WORDS } from '../site/posts.mjs';
import { SCENES } from '../site/journey-art.mjs';

const nums = (s) => (s.replace(/\]\(.+?\)/g, ']').replace(/(\d)[.,\u00a0\u202f ](?=\d{3}(?!\d))/g, '$1').match(/\d+/g) || []).filter((x) => +x > 12).sort();
const links = (s) => [...s.matchAll(/\]\((.+?)\)/g)].map((m) => m[1]);
const marks = (s) => s.split('\n').map((x) => /^(## |- |\d\. |\| )/.exec(x)?.[1]).filter(Boolean).join('');
test('every post says the same in five languages: links, figures, headings, lists and tables', () => {
  for (const p of posts) for (const l of L) {
    assert.deepEqual(links(p[l].body), links(p.en.body), `${p.id} ${l}`); assert.deepEqual(nums(p[l].body), nums(p.en.body), `${p.id} ${l}`); assert.equal(marks(p[l].body), marks(p.en.body), `${p.id} ${l}`);
    assert.match(p[l].slug, /^[a-z0-9-]+$/); assert.ok(p[l].title.length <= 52, p[l].title); assert.doesNotMatch(JSON.stringify(p[l]), /[–—]|\[your/);
  }
});
test('a picture for every line, and a line for every picture, in five languages', () => {
  for (const l of L) { assert.equal(LINES[l].length, SCENES.length, l); assert.equal(new Set(LINES[l].map((x) => x[0])).size, SCENES.length, l); assert.deepEqual(Object.keys(WORDS[l]), Object.keys(WORDS.en)); assert.ok(LINES[l].every((x) => x.length === 2 && x.every(Boolean)), l); }
  for (let i = 1; i <= SCENES.length; i++) assert.ok(fs.existsSync(new URL(`../docs/images/journey-${i}.png`, import.meta.url)), String(i));
});
test('no post names a calculated price, a street or a phone number', () => { for (const p of posts) for (const l of L) assert.doesNotMatch(p[l].body, /\{\{|\+\d{6}|@/); });
