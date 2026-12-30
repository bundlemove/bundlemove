// node scripts/check-lang.mjs [es fr ar]: compares a translation with the English and German source. Prints what is missing or wrong.
import fs from 'node:fs';
import { T } from '../site/text.mjs';
import { guides } from '../site/guides.mjs';
import { faq } from '../docs/content.mjs';
import { catalog, regions } from '../src/core.mjs';
// Read without its imports, so one language can be checked while another is still missing.
const { TEXT } = await import(`data:text/javascript;charset=utf-8,${encodeURIComponent(fs.readFileSync(new URL('../web/i18n.js', import.meta.url), 'utf8').replace(/^import .*$/gm, '').replace('{ ar, es, fr }', '{}'))}`);
const blanks = (s) => (String(s).match(/\{\{?\w+\}?\}/g) || []).sort().join();
const links = (s) => (s.match(/\]\((.+?)\)/g) || []).sort().join();
const marks = (s) => s.split('\n').map((x) => (/^(## |\| |- |\d+\. |> |\[ \] )/.exec(x) || [''])[0].replace(/\d+/, '1')).filter(Boolean).join('');
/** Everything wrong with one language, as a list of sentences. */
export async function check(l) {
  const bad = [], app = await import(`../web/lang/${l}.js`), web = await import(`../site/lang/${l}.mjs`);
  const same = (where, a, b) => { // same shape, same blanks, no dashes
    if (Array.isArray(a)) { if (!Array.isArray(b) || b.length !== a.length) return bad.push(`${where}: list of ${a.length} expected`); return a.forEach((x, i) => same(`${where}[${i}]`, x, b[i])); }
    if (typeof b !== 'string' || !b.trim()) return bad.push(`${where}: missing`);
    if (blanks(a) !== blanks(b)) bad.push(`${where}: blanks ${blanks(a)} but got ${blanks(b)}`);
    if (links(a) !== links(b)) bad.push(`${where}: links differ`);
  };
  const keys = (where, a, b) => { for (const k of a) if (!(k in b)) bad.push(`${where}.${k}: missing`); for (const k of Object.keys(b)) if (!a.includes(k)) bad.push(`${where}.${k}: not in the source`); };
  keys('TEXT', Object.keys(TEXT), app.TEXT); for (const k in TEXT) if (app.TEXT[k]) same(`TEXT.${k}`, TEXT[k][0], app.TEXT[k]);
  keys('ITEMS', catalog.items.map((i) => i.id), app.ITEMS); keys('ROOMS', Object.keys(catalog.rooms), app.ROOMS);
  keys('CITIES', [...new Set(Object.values(regions).map((r) => r.name))], web.CITIES);
  keys('text', Object.keys(T), web.text); for (const k in T) if (web.text[k]) same(`text.${k}`, T[k][1], web.text[k]);
  if (web.faq?.length !== faq.en.length) bad.push(`faq: ${faq.en.length} questions expected`);
  if (blanks(web.faq?.[3]?.[1]) !== '{far_high},{far_low},{town_high},{town_low}') bad.push('faq[3]: needs the blanks {town_low} {town_high} {far_low} {far_high}');
  keys('guides', guides.map((g) => g.id), web.guides);
  for (const g of guides) { const a = g.en, b = web.guides[g.id]; if (!b) continue;
    for (const k of ['title', 'short', 'desc', 'answer', 'body']) same(`guides.${g.id}.${k}`, a[k], b[k]); same(`guides.${g.id}.faq`, a.faq, b.faq);
    if (!/^[a-z0-9-]+$/.test(b.slug || '')) bad.push(`guides.${g.id}.slug: a-z, 0-9 and - only`);
    if (b.body && marks(a.body) !== marks(b.body)) bad.push(`guides.${g.id}.body: headings, lists or tables differ from the English version`);
    if (b.title?.length > 65) bad.push(`guides.${g.id}.title: ${b.title.length} characters, at most 65`); if (b.desc?.length > 165 || b.desc?.length < 90) bad.push(`guides.${g.id}.desc: ${b.desc.length} characters, 90 to 165`); }
  for (const k of ['title', 'calc_title', 'guides_title']) if (web.text[k]?.length > 65) bad.push(`text.${k}: ${web.text[k].length} characters, at most 65`);
  for (const k of ['desc', 'calc_desc', 'guides_desc']) if (web.text[k]?.length > 165 || web.text[k]?.length < 90) bad.push(`text.${k}: ${web.text[k].length} characters, 90 to 165`);
  if (/[–—]/.test(JSON.stringify([web.text, web.guides, web.faq]))) bad.push('site texts: contains – or —');
  return bad;
}
if (process.argv[1]?.endsWith('check-lang.mjs')) for (const l of process.argv.slice(2).length ? process.argv.slice(2) : ['es', 'fr', 'ar']) { const b = await check(l); console.log(`${l}: ${b.length ? `${b.length} problems\n  ${b.join('\n  ')}` : 'complete'}`); }
