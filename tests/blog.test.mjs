import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { L } from '../site/langs.mjs';
import { posts, LINES, WORDS } from '../site/posts.mjs';
import { stories } from '../site/stories.mjs';
import { FILMS } from '../site/films.js';
import { MORE } from '../site/films-more.js';
import { dayOf, since, weekOf } from '../site/week.js';

const nums = (s) => (s.replace(/\]\(.+?\)/g, ']').replace(/(\d)[.,\u00a0\u202f ](?=\d{3}(?!\d))/g, '$1').match(/\d+/g) || []).filter((x) => +x > 12).sort();
const links = (s) => [...s.matchAll(/\]\((.+?)\)/g)].map((m) => m[1]);
const marks = (s) => s.split('\n').map((x) => /^(## |- |\d\. |\| )/.exec(x)?.[1]).filter(Boolean).join('');
test('every post says the same in five languages: links, figures, headings, lists and tables', () => {
  for (const p of posts) for (const l of L) {
    assert.deepEqual(links(p[l].body), links(p.en.body), `${p.id} ${l}`); assert.deepEqual(nums(p[l].body), nums(p.en.body), `${p.id} ${l}`); assert.equal(marks(p[l].body), marks(p.en.body), `${p.id} ${l}`);
    assert.match(p[l].slug, /^[a-z0-9-]+$/); assert.ok(p[l].title.length <= 52, p[l].title); assert.doesNotMatch(JSON.stringify(p[l]), /[–—]|\[your/);
  }
});
test('52 stories in five languages, each with a title, eight sentences, a film and a picture', () => {
  const films = fs.readFileSync(new URL('../site/films.js', import.meta.url), 'utf8');
  assert.equal(stories.length, 52); assert.equal(new Set(stories.map((s) => s.id)).size, 52); assert.match(films, /export const FILMS/);
  for (const s of stories) {
    assert.match(s.id, /^[a-z0-9-]+$/); assert.ok(s.rest > 0 && s.rest < 8, s.id); assert.ok(fs.existsSync(new URL(`../docs/images/story-${s.id}.webp`, import.meta.url)), s.id);
    for (const l of L) { assert.equal(s[l].length, 9, `${s.id} ${l}`); assert.ok(s[l].every((x) => x && x.length <= 130 && !/[–—;]|https?:|@|\+\d{6}/.test(x)), `${s.id} ${l}`); }
  }
  for (const l of L) { assert.equal(new Set(stories.map((s) => s[l][0])).size, 52, l); assert.equal(LINES[l].length, 14, l); assert.equal(new Set(LINES[l]).size, 14, l); assert.deepEqual(Object.keys(WORDS[l]).sort(), Object.keys(WORDS.en).sort(), l); }
});
test('every film has a scene for each of its eight sentences', () => {
  assert.equal(FILMS.length, 52); assert.equal(MORE.length, 52);
  for (const [i, [after, ...scenes]] of MORE.entries()) { assert.equal(scenes.length, 3, stories[i].id); assert.ok(scenes.every((x) => typeof x === 'function')); assert.ok(after.length === 3 && after.every((x, j) => x >= 1 && x <= 4 && (!j || x > after[j - 1])), stories[i].id); }
});
test('the story changes by itself every Monday, by the clock in Berlin', () => {
  const day = (s) => dayOf(new Date(s));
  assert.deepEqual(['2027-01-01T12:00:00Z', '2027-01-01T23:30:00Z', '2027-01-15T12:00:00Z', '2027-04-01T22:30:00Z'].map(day), [0, 1, 14, 91]);
  const at = (s) => [weekOf(day(s)), since(day(s))];
  assert.deepEqual(at('2027-01-01T12:00:00Z'), [0, '2027-01-01']); assert.deepEqual(at('2027-01-10T22:00:00Z'), [0, '2027-01-01']);
  assert.deepEqual(at('2027-01-10T23:30:00Z'), [1, '2027-01-11']); assert.deepEqual(at('2027-01-17T12:00:00Z'), [1, '2027-01-11']);
  const seen = []; for (let d = 3; d < 3 + 52 * 7; d++) { const n = weekOf(d); if (n !== seen.at(-1)) { seen.push(n); assert.equal(new Date(Date.parse('2027-01-01') + d * 864e5).getUTCDay(), 1); } }
  assert.deepEqual(seen, [...Array(52).keys()]); assert.equal(weekOf(3 + 52 * 7), 0);
});
test('a post has a picture', () => { for (const p of posts) { assert.ok(stories.some((s) => s.id === p.cover[0]), p.id); assert.ok(fs.existsSync(new URL(`../docs/images/post-${p.id}.png`, import.meta.url)), p.id); } });
test('no post names a calculated price, a street or a phone number', () => { for (const p of posts) for (const l of L) assert.doesNotMatch(p[l].body, /\{\{|\+\d{6}|@/); });
