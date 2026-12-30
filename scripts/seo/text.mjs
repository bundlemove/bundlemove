// Turns pages into passages: a heading and the text below it.
import fs from 'node:fs';
import path from 'node:path';

const NAMED = { amp: '&', lt: '<', gt: '>', quot: '"', apos: "'", nbsp: ' ' };
const decode = (s) => s.replace(/&(?:#(\d+)|#x([0-9a-f]+)|(\w+));/gi, (all, d, h, n) => (d || h ? String.fromCodePoint(Math.min(parseInt(d || h, d ? 10 : 16), 0x10ffff)) : NAMED[n] ?? all));
export const bytes = (s) => Buffer.byteLength(s, 'utf8');

/** Our own built page as simple Markdown. Only the main part, without menus and buttons. */
export function htmlToText(html) {
  const main = /<main[\s\S]*<\/main>/.exec(html)?.[0] || '';
  // The cards under "Read next" describe other pages.
  return decode(main.replace(/<section class="in more">[\s\S]*?<\/section>/g, ' ').replace(/<(script|style|nav|svg|button|form|noscript)\b[\s\S]*?<\/\1>/g, ' ')
    .replace(/<h([1-4])[^>]*>([\s\S]*?)<\/h\1>/g, (_, n, t) => `\n${'#'.repeat(n)} ${t.replace(/<[^>]+>/g, '').replace(/\s+/g, ' ').trim()}\n`)
    .replace(/<\/t[dh]>/g, ' ; ').replace(/<\/?(p|li|tr|div|ul|ol|table|section|summary|details|dt|dd|br)\b[^>]*>/g, '\n').replace(/<[^>]+>/g, ''));
}
const clean = (s) => s.replace(/!\[[^\]]*\]\([^)]*\)/g, ' ').replace(/\[([^\]]*)\]\([^)]*\)/g, '$1').replace(/[*_`|]+/g, ' ').replace(/^\s*(?:[-+>]|\d+\.)\s+/, '').replace(/\s+/g, ' ').trim();

/** Passages of up to about `size` characters, cut at line ends. `limit` caps the bytes of a page. */
export function passages(md, { size = 900, limit = 30_000 } = {}) {
  const out = []; let heading = '', buf = '', used = 0;
  const flush = () => {
    const text = buf.trim(); buf = '';
    if (text.length < 60) return;
    const full = heading ? `${heading}\n${text}` : text;
    if (used + bytes(full) > limit) return;
    used += bytes(full); out.push({ heading, text: full });
  };
  for (const raw of md.split('\n')) {
    const h = /^\s{0,3}#{1,4}\s+(.+?)#*\s*$/.exec(raw);
    if (h) { flush(); heading = clean(h[1]).slice(0, 160); continue; }
    const line = clean(raw);
    if (!line || /^[-=: ;]+$/.test(line)) continue;
    // A page without line ends would otherwise be one endless passage.
    for (const part of line.match(new RegExp(`[\\s\\S]{1,${size}}(?=\\s|$)|[\\s\\S]{1,${size}}`, 'g'))) {
      if (buf.length + part.length > size) flush();
      buf += `${part.trim()}\n`;
    }
  }
  flush();
  return out;
}

const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? walk(path.join(dir, e.name)) : e.name === 'index.html' ? [path.join(dir, e.name)] : []));
/** Our pages with questions and answers, and those the questions file names, such as the calculators. Imprint, privacy and the rest are never read. */
export function ownPages(site, asked = []) {
  if (!fs.existsSync(site)) return [];
  return walk(site).flatMap((f) => {
    const html = fs.readFileSync(f, 'utf8'), faq = [];
    for (const [, json] of html.matchAll(/<script type="application\/ld\+json">([\s\S]*?)<\/script>/g)) {
      let data; try { data = JSON.parse(json); } catch { continue; }
      for (const node of data['@graph'] || [data]) if (node['@type'] === 'FAQPage') for (const q of node.mainEntity || []) faq.push([q.name, q.acceptedAnswer?.text || '']);
    }
    const dir = path.relative(site, path.dirname(f)).split(path.sep).join('/'), page = dir ? `/${dir}/` : '/';
    if (!faq.length && !asked.includes(page)) return [];
    return [{ page, lang: /<html[^>]*\blang="([a-z]{2})/.exec(html)?.[1] || 'de', faq, passages: passages(htmlToText(html)) }];
  });
}
/** Text from strangers, made harmless for the report: one short line without any markup. */
export const plain = (s, n = 110) => { const t = String(s ?? '').replace(/https?:\/\/\S+/g, '').replace(/[\x00-\x1f\x7f\u200b-\u200f\u2028-\u202e\u2066-\u2069]+/g, ' ').replace(/[[\](){}<>`|*_#!\\~]/g, ' ').replace(/\s+/g, ' ').trim(); return t.length > n ? `${t.slice(0, n - 1).trim()}…` : t; };
