// npm run site: refreshes the FAQ in both READMEs and writes the website to _site/.
// `-- --publish` stops if the imprint in site/config.mjs is incomplete. SITE=https://… sets another address.
import fs from 'node:fs';
import path from 'node:path';
import { createHash } from 'node:crypto';
import { readme, prices, VOLUMES, pieces, PIECES, world as routes } from '../docs/content.mjs';
import { catalog, pricing } from '../src/core.mjs';
import { cleanMove, volume } from '../src/move.mjs';
import { estimate } from '../site/guide-price.mjs';
import { countries, zones, towns, label, PRICE_YEAR, PLACE_LANGS } from '../src/places.mjs';
import { bigOf } from '../site/where.js';
import { findArea, areaName, regionOf, areaOf, coarse } from '../src/geo.mjs';
import { invent, opening } from '../site/trips.js';
import { checklistPdf } from './pdf.mjs';
import { estimate as quote, tripKm, start, writer, townOf, nameOf } from '../site/estimate.js';
import { CHECKED } from '../site/guides.mjs';
/** The day the pages below last got a new text. The guides and cities count from the day their facts were checked. */
const EDITED = '2027-01-01', REWRITTEN = new Set(['home', 'how', 'about', 'lands', 'calc', 'privacy', 'guides', 'angebote', 'umzugskosten']);
/** The day a page got its present text. City pages have the id cy-<number>. */
const dated = (id) => (REWRITTEN.has(id) || id.startsWith('cy-') || id.startsWith('post-') || id === 'blog' || id === 'stories' || id === 'ro-berlin-koeln' ? EDITED : CHECKED);
import { INDEXNOW } from './indexnow.mjs';
import { L, LANG, texts, guides, faq, city, item, room, country, app as inApp, HUB } from '../site/langs.mjs';
import { ROUTES, endsOf, pair } from '../site/routes.mjs';
import { cities, euro, fee, apply, signs, bulkyShort, bulkyLong, smooth } from '../site/cities.mjs';
import { site } from '../site/config.mjs';
import { posts, LINES, WORDS } from '../site/posts.mjs';
import { stories } from '../site/stories.mjs';
import { dayOf, since, weekOf } from '../site/week.js';

const ROOT = path.resolve(import.meta.dirname, '..'), OUT = path.resolve(process.env.OUT || path.join(ROOT, '_site'));
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8').replace(/\r\n/g, '\n');
const REPO = process.env.REPO || /github\.com\/([\w-]+\/[\w.-]+?)\.git/.exec(read('package.json'))[1];
const [owner, name] = REPO.split('/'), GH = `https://github.com/${REPO}`;
const SITE = (process.env.SITE || (process.env.REPO ? `https://${owner.toLowerCase()}.github.io/${name}/` : site.url)).replace(/\/?$/, '/');
const BASE = new URL(SITE).pathname, TAG = process.env.TAG ?? (SITE === site.url ? site.tag : ''), FLOW = process.env.FLOW ?? (SITE === site.url ? site.flow : '');
/** Hidden from Mouseflow's recordings; clicks still count. */
const HIDE = 'mf-masked mf-listen';
/** What the law wants to see before the website goes online. */
const open = Object.entries(site.legal).filter(([k, v]) => !v && (k !== 'eu_representative' || HUB)).map(([k]) => k);
if (process.argv.includes('--publish') && open.length) { console.error(`The website needs a complete imprint before it goes online. Missing in "legal" in site/config.mjs: ${open.join(', ')}`); process.exit(1); }

/** Browsers call some time zones by an older name, Asia/Calcutta for Asia/Kolkata. Both lead to the country. */
const clocks = { ...zones }; for (const [z, cc] of Object.entries(zones)) clocks[new Intl.DateTimeFormat('en', { timeZone: z }).resolvedOptions().timeZone] ??= cc;

// ---- what the calculator and the map read: countries, prices, and one file of towns per country
const maps = fs.readdirSync(path.join(ROOT, 'site/maps')).filter((f) => f.endsWith('.json')).map((f) => f.slice(0, 2).toUpperCase());
const WORLD = { year: PRICE_YEAR, pricing, maps, countries: Object.fromEntries(Object.entries(countries).map(([cc, { cur, fx, level, land, eu, mi, ft }]) => [cc, { cur, fx, level, land, eu, mi, ft }])), zones: clocks };
const PLACES = {}, AREAS = {};
for (const p of towns()) {
  const list = (PLACES[p.cc] ??= []); if (list.length >= 3000) continue; // the largest 3,000 of a country are enough to choose from
  // What a request says instead of the town, in the same order (toBrief in src/move.mjs does it the same way).
  if (HUB) (AREAS[p.cc] ??= []).push(coarse(areaOf(p)));
  // Germany is priced by postal region, in the app as well.
  const at = p.cc === 'DE' ? regionOf(areaOf(p)) : p, own = p.own.split('|'), more = Object.fromEntries(PLACE_LANGS.map((l) => [l, label(p, l)]).filter(([l, n]) => l !== 'en' && n !== (own[1] || p.name)));
  const names = Object.keys(more).length ? more : 0, real = at === p ? 0 : [+p.lat.toFixed(3), +p.lon.toFixed(3)];
  list.push([own[1] || p.name, +at.lat.toFixed(3), +at.lon.toFixed(3), p.adm, ...(names || real ? [names] : []), ...(real ? [real] : [])]);
}
for (const list of Object.values(PLACES)) { const n = new Map(); for (const t of list) n.set(t[0], (n.get(t[0]) || 0) + 1); for (const t of list) if (n.get(t[0]) < 2) t[3] = ''; }

for (const [cc, list] of Map.groupBy(towns(), (p) => p.cc)) Object.assign(WORLD.countries[cc], bigOf(list.slice(0, 3000).map((p) => ({ pop: p.pop, state: p.adm, at: [p.lat, p.lon] }))));

const put = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]);
const eur = (l, c) => LANG[l].money.replace('{}', c.low === c.high ? `${c.low}` : `${c.low} ${LANG[l].upto} ${c.high}`);
const trip = (l, p) => put(p.a === p.b ? LANG[l].within : LANG[l].trip, { a: city(l, p.a), b: city(l, p.b) });
const num = (l, n) => n.toLocaleString(LANG[l].locale, { maximumFractionDigits: 2 });
/** Above every price this website calculates. */
const est = (l, cls = '') => `<p class="note est${cls}">${inline(l, texts[l].est_p)}</p>`, estMd = (l) => [`> ${texts[l].est_p}`, ''];
const priceTable = (l) => [...estMd(l), `| ${LANG[l].route} | ${VOLUMES.map((v) => `${v} ${LANG[l].m3}`).join(' | ')} |`, `| --- | ${VOLUMES.map(() => '---').join(' | ')} |`, ...prices.map((p) => `| ${trip(l, p)} | ${p.cells.map((c) => eur(l, c)).join(' | ')} |`)].join('\n');
const pieceTable = (l) => [...estMd(l), `| ${LANG[l].route} | ${PIECES.map((id) => item(l, catalog.items.find((i) => i.id === id))).join(' | ')} |`, `| --- | ${PIECES.map(() => '---').join(' | ')} |`, ...pieces.map((p) => `| ${trip(l, p)} | ${p.cells.map((c) => eur(l, c)).join(' | ')} |`)].join('\n');
const volumeTable = (l) => { const it = ['sofa3', 'bed', 'wardrobe_l', 'desk', 'bookcase', 'washer', 'fridge', 'bicycle'].map((id) => catalog.items.find((i) => i.id === id)); const ft = l === 'en', row = (n, m3) => `| ${n} | ${num(l, m3)} ${LANG[l].m3} |${ft ? ` ${num(l, Math.round(m3 * 353.147) / 10)} |` : ''}`; return [`| ${LANG[l].item} | ${LANG[l].vol} |${ft ? ' Cubic feet |' : ''}`, `| --- | --- |${ft ? ' --- |' : ''}`, ...it.map((i) => row(item(l, i), i.m3)), row(LANG[l].box, catalog.box_m3)].join('\n'); };
/** Routes around the world, each in the money and units of its country. */
const worldTable = (l) => [...estMd(l), `| ${LANG[l].route} | ${texts[l].c_km} | 3 ${LANG[l].m3} | 5 ${LANG[l].m3} |`, '| --- | --- | --- | --- |', ...routes.map((r) => { const f = writer(l, r.cc, WORLD, LANG[l]), m = writer(l, LANG[l].land, WORLD, LANG[l]); return `| ${put(LANG[l].trip, { a: areaName(r.from, l), b: areaName(r.to, l) })} | ${f.way(r.cells[0].km)} | ${r.cells.map((c) => m.range(c)).join(' | ')} |`; })].join('\n');
const day = (l, on = CHECKED) => new Date(`${on}T12:00:00Z`).toLocaleDateString(LANG[l].locale, { day: 'numeric', month: 'long', year: 'numeric' });

// ---- READMEs
const block = (s, key, body) => { const re = new RegExp(`(<!-- ${key} -->\\n)[\\s\\S]*?\\n?(<!-- /${key} -->)`); if (!re.test(s)) throw new Error(`No ${key} block`); return s.replace(re, (_, a, b) => `${a}${body}\n${b}`); };
if (!process.env.OUT) for (const [l, f] of [['en', 'README.md'], ['de', 'README.de.md']]) {
  fs.writeFileSync(path.join(ROOT, f), block(read(f), 'faq', readme[l].map(([q, a]) => `### ${q}\n\n${a}`).join('\n\n')));
}

// ---- addresses
const url = Object.fromEntries(['home', 'blog', 'guides', 'calc', 'imprint', 'privacy', 'access', 'about', 'how', 'cities', 'lands', 'terms', 'mine'].map((k) => [k, Object.fromEntries(L.map((l) => [l, LANG[l][k]]))]));
url.stories = Object.fromEntries(L.map((l) => [l, `${LANG[l].blog}${WORDS[l].slug}/`]));
for (const p of posts) url[`post-${p.id}`] = Object.fromEntries(L.map((l) => [l, `${LANG[l].blog}${p[l].slug}/`]));
for (const g of guides) url[g.id] = Object.fromEntries(L.map((l) => [l, `${LANG[l].guides}${g[l].slug}/`]));
const to = (id, l) => BASE + url[id][l];
/** The German cities with a page of their own, largest first: their town in places/de.json and their address in every language. */
const HOME_DE = PLACES.DE.map((p) => ({ ...townOf(p), cc: 'DE' }));
const TOWNS = cities.map((c) => { const i = HOME_DE.findIndex((t) => t.n === c.city || nameOf(t, 'de') === c.city || c.city === `${t.n} am Main`); if (i < 0) throw new Error(`No town ${c.city}`); return { ...c, i, town: HOME_DE[i], id: `cy-${i}` }; }).sort((a, b) => a.i - b.i);

// ---- a small Markdown: headings, lists, check boxes, tables, notes, links
const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const slug = (s) => s.toLowerCase().replace(/ä/g, 'ae').replace(/ö/g, 'oe').replace(/ü/g, 'ue').replace(/ß/g, 'ss').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
const folder = (l, ...names) => `${LANG[l].cities}${names.map((t) => slug(nameOf(t, l === 'ar' ? 'en' : l))).join('-')}/`;
for (const c of TOWNS) url[c.id] = Object.fromEntries(L.map((l) => [l, folder(l, c.town)]));
/** The routes with a page of their own, and the road between every two cities the website names together. */
const roads = JSON.parse(read('site/roads.json')), OSM = 'https://www.openstreetmap.org/copyright';
const TRIPS = ROUTES.map((names) => { const ends = names.map((n) => { const c = TOWNS.find((x) => nameOf(x.town, 'de') === n || x.city === n); if (!c) throw new Error(`No city ${n}`); return c.town; }); return { id: `ro-${slug(names.join('-'))}`, ends, road: roads[pair(...ends.map((e) => nameOf(e, 'de')))] }; });
for (const r of TRIPS) url[r.id] = Object.fromEntries(L.map((l) => [l, folder(l, ...r.ends)]));
const link = (l, u) => (/^(guide|page):/.test(u) ? to(u.split(':')[1], l) : u.startsWith('post:') ? to(`post-${u.slice(5)}`, l) : u);
const inline = (l, s) => esc(s).replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>').replace(/`(.+?)`/g, '<code dir="ltr">$1</code>').replace(/\[(.+?)\]\((.+?)\)/g, (_, t, u) => `<a href="${link(l, u)}">${t}</a>`);
const lost = (l) => `<mark>${esc(texts[l].missing)}</mark>`;
function fill(l, s) {
  const far = prices.flatMap((p) => p.cells.slice(0, 2));
  return s.replace('{{requests}}', () => (HUB ? texts[l].privacy_rq : '')).replace(/\{\{prices\}\}/g, priceTable(l)).replace(/\{\{pieces\}\}/g, pieceTable(l)).replace(/\{\{volumes\}\}/g, volumeTable(l)).replace(/\{\{world\}\}/g, () => worldTable(l)).replace(/\{\{year\}\}/g, PRICE_YEAR).replace(/\{\{checked\}\}/g, day(l)).replace(/\{\{gh\}\}/g, GH).replace(/\{\{firm\}\}/g, `${site.legal.name} ${site.legal.form}`)
    .replace(/\{\{range\}\}/g, l === 'de' ? `${Math.min(...far.map((c) => c.low))} bis ${Math.max(...far.map((c) => c.high))} Euro` : l === 'en' ? `€${Math.min(...far.map((c) => c.low))} to €${Math.max(...far.map((c) => c.high))}` : eur(l, { low: Math.min(...far.map((c) => c.low)), high: Math.max(...far.map((c) => c.high)) }));
}
const company = (l, whole) => { const g = site.legal; return [`<bdi>${esc(g.name)}${g.form ? ` ${esc(g.form)}` : whole ? ` ${lost(l)}` : ''}</bdi>`, `<bdi>${esc(g.street)}</bdi>`, `<bdi>${esc(g.city)}</bdi>`, country(l, g.country)].join('<br>'); };
const register = (l) => { const g = site.legal, t = texts[l]; return [[t.i_rep, g.represented_by], [t.i_reg, g.register], [t.i_tax, g.tax], [t.i_cap, g.capital], [t.i_eu, g.eu_representative]].filter((x) => x[1]).map(([k, v]) => `${k}: <bdi>${esc(v)}</bdi>`).join('<br>'); };
/** The headings of a text that have check boxes, with their tasks. */
const tasks = (body) => body.split('\n## ').map((s) => [s.split('\n')[0], [...s.matchAll(/^\[ \] (.+)$/gm)].map((m) => m[1].replace(/\[(.+?)\]\(.+?\)/g, '$1'))]).filter(([, t]) => t.length);
function md(l, src) {
  const out = [], lines = fill(l, src).trim().split('\n'), row = (s) => s.replace(/^\||\|$/g, '').split('|').map((c) => inline(l, c.trim()));
  let n = 0, part = 0;
  for (let i = 0; i < lines.length; i++) {
    const s = lines[i], take = (re) => { const r = []; while (i < lines.length && re.test(lines[i])) r.push(lines[i++].replace(re, '')); i--; return r; };
    if (!s.trim()) continue;
    if (s.startsWith('## ')) out.push(`<h2 id="${slug(s.slice(3)).replace(/^[\d-]*$/, '') || `part-${++part}`}">${inline(l, s.slice(3))}</h2>`);
    else if (s.startsWith('| ')) { const r = take(/^(?=\|)/), [h, , ...b] = r.map(row); out.push(`<div class="scroll" tabindex="0"><table><thead><tr>${h.map((c) => `<th scope="col">${c}</th>`).join('')}</tr></thead><tbody>${b.map((c) => `<tr>${c.map((x, j) => (j ? `<td data-h="${h[j].replace(/<[^>]+>/g, '')}">${x}</td>` : `<th scope="row">${x}</th>`)).join('')}</tr>`).join('')}</tbody></table></div>`); }
    else if (/^\[ \] /.test(s)) out.push(`<ul class="ticks ${HIDE}">${take(/^\[ \] /).map((x) => `<li><label><input type="checkbox" data-tick="${n++}"><span>${inline(l, x)}</span></label></li>`).join('')}</ul>`);
    else if (/^- /.test(s)) out.push(`<ul>${take(/^- /).map((x) => `<li>${inline(l, x)}</li>`).join('')}</ul>`);
    else if (/^\d+\. /.test(s)) out.push(`<ol>${take(/^\d+\. /).map((x) => `<li>${inline(l, x)}</li>`).join('')}</ol>`);
    else if (s.startsWith('> ')) out.push(`<p class="note">${inline(l, s.slice(2))}</p>`);
    else out.push(`<p>${inline(l, s)}</p>`);
  }
  return out.join('\n').replace('{{company}}', company(l, src.includes('{{register}}'))).replace('{{register}}', register(l)).replaceAll('{{email}}', `<a href="mailto:${site.legal.email}">${site.legal.email}</a>`).replace('{{host}}', `${esc(site.legal.host)}, ${country(l, site.legal.host_country)}`);
}

// ---- simulated trips for the map and the list, in the country the page starts with
const SAMPLES = [[[['sofa3', 1], ['desk', 1]], 10, 6], [[['washer', 1], ['wardrobe_s', 1]], 6, 7], [[['bed', 1], ['mattress', 1], ['drawers', 1]], 8, 6], [[['dining_table', 1], ['dining_chair', 4]], 0, 6], [[['sofa2', 1], ['tv_stand', 1]], 7, 6], [[['washer', 1], ['desk', 1]], 5, 8], [[['bookcase', 2], ['desk', 1]], 12, 7], [[['sofa3', 1]], 4, 7], [[['wardrobe_l', 1], ['mirror', 1]], 8, 7], [[['armchair', 2], ['coffee_table', 1]], 4, 7], [[['bicycle', 1], ['desk', 1]], 5, 7], [[['armchair', 1], ['rug', 1]], 4, 7], [[['stroller', 1], ['cot', 1]], 9, 7], [[['garden_table', 1], ['garden_chair', 4]], 2, 7]]
  .map(([items, boxes, days]) => ({ items: items.map(([id, qty]) => ({ id, qty })), boxes, days }));
const what = (l, b) => [...b.items.map((i) => { const c = item(l, catalog.items.find((x) => x.id === i.id)).replace(/ \(.*\)/, ''); return i.qty > 1 ? `${i.qty} × ${c}` : c; }), ...(b.boxes ? [put(LANG[l].boxes, { n: b.boxes })] : [])].join(l === 'ar' ? '، ' : ', ');
const mapOf = (l) => JSON.parse(read(`site/maps/${LANG[l].land.toLowerCase()}.json`));
const samples = (l) => SAMPLES.map((b) => ({ m3: volume(cleanMove(b)), days: b.days, what: what(l, b) }));
const boardRow = (l, r, stage, t) => `<tr data-load="${r.i}"><th scope="row"><bdi>${esc(r.a.n)}</bdi> <span>${t('to')}</span> <bdi>${esc(r.b.n)}</bdi></th><td class="w" data-l="${t('th_what')}">${esc(r.what)}</td><td class="m" data-l="${t('th_m3')}">${writer(l, LANG[l].land, WORLD, LANG[l]).space(r.m3)}</td><td class="d" data-l="${put(t('days_m'), { n: r.days })}"><span>${put(t('days'), { n: r.days })}</span></td><td class="s" data-l="${t('th_state')}"><b class="st ${stage}">${t(`st_${stage}`)}</b></td></tr>`;

const MARK = '<svg class="gh" viewBox="0 0 16 16" aria-hidden="true"><path d="M8 0c4.42 0 8 3.58 8 8a8.013 8.013 0 0 1-5.45 7.59c-.4.08-.55-.17-.55-.38 0-.27.01-1.13.01-2.2 0-.75-.25-1.23-.54-1.48 1.78-.2 3.65-.88 3.65-3.95 0-.88-.31-1.59-.82-2.15.08-.2.36-1.02-.08-2.12 0 0-.67-.22-2.2.82-.64-.18-1.32-.27-2-.27-.68 0-1.36.09-2 .27-1.53-1.03-2.2-.82-2.2-.82-.44 1.1-.16 1.92-.08 2.12-.51.56-.82 1.28-.82 2.15 0 3.06 1.86 3.75 3.64 3.95-.23.2-.44.55-.51 1.07-.46.21-1.61.55-2.33-.66-.15-.24-.6-.83-1.23-.82-.67.01-.27.38.01.53.34.19.73.9.82 1.13.16.45.68 1.31 2.69.94 0 .67.01 1.3.01 1.49 0 .21-.15.45-.55.38A7.995 7.995 0 0 1 0 8c0-4.42 3.58-8 8-8Z"/></svg>';

const GLOBE = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c3 3 3.6 6 3.6 9s-.6 6-3.6 9c-3-3-3.6-6-3.6-9S9 6 12 3Z"/></svg>';
const PERSON = '<svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="4.4" r="2.1"/><path d="M4.5 8.2c5 1.5 10 1.5 15 0M12 9.4v4.8M9.7 9.2v4.6L7.8 21M14.3 9.2v4.6l1.9 7.2"/></svg>';
const ICON = {
  title: 'M5 5h14v14H5zM9 9h6M12 9v6', links: 'M10 14a4 4 0 0 0 6 .4l2.5-2.5a4 4 0 0 0-5.7-5.7L11.5 7.5M14 10a4 4 0 0 0-6-.4l-2.5 2.5a4 4 0 0 0 5.7 5.7l1.3-1.3', font: 'M4 6v12h3a6 6 0 0 0 0-12zM15 18V9a3 3 0 0 1 4-3M13 11h6', letter: 'M4 13 7 4l3 9M5 10h4M14 4l3 9 3-9M4 18h16M7 15.500l-3 2.500 3 2.500M17 15.500l3 2.500-3 2.500', line: 'M6 4v16M3.500 7 6 4l2.500 3M3.500 17 6 20l2.500-3M12 6h9M12 12h9M12 18h9', bold: 'M7 5h6a3.500 3.500 0 0 1 0 7H7zM7 12h7a3.500 3.500 0 0 1 0 7H7z', center: 'M4 6h16M7 10h10M4 14h16M7 18h10',
  dark: 'M19 14.500A8 8 0 1 1 9.500 5a6.500 6.500 0 0 0 9.500 9.500Z', light: 'M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2.500v2M12 19.500v2M2.500 12h2M19.500 12h2M5.300 5.300l1.400 1.400M17.300 17.300l1.400 1.400M5.300 18.700l1.400-1.400M17.300 6.700l1.400-1.400', contrast: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M12 3v18M12 7h7.500M12 11h9M12 15h8.500', vivid: 'M12 3c4 4.500 6 7.500 6 10.500a6 6 0 0 1-12 0C6 10.500 8 7.500 12 3M7 11h10', pale: 'M12 3c4 4.500 6 7.500 6 10.500a6 6 0 0 1-12 0C6 10.500 8 7.500 12 3M7 16.500h10', mono: 'M12 3c4 4.500 6 7.500 6 10.500a6 6 0 0 1-12 0C6 10.500 8 7.500 12 3M12 3v16.500',
  guide: 'M3 12h18M6 6h12M6 18h12', mask: 'M3 4h18v5H3zM3 15h18v5H3z', cursor: 'M6 3l12 10-5.500.700L15.500 20 13 21l-3-6.500L6 18z', motion: 'M12 3a9 9 0 1 0 0 18 9 9 0 0 0 0-18M10 9v6M14 9v6', images: 'M4 5h16v14H4zM4 16l5-5 4 4 2-2 5 4M3 3l18 18', focus: 'M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5M9.500 12h5', read: 'M4 10v4h4l5 4V6L8 10zM16 9a4 4 0 0 1 0 6M18.500 6.500a8 8 0 0 1 0 11',
};
const icon = (k) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${ICON[k]}"/></svg>`;
const LOOKS = Object.keys(ICON), PROFILES = ['vision', 'dyslexia', 'calm', 'epilepsy', 'keys'], X = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
/** The question about storage with its details, and the accessibility menu. All of it stays hidden without JavaScript. */
function tools(l, id) {
  const t = (k) => texts[l][k], name = (k) => t('a_tiles')[LOOKS.indexOf(k)];
  // The dyslexia typeface has no Arabic letters, and Arabic letters must stay joined.
  const tile = (k) => (l === 'ar' && ['font', 'letter'].includes(k) ? '' : `<button type="button" data-look="${k}" aria-pressed="false"${k === 'read' ? ' hidden' : ''}>${icon(k)}<span>${name(k)}</span></button>`);
  const btn = (k, s) => `<button type="button" class="btn small" data-ck="${k}">${t(s)}</button>`, SWITCH = { 1: 'use', 2: 'look', 3: 'stats' };
  const cats = t('ck_cats').map(([n, p, d], i) => `<div class="cat"><div class="cat-top"><h3 id="ck-${i}">${n}</h3>${SWITCH[i] ? `<input type="checkbox" class="toggle" name="${SWITCH[i]}" aria-labelledby="ck-${i}">` : `<span${i ? '' : ' class="on"'}>${t(i ? 'ck_unused' : 'ck_always')}</span>`}</div><p>${p}</p>${d ? `<details><summary>${t('ck_details')}</summary><p>${d}</p></details>` : ''}</div>`).join('');
  return `<section class="ask" id="ck" aria-labelledby="ck-h" hidden><h2 id="ck-h">${t('ck_h')}</h2><p>${t('ck_p')} <a href="${to('privacy', l)}">${t('privacy')}</a></p><div class="acts">${btn('no', 'ck_no')}${btn('more', 'ck_more')}${btn('yes', 'ck_yes')}</div></section>
<dialog class="ck-box" id="ck-box" aria-labelledby="ck-set-h"><div class="ck-head"><h2 id="ck-set-h">${t('ck_set_h')}</h2><button type="button" class="round" data-ck="close" aria-label="${t('close')}">${X}</button></div><div class="ck-body" tabindex="0"><p>${t('ck_set_p')}</p>${cats}</div><div class="acts">${btn('no', 'ck_no')}${btn('save', 'ck_save')}${btn('yes', 'ck_yes')}</div></dialog>
<div class="ease" id="ease" hidden><div class="ease-line" id="ease-line"></div><div class="ease-dim" id="ease-above"></div><div class="ease-dim low" id="ease-below"></div><button type="button" class="ease-go" aria-expanded="false" aria-controls="ease-box" aria-label="${t('a_open')}" title="${t('a_open')}">${PERSON}</button>
<section class="ease-box" id="ease-box" aria-labelledby="ease-h" hidden><div class="ease-head">${PERSON}<h2 id="ease-h">${t('a_h')}</h2><button type="button" class="round" data-ease="reset" aria-label="${t('a_reset')}" title="${t('a_reset')}"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M5 5v5h5M5.500 10A7.500 7.500 0 1 1 5 14"/></svg></button><button type="button" class="round" data-ease="close" aria-label="${t('close')}">${X}</button></div>
<div class="ease-in"><details class="ease-lang"><summary>${GLOBE}${t('lang_label')}: ${LANG[l].name}</summary><ul>${L.map((x) => `<li><a href="${BASE}${url[id][x]}" lang="${x}" hreflang="${x}"${x === l ? ' aria-current="true"' : ''}>${LANG[x].name}</a></li>`).join('')}</ul></details>
<h3>${t('a_prof')}</h3><div class="chips">${PROFILES.map((k, i) => `<button type="button" data-profile="${k}" aria-pressed="false">${t('a_profs')[i]}</button>`).join('')}</div>
<h3>${t('a_text')}</h3><div class="sizer" role="group" aria-label="${t('a_size')}"><span>${t('a_size')}</span><button type="button" class="round" data-size="-10" aria-label="${t('a_smaller')}">−</button><output id="ease-size">100 %</output><button type="button" class="round" data-size="10" aria-label="${t('a_bigger')}">+</button></div><div class="tiles">${LOOKS.slice(0, 7).map(tile).join('')}</div>
<h3>${t('a_color')}</h3><div class="tiles">${LOOKS.slice(7, 13).map(tile).join('')}</div>
<h3>${t('a_help')}</h3><div class="tiles">${LOOKS.slice(13).map(tile).join('')}</div>
<p><a href="${to('access', l)}">${t('access')}</a></p></div></section></div>`;
}

// ---- the frame around every page
const json = (o) => JSON.stringify(o).replace(/</g, '\\u003c');
const ORG = { '@type': 'Organization', '@id': `${SITE}#org`, name: 'Bundlemove', alternateName: 'Bundle Move', description: texts.en.desc, disambiguatingDescription: 'Free app for small furniture moves and shared moving vans, for every country. Not a moving company.', areaServed: 'Worldwide', legalName: `${site.legal.name} ${site.legal.form}`, url: SITE, logo: `${SITE}logo.svg`, email: site.legal.email, address: { '@type': 'PostalAddress', streetAddress: site.legal.street, postalCode: site.legal.city.split(' ')[0], addressLocality: site.legal.city.split(' ').slice(1).join(' '), addressCountry: site.legal.country }, contactPoint: { '@type': 'ContactPoint', contactType: 'customer support', email: site.legal.email, availableLanguage: L }, sameAs: [GH, `https://github.com/${owner}`] };
// Google's addresses for statistics only, none for advertising, and Mouseflow's. stats.js uses them after a yes.
const GA = TAG ? ' https://*.google-analytics.com https://*.googletagmanager.com' : '', MF = FLOW ? ' https://*.mouseflow.com' : '';
const csp = `default-src 'self'; img-src 'self' data:${GA}${MF}; style-src 'self'; font-src 'self'${MF}; script-src 'self'${TAG ? ' https://www.googletagmanager.com' : ''}${MF}; connect-src 'self'${HUB ? ` ${new URL(HUB).origin}` : ''}${GA}${TAG ? ' https://*.analytics.google.com' : ''}${MF}; base-uri 'none'; form-action 'none'`;
const strict = `default-src 'self'; img-src 'self' data:; style-src 'self'; script-src 'self'; connect-src 'self'${HUB ? ` ${new URL(HUB).origin}` : ''}; base-uri 'none'; form-action 'none'`; // where a request is shown: nothing of Google or Mouseflow
const size = (f) => { const b = fs.readFileSync(path.join(ROOT, 'docs/images', f)); return `width="${b.readUInt32BE(16)}" height="${b.readUInt32BE(20)}"`; };
const pic = (lang, n, alt) => { const l = fs.existsSync(path.join(ROOT, 'docs/images', `${n}-${lang}-light.png`)) ? lang : 'en'; return `<picture><source media="(prefers-color-scheme:dark)" srcset="${BASE}images/${n}-${l}-dark.png"><img src="${BASE}images/${n}-${l}-light.png" alt="${esc(alt)}" ${size(`${n}-${l}-light.png`)} loading="lazy" decoding="async"></picture>`; };
const social = (l) => (fs.existsSync(path.join(ROOT, 'docs/images', `social-${l}.png`)) ? `social-${l}.png` : 'social-en.png');
const pages = [];
/** The fonts of the first screen, asked for at once. One that still comes late is not used on that page (font-display: optional), so no text moves. */
const FONTS = (l) => (l === 'ar' ? ['ibm-plex-sans-arabic-arabic-700', 'ibm-plex-sans-arabic-arabic-400', 'ibm-plex-sans-arabic-arabic-600'] : ['barlow-semi-condensed-latin-700', 'barlow-latin-400', 'barlow-latin-600']);
function page(l, id, { title, desc, body, ld = [], crumbs = [], type = 'website', noindex = false, quiet = false, file, image = `images/${social(l)}` }) {
  const t = (k) => texts[l][k], self = file ? null : SITE + url[id][l];
  const trail = [[t('home'), SITE + url.home[l]], ...crumbs];
  const graph = [ORG, { '@type': 'WebSite', '@id': `${SITE}#site`, url: SITE, name: 'Bundlemove', alternateName: ['Bundle Move', 'bundlemove.com'], description: texts[l].desc, inLanguage: L, publisher: { '@id': `${SITE}#org` } }, ...(crumbs.length ? [{ '@type': 'BreadcrumbList', itemListElement: trail.map(([n, u], i) => ({ '@type': 'ListItem', position: i + 1, name: n, item: u })) }] : []), ...ld];
  const html = `<!doctype html>
<html lang="${l}" dir="${LANG[l].dir || 'ltr'}" data-base="${BASE}" data-langs="${L.join(' ')}" data-hub="${esc(HUB)}"${TAG && !quiet ? ` data-tag="${esc(TAG)}"` : ''}${FLOW && !quiet ? ` data-flow="${esc(FLOW)}"` : ''} data-country="${LANG[l].land}">
<head>
<meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">${quiet ? '<meta name="referrer" content="no-referrer">' : ''}<meta http-equiv="content-security-policy" content="${quiet ? strict : csp}">
<title>${esc(title)}</title><meta name="description" content="${esc(desc)}">
${noindex ? '<meta name="robots" content="noindex">' : `<meta name="robots" content="index,follow,max-image-preview:large,max-snippet:-1"><link rel="canonical" href="${self}">${L.map((x) => `<link rel="alternate" hreflang="${x}" href="${SITE}${url[id][x]}">`).join('')}<link rel="alternate" hreflang="x-default" href="${SITE}${url[id].en}">`}
<link rel="icon" href="${BASE}favicon.ico" sizes="48x48 96x96"><link rel="icon" href="${BASE}icon.png" type="image/png" sizes="192x192"><link rel="apple-touch-icon" href="${BASE}icon.png"><link rel="alternate" type="application/rss+xml" title="Bundlemove ${t('nav_guides')}" href="${BASE}${LANG[l].home}feed.xml">
${FONTS(l).map((n) => `<link rel="preload" href="${BASE}fonts/${n}-normal.woff2" as="font" type="font/woff2" crossorigin>`).join('')}<link rel="stylesheet" href="${BASE}site.css?v=${VERSION}"><script src="${BASE}early.js?v=${VERSION}"></script><script type="module" src="${BASE}page.js?v=${VERSION}"></script>
<meta property="og:type" content="${type}"><meta property="og:site_name" content="Bundlemove"><meta property="og:title" content="${esc(title)}"><meta property="og:description" content="${esc(desc)}">${self ? `<meta property="og:url" content="${self}">` : ''}<meta property="og:locale" content="${LANG[l].og}"><meta property="og:image" content="${SITE}${image}"><meta name="twitter:card" content="summary_large_image"><meta name="theme-color" content="#401966">
<script type="application/ld+json">${json({ '@context': 'https://schema.org', '@graph': graph })}</script>
</head>
<body class="p-${id}">
<a class="skip" href="#main">${t('skip')}</a>
${L.filter((x) => x !== l).map((x) => `<div class="offer" data-offer="${x}" lang="${x}" dir="${LANG[x].dir || 'ltr'}" hidden><p>${texts[x].lang_offer} <a href="${BASE}${url[id][x]}" hreflang="${x}">${texts[x].lang_go}</a></p><button type="button">${texts[x].close}</button></div>`).join('')}
<header class="top"><div class="in"><a class="brand" href="${to('home', l)}"><img src="${BASE}logo.svg" alt="" width="44" height="33">Bundlemove</a><nav><a href="${to('how', l)}">${t('nav_how')}</a><a href="${to(l === 'de' ? 'cities' : 'lands', l)}">${t(l === 'de' ? 'nav_cities' : 'nav_lands')}</a><a href="${to('guides', l)}">${t('nav_guides')}</a><a href="${to('blog', l)}">${WORDS[l].nav}</a><a href="${to('calc', l)}">${t('nav_price')}</a></nav><a class="git" href="${GH}" aria-label="${t('cta2')}" title="${t('cta2')}">${MARK}</a><details class="lang"><summary aria-label="${t('lang_label')}: ${LANG[l].name}">${GLOBE}<span>${LANG[l].name}</span></summary><ul>${L.map((x) => `<li><a href="${BASE}${url[id][x]}" lang="${x}" hreflang="${x}"${x === l ? ' aria-current="true"' : ''}>${LANG[x].name}</a></li>`).join('')}</ul></details></div></header>
<main id="main">${body}</main>
<footer><div class="in foot"><div><a class="brand" href="${to('home', l)}"><img src="${BASE}logo.svg" alt="" width="44" height="33">Bundlemove</a><p>${t('f_about')}</p>${rush(t)}</div>
<nav aria-label="${t('f_prod')}"><h2>${t('f_prod')}</h2><ul><li><a href="${to('how', l)}">${t('nav_how')}</a></li><li><a href="${to('lands', l)}">${t('la_home')}</a></li><li><a href="${to('cities', l)}">${t('cy_home')}</a></li><li><a href="${to('calc', l)}">${t('nav_price')}</a></li><li><a href="${to('home', l)}#try">${t('try_h')}</a></li><li><a href="${to('home', l)}#movers">${t('pro_h')}</a></li><li><a href="${GH}">${t('source')}</a></li></ul></nav>
<nav aria-label="${t('f_guides')}"><h2>${t('f_guides')}</h2><ul>${guides.map((g) => `<li><a href="${to(g.id, l)}">${esc(g[l].short)}</a></li>`).join('')}</ul></nav>
<nav aria-label="${t('f_legal')}"><h2>${t('f_legal')}</h2><ul><li><a href="${to('about', l)}">${t('about')}</a></li><li><a href="${to('blog', l)}">${WORDS[l].h1}</a></li><li><a href="${to('imprint', l)}">${t('imprint')}</a></li><li><a href="${to('privacy', l)}">${t('privacy')}</a></li><li><a href="${to('access', l)}">${t('access')}</a></li>${HUB ? `<li><a href="${to('terms', l)}">${t('terms')}</a></li><li><a href="${to('mine', l)}">${t('rq_mine')}</a></li>` : ''}<li><button type="button" id="ck-open" hidden>${t('ck_open')}</button></li><li><a href="mailto:${site.legal.email}">${site.legal.email}</a></li></ul><p class="tiny">${t('map_src')} <a href="https://db-ip.com" rel="noopener">IP Geolocation by DB-IP</a></p></nav></div></footer>
${tools(l, id)}
</body></html>`;
  const f = file || `${url[id][l]}index.html`;
  fs.mkdirSync(path.dirname(path.join(OUT, f)), { recursive: true }); fs.writeFileSync(path.join(OUT, f), html);
  if (!file && !noindex) pages.push(id);
}
/** The listing on mcprush, as text of our own: its picture would tell mcprush about every visitor and shows an old version for days. */
function rush(t) { return `<p class="rush"><a href="https://mcprush.com/to/bundlemove-mcp?ref=badge" rel="noopener"><b>MCP</b> <span>${t('mcp_badge')}</span></a></p>`; }
const faqLd = (l, q) => ({ '@type': 'FAQPage', inLanguage: l, mainEntity: q.map(([n, a]) => ({ '@type': 'Question', name: n, acceptedAnswer: { '@type': 'Answer', text: a } })) });
const faqHtml = (q) => `<div class="faq">${q.map(([n, a], i) => `<details${i ? '' : ' open'}><summary><h3>${esc(n)}</h3></summary><p>${esc(a)}</p></details>`).join('')}</div>`;
const cards = (l, list) => `<ul class="cards">${list.map((g) => `<li><a href="${to(g.id, l)}"><h3>${esc(g[l].short)}</h3><p>${esc(g[l].desc)}</p></a></li>`).join('')}</ul>`;
const WIDE = guides.filter((g) => g.world), HERE = guides.filter((g) => !g.world);
/** On the first page: guides for everyone, in German also those about Germany. */
const home = (l) => (l === 'de' ? [...HERE, ...WIDE] : [...WIDE, ...HERE.slice(0, 2)]);
/** What the cities charge for a parking zone, for the first page: the same words as on their own pages. */
const parkRows = (l) => ({ head: texts[l].cy_facts.slice(0, 3), park: Object.fromEntries(TOWNS.map((c) => [c.town.n, [fee(l, c.park), apply(l, c.park), signs(l, c.park)]])), pages: Object.fromEntries(TOWNS.map((c) => [c.town.n, to(c.id, l)])) });
/** Every country with figures: the route the calculator would start with, and a rough price for 3 m³. The formula is the app's. */
const LANDS = Object.keys(PLACES).map((cc) => { const ends = start(PLACES[cc].map(townOf), cc, WORLD); return { cc, ends, price: quote(3, ...ends, WORLD) }; });
const PRICED = LANDS.filter((x) => x.price);
const landRow = (l, x) => { const f = writer(l, x.cc, WORLD, LANG[l]), m = writer(l, LANG[l].land, WORLD, LANG[l]), [a, b] = x.ends.map((e) => nameOf(e, l)); return { name: country(l, x.cc), trip: smooth(l, a === b ? put(LANG[l].within, { a }) : put(LANG[l].trip, { a, b })), km: f.way(x.price.km), price: m.range(x.price) }; };
/** The same few countries for every language: the routes of the table in the calculator, and Germany. */
const landLinks = (l) => `<ul class="places wide">${[...routes.map((r) => r.cc), 'DE'].map((cc) => { const x = PRICED.find((y) => y.cc === cc), r = landRow(l, x); return `<li><a href="${to('lands', l)}#${cc.toLowerCase()}">${esc(r.name)}</a> <span>${esc(r.trip)}${l === 'ar' ? '،' : ','} ${r.price}</span></li>`; }).join('')}</ul>`;
const landHome = (l) => `<h2>${texts[l].la_home}</h2><p>${texts[l].la_p}</p>${est(l)}${landLinks(l)}<p><a href="${to('lands', l)}">${put(texts[l].la_all, { n: PRICED.length })}</a></p>`;
function landIndex(l) {
  const t = (k) => texts[l][k], n = PRICED.length, by = (a, b) => a.name.localeCompare(b.name, l), rows = PRICED.map((x) => ({ cc: x.cc, ...landRow(l, x) })).sort(by), none = LANDS.filter((x) => !x.price).map((x) => country(l, x.cc)).sort((a, b) => a.localeCompare(b, l));
  const h = [t('la_country'), LANG[l].route, t('c_km'), t('la_share')];
  page(l, 'lands', { title: t('la_title'), desc: put(t('la_desc'), { n }), crumbs: [[t('nav_lands'), SITE + url.lands[l]]], ld: [{ '@type': 'WebPage', name: t('la_h1'), url: SITE + url.lands[l], inLanguage: l, dateModified: EDITED, about: { '@id': `${SITE}#app` }, isPartOf: { '@id': `${SITE}#site` } }],
    body: `<div class="in head"><h1>${t('la_h1')}</h1><p class="lead">${put(t('la_lead'), { n })}</p></div><div class="in prose wide">${est(l)}<div class="scroll" tabindex="0"><table><thead><tr>${h.map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${rows.map((r) => `<tr id="${r.cc.toLowerCase()}"><th scope="row">${esc(r.name)}</th><td data-h="${h[1]}">${esc(r.trip)}</td><td data-h="${h[2]}">${r.km}</td><td data-h="${h[3]}">${r.price}</td></tr>`).join('')}</tbody></table></div>${md(l, put(fill(l, t('la_more')), { y: PRICE_YEAR, none: new Intl.ListFormat(l).format(none) }))}</div>` });
}
const cityLinks = (l, list, km) => `<ul class="places">${list.map((c) => `<li><a href="${to(c.id, l)}">${esc(nameOf(c.town, l))}</a>${km ? ` <span>${km(c)}</span>` : ''}</li>`).join('')}</ul>`;
const routeLinks = (l, list) => { const f = writer(l, 'DE', WORLD, LANG[l]); return `<ul class="places">${list.map((r) => `<li><a href="${to(r.id, l)}">${smooth(l, put(LANG[l].trip, { a: esc(nameOf(r.ends[0], l)), b: esc(nameOf(r.ends[1], l)) }))}</a> <span>${f.way(r.road.km)}</span></li>`).join('')}</ul>`; };
/** Germany with roads on it as they really run (roads.json). Drawn here, so it needs no script and search engines see the names. */
function roadMap(l, lines, main, small, text) {
  const m = JSON.parse(read('site/maps/de.json')), [left, top, k] = m.p, xy = ([lat, lon]) => ({ x: Math.round(((lon * Math.PI) / 180 - left) * k), y: Math.round((-Math.log(Math.tan(Math.PI / 4 + (lat * Math.PI) / 360)) - top) * k) });
  // A name that would lie on another one is left out; its dot stays, and the text below the map names every city.
  const spot = (t) => ({ n: nameOf(t, l), ...xy(t.at) }), ends = main.map(spot), seen = [...ends], free = (p) => { const ok = seen.every((q) => Math.abs(q.y - p.y) > 34 || Math.abs(q.x - p.x) > 290); if (ok) seen.push(p); return ok; };
  const name = (p, r, cls) => `<g class="place${cls}" transform="translate(${p.x} ${p.y})"><circle r="${r}"/>${cls || free(p) ? `<text x="${p.x < m.w / 2 ? 18 : -18}" y="${cls ? -14 : 9}" text-anchor="${p.x < m.w / 2 ? 'start' : 'end'}">${esc(p.n)}</text>` : ''}</g>`; small = small.map(spot);
  return `<figure class="routes"><svg viewBox="-20 -20 ${m.w + 40} ${m.h + 40}" role="img" aria-label="${esc(text)}: ${esc(small.map((p) => p.n).join(l === 'ar' ? '، ' : ', '))}"><path class="land" d="${m.d}"/><g class="live">${lines.map((x) => `<path class="road" d="M${x.map((p) => { const q = xy(p); return `${q.x} ${q.y}`; }).join('L')}"/>`).join('')}${small.map((t) => name(t, 9, '')).join('')}${ends.map((p) => name(p, 14, ' home')).join('')}</g></svg><figcaption>${esc(text)}</figcaption></figure>`;
}
/** The picture of a story: one moment of its film. */
const still = (s, l, more = '') => `<img src="${BASE}images/story-${s.id}.webp" alt="${esc(WORDS[l].alt.replace('{x}', s[l][1 + Math.floor(s.rest)]))}" width="1200" height="344"${more}>`;
/** The story of the week with its film, and the owner's own move: the way to come along. mail: the button writes an email. all: this is the page with all stories. */
function journey(l, { mail = false, berlin = false, all = false } = {}) {
  const w = WORDS[l], now = dayOf(new Date(`${EDITED}T12:00:00Z`)), story = stories[weekOf(now)], from = since(now), t = { lines: LINES[l], locale: LANG[l].locale };
  const go = mail ? `mailto:${site.legal.email}?subject=${encodeURIComponent(w.subject)}&body=${encodeURIComponent(w.text)}` : to('post-join', l);
  return `<section class="journey${berlin ? ` ${HIDE}" data-for="berlin" hidden` : '"'}><div class="in"><p class="when">${w.week} <time datetime="${from}">${day(l, from)}</time></p><h2>${esc(story[l][0])}</h2></div><div class="film"><canvas role="img" aria-label="${esc(story[l][0])}"></canvas><noscript>${still(story, l)}</noscript></div><p class="sub" aria-hidden="true"></p><div class="in"><p class="tell">${esc(story[l].slice(1).join(' '))}</p><p class="tiny">${esc(w.made)}${all ? '' : ` <a href="${to('stories', l)}">${w.stories}</a>`}</p><div class="come"><p class="daily">${esc(LINES[l][((now % 14) + 14) % 14])}</p><p class="lead">${esc(w.say)}</p><p class="go"><a class="btn" href="${esc(go)}">${mail ? w.mail : w.go}</a></p></div></div><script type="application/json">${json(t)}</script></section>`;
}
/** All 52 stories on one page. The words and a picture are in the page itself; the film takes the place of the picture (site/journey.js). */
function storiesPage(l) {
  const t = (k) => texts[l][k], w = WORDS[l], here = SITE + url.stories[l];
  page(l, 'stories', { title: w.st_title, desc: w.st_desc, type: 'article', image: 'images/stories.png', crumbs: [[w.nav, SITE + url.blog[l]], [w.st_h1, here]], ld: [{ '@type': 'CollectionPage', name: w.st_h1, description: w.st_desc, url: here, inLanguage: l, datePublished: '2027-01-01', dateModified: EDITED, author: { '@id': `${SITE}#org` }, publisher: { '@id': `${SITE}#org` }, isPartOf: { '@type': 'Blog', url: SITE + url.blog[l] }, mainEntity: { '@type': 'ItemList', numberOfItems: stories.length, itemListElement: stories.map((s, i) => ({ '@type': 'ListItem', position: i + 1, item: { '@type': 'ShortStory', name: s[l][0], url: `${here}#${s.id}`, genre: 'Fiction', inLanguage: l, image: `${SITE}images/story-${s.id}.webp` } })) } }], body: `<div class="in head"><p class="crumbs"><a href="${to('home', l)}">${t('home')}</a> / <a href="${to('blog', l)}">${w.nav}</a></p><h1>${esc(w.st_h1)}</h1><p class="lead">${esc(w.st_lead)}</p></div>${journey(l, { all: true })}
<section class="in tales">${stories.map((s, i) => `<article class="tale" id="${s.id}" data-n="${i}" data-rest="${s.rest}"><div class="film">${still(s, l, ' loading="lazy" decoding="async"')}</div><div><h2>${esc(s[l][0])}</h2><ol>${s[l].slice(1).map((x) => `<li>${esc(x)}</li>`).join('')}</ol></div></article>`).join('\n')}</section>` });
}
/** The blog: its own page with all posts, and one page for each post. */
function blogPages(l) {
  const t = (k) => texts[l][k], w = WORDS[l], own = (p) => SITE + url[`post-${p.id}`][l], pic = (p) => `images/post-${p.id}.png`, author = { '@id': `${SITE}#org` };
  const list = (some) => `<ul class="cards">${some.map((p) => `<li><a href="${to(`post-${p.id}`, l)}"><h3>${esc(p[l].title)}</h3><p>${esc(p[l].desc)}</p></a></li>`).join('')}</ul>`;
  page(l, 'blog', { title: w.title, desc: w.desc, image: pic(posts[0]), crumbs: [[w.nav, SITE + url.blog[l]]], ld: [{ '@type': 'Blog', name: w.h1, description: w.desc, url: SITE + url.blog[l], inLanguage: l, publisher: author, blogPost: posts.map((p) => ({ '@type': 'BlogPosting', headline: p[l].title, url: own(p), datePublished: p.day })) }], body: `<div class="in head"><h1>${esc(w.h1)}</h1><p class="lead">${esc(w.lead)}</p></div>${journey(l)}<section class="in"><h2>${w.all}</h2>${list(posts)}</section>` });
  for (const p of posts) {
    const a = p[l], join = p.id === 'join', words = a.body.split(/\s+/).length;
    page(l, `post-${p.id}`, { title: `${a.title} | Bundlemove`, desc: a.desc, type: 'article', image: pic(p), crumbs: [[w.nav, SITE + url.blog[l]], [a.title, own(p)]], ld: [{ '@type': 'BlogPosting', headline: a.title, description: a.desc, inLanguage: l, datePublished: p.day, dateModified: p.day, image: SITE + pic(p), author, publisher: author, mainEntityOfPage: own(p), wordCount: words, isPartOf: { '@type': 'Blog', url: SITE + url.blog[l] } }], body: `
<article class="in post"><header class="head"><p class="crumbs"><a href="${to('home', l)}">${t('home')}</a> / <a href="${to('blog', l)}">${w.nav}</a></p><h1>${esc(a.title)}</h1><p class="meta">${esc(w.by)}, <time datetime="${p.day}">${day(l, p.day)}</time>${words > 300 ? `, ${t('mins').replace('{n}', Math.round(words / 200))}` : ''}</p></header>${join ? '' : `<div class="prose">${md(l, a.body)}</div>`}</article>${journey(l, { mail: join })}
${join ? `<div class="in post"><div class="prose">${md(l, a.body)}</div></div>` : ''}<section class="in more"><h2>${w.all}</h2>${list(posts.filter((x) => x !== p))}</section>` });
  }
}
/** The frame of a page about a city or a route. */
function placePage(l, id, { title, desc, h1, crumb, about, src, answer, map, body, cls, join = '' }) {
  const t = (k) => texts[l][k];
  page(l, id, { title, desc, type: 'article', crumbs: [[t('nav_cities'), SITE + url.cities[l]], [crumb, SITE + url[id][l]]], ld: [{ '@type': 'Article', headline: h1, description: desc, inLanguage: l, datePublished: CHECKED, dateModified: dated(id), image: `${SITE}images/${social(l)}`, author: { '@id': `${SITE}#org` }, publisher: { '@id': `${SITE}#org` }, mainEntityOfPage: SITE + url[id][l], about, citation: src.map(([u]) => u), speakable: { '@type': 'SpeakableSpecification', cssSelector: ['.answer'] } }], body: `
<article class="in guide ${cls}"><header class="head"><p class="crumbs"><a href="${to('home', l)}">${t('home')}</a> / <a href="${to('cities', l)}">${t('nav_cities')}</a></p><h1>${esc(h1)}</h1><p class="meta">${t('by')}, ${t('updated').toLowerCase()} <time datetime="${dated(id)}">${day(l, dated(id))}</time></p></header>
<div class="answer"><h2>${t('short')}</h2><p>${esc(answer)}</p></div>
${map}
<div class="prose">${body}
<h2 id="sources">${t('sources')}</h2><p>${fill(l, t('src_p'))}</p><ul class="sources">${src.map(([u, n]) => `<li><a href="${esc(u)}" rel="noopener">${esc(n)}</a></li>`).join('')}</ul></div></article>${join}` });
}
const table = (head, rows) => `<div class="scroll" tabindex="0"><table><thead><tr>${head.map((h) => `<th scope="col">${h}</th>`).join('')}</tr></thead><tbody>${rows.map(([th, ...cells]) => `<tr><th scope="row">${th}</th>${cells.map((v, i) => `<td data-h="${head[i + 1].replace(/<[^>]+>/g, '')}">${v}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
const cityLd = (l, t) => ({ '@type': 'City', name: nameOf(t, l), containedInPlace: { '@type': 'Country', name: 'Germany' }, geo: { '@type': 'GeoCoordinates', latitude: t.at[0], longitude: t.at[1] } });
const sources = (l, c) => [c.park.url, c.bulky?.url, c.lez?.url].map((u, i) => u && [u, put(texts[l].cy_src[i], { c: nameOf(c.town, l) })]).filter(Boolean);
/** Half hours are exact enough: the time holds for a car on an empty road. */
const hours = (l, min) => (Math.round(min / 30) / 2).toLocaleString(LANG[l].locale, { style: 'unit', unit: 'hour', unitDisplay: 'long' });
/** A few things people send, a different set for each city. The app's own list knows how much room they take. */
const LOADS = [['bed', 'mattress', 6], ['washer', 'fridge', 8], ['desk', 'bookcase', 10], ['sofa3', 'coffee_table', 5], ['dining_table', 'drawers', 8], ['wardrobe_l', 'bedside', 4], ['armchair', 'bookcase', 12], ['piano', 'floor_lamp', 3], ['bicycle', 'desk', 9], ['sofa2', 'tv_stand', 7], ['wardrobe_s', 'mattress', 6], ['fridge', 'dining_table', 10], ['bed', 'drawers', 5]];
/** The larger cities along a road, from the end that comes first in roads.json. */
const onTheWay = (road) => road.via.map(([n, d]) => { const town = HOME_DE.find((p) => nameOf(p, 'de') === n); if (!town) throw new Error(`No town ${n}`); return { town, d, city: TOWNS.find((c) => c.town === town) }; });
const listOf = (l, x) => new Intl.ListFormat(LANG[l].locale).format(x);
const load = (l, k) => { const [a, b, n] = LOADS[k % LOADS.length], things = [a, b].map((id) => catalog.items.find((x) => x.id === id)); return { m3: +(things[0].m3 + things[1].m3 + n * 0.1).toFixed(2), w: listOf(l, [...things.map((x) => (l === 'de' ? item(l, x) : item(l, x).replace(/^\p{Lu}(?=\p{Ll})/u, (c) => c.toLowerCase()))), LANG[l].boxes.replace('{n}', n)]) }; };
/** The smallest guide price in Germany: 3 m³ within one city. */
const LOCAL = quote(3, HOME_DE[0], HOME_DE[0], WORLD);
const fit = (s, max) => (s.length <= max ? s : s.replace(max > 99 ? / [^.]+\.$/ : /[\u00a0 ]?:.+$/, ''));
function cityPage(l, c) {
  const t = (k) => texts[l][k], name = nameOf(c.town, l), say = (k, v = {}) => smooth(l, put(t(k), { c: name, ...v })), f = writer(l, 'DE', WORLD, LANG[l]), a = c.town;
  const ends = endsOf(a, HOME_DE, (x, y) => tripKm(x, y, pricing)), road = (b) => roads[pair(nameOf(a, 'de'), nameOf(b, 'de'))], here = quote(3, a, a, WORLD);
  const from = (y) => put(t('cy_fee')[1], { a: f.cash(y.own, y.cur) }), row = (b) => {
    const [x, y] = [3, 5].map((m3) => quote(m3, a, b, WORLD)), n = nameOf(b, l); if (b === a) return [esc(put(LANG[l].within, { a: n })), f.way(x.km), f.range(x), f.range(y), from(y)];
    const own = TOWNS.find((z) => z.town === b), way = TRIPS.find((r) => r.ends.includes(a) && r.ends.includes(b)), w = road(b), trip = (x, y) => smooth(l, put(LANG[l].trip, { a: x, b: y }));
    return [way ? `<a href="${to(way.id, l)}">${trip(esc(name), esc(n))}</a>` : trip(esc(name), own ? `<a href="${to(own.id, l)}">${esc(n)}</a>` : esc(n)), `${f.way(w.km)}, ${hours(l, w.min)}`, f.range(x), f.range(y), from(y)];
  };
  const count = {}; for (const b of ends) for (const m of road(b).roads) count[m] = (count[m] || 0) + 1; const motorways = Object.keys(count).sort((x, y) => count[y] - count[x]).slice(0, 5);
  const k = TOWNS.indexOf(c), some = load(l, k), goal = ends[k % ends.length], price = quote(some.m3, a, goal, WORLD);
  const facts = [[0, fee(l, c.park)], [1, apply(l, c.park)], [2, signs(l, c.park)], ...(c.park.online ? [[3, t('cy_yes')]] : [])];
  const ways = ends.map((b) => { const x = onTheWay(road(b)); return [b, nameOf(a, 'de') < nameOf(b, 'de') ? x : x.reverse()]; }).filter(([, x]) => x.length);
  const near = TOWNS.filter((x) => x !== c).sort((x, y) => tripKm(a, x.town, pricing) - tripKm(a, y.town, pricing)).slice(0, 5);
  // Movers in the next city come over for a small move, but not from far away.
  const crow = (x) => Math.hypot((x.at[0] - a.at[0]) * 111.2, (x.at[1] - a.at[1]) * 111.2 * Math.cos((a.at[0] * Math.PI) / 180)), [where, beside, sign] = t('cy_find'), told = (s, v = {}) => smooth(l, put(s, { c: name, de: nameOf(a, 'de'), ...v }));
  const next = near.map((x) => [x, crow(x.town)]).sort((x, y) => x[1] - y[1])[0], find = [told(where), ...(next[1] <= 45 ? [told(beside, { x: nameOf(next[0].town, l), km: f.way(Math.round(next[1])) })] : []), ...(c.park.firm ? [told(sign)] : [])].join('\n\n');
  placePage(l, c.id, { cls: 'city', join: c.city === 'Berlin' ? journey(l) : '', title: fit(say('cy_title', { p: eur(l, here) }), 65), desc: fit(say('cy_desc'), 165), h1: say('cy_h1'), crumb: name, about: cityLd(l, a), src: [...sources(l, c), [OSM, t('ro_src')]],
    answer: `${say('cy_answer', { b: nameOf(ends[0], l), near: eur(l, here), far: eur(l, quote(3, a, ends[0], WORLD)) })}${c.park.fee ? ` ${say('cy_answer2', { fee: fee(l, c.park) })}` : ''}`,
    map: roadMap(l, ends.map((b) => road(b).line), [a], ends, say('cy_map')), body: `<h2>${esc(say('cy_price_h'))}</h2><p>${t('cy_price')}</p>${est(l)}${table([LANG[l].route, t('cy_dist'), f.space(3), f.space(5), t('cy_own')], [a, ...ends].map(row))}<p class="tiny">${t('c_note')}</p>
<p>${esc(say('cy_ex', { w: some.w, v: f.space(some.m3), b: nameOf(goal, l), p: eur(l, price), own: euro(l, price.own) }))} ${esc(put(t('cy_roads'), { x: listOf(l, motorways) }))}</p><p><a class="btn" href="${to('calc', l)}">${t('cy_calc')}</a></p>
<h2>${esc(say('cy_park_h'))}</h2><p>${t('cy_park')}${c.park.firm ? ` ${esc(say('cy_firm'))}` : ''}</p><dl class="facts">${facts.map(([i, v]) => `<div><dt>${t('cy_facts')[i]}</dt><dd>${v}</dd></div>`).join('')}</dl><p><a href="${to('halteverbot', l)}">${t('t_link')}</a></p>
${c.bulky ? `<h2>${esc(say('cy_bulk_h'))}</h2><p>${esc(smooth(l, bulkyLong(l, c.bulky, name)))}</p>` : ''}
${c.lez ? `<h2>${esc(say('cy_lez_h'))}</h2><p>${t('cy_lez')[c.lez.has ? 0 : 1]}</p>` : ''}
<h2>${esc(say('cy_find_h'))}</h2>${md(l, find)}
<h2>${esc(say('cy_share_h'))}</h2>${md(l, say('cy_share'))}
<h2>${esc(say('cy_via_h'))}</h2><p>${t('cy_via')}</p><ul>${ways.map(([b, x]) => `<li><strong>${esc(smooth(l, put(LANG[l].trip, { a: name, b: nameOf(b, l) })))}:</strong> ${esc(listOf(l, x.map((v) => nameOf(v.town, l))))}</li>`).join('')}</ul>
<h2>${esc(say('cy_near'))}</h2><p>${t('cy_fees')}</p>${cityLinks(l, near, (x) => fee(l, x.park))}<p><a href="${to('cities', l)}">${t('cy_all')}</a></p>` });
}
/** A route between two cities, one page for both directions. Distance and time are the road's; prices are the app's. */
function routePage(l, r) {
  const t = (k) => texts[l][k], [a, b] = r.ends, [x, y] = r.ends.map((e) => nameOf(e, l)), say = (k, v = {}) => smooth(l, put(t(k), { a: x, b: y, ...v })), f = writer(l, 'DE', WORLD, LANG[l]);
  const at = [3, 5, 10].map((m3) => quote(m3, a, b, WORLD)), km = f.way(r.road.km), both = r.ends.map((e) => TOWNS.find((c) => c.town === e)), h = t('ro_t'), z = t('ro_lez');
  if (JSON.stringify(at) !== JSON.stringify([3, 5, 10].map((m3) => quote(m3, b, a, WORLD)))) throw new Error(`${r.id}: the two directions differ`);
  const via = onTheWay(r.road);
  const compare = [[t('cy_facts')[0], (c) => fee(l, c.park)], [t('cy_facts')[1], (c) => apply(l, c.park)], [t('cy_facts')[2], (c) => signs(l, c.park)], [z[0], (c) => bulkyShort(l, c.bulky)], ...(both.every((c) => c.lez) ? [[z[1], (c) => z[c.lez.has ? 2 : 3]]] : [])];
  placePage(l, r.id, { cls: 'route', join: r.id === 'ro-berlin-koeln' ? journey(l) : '', title: say('ro_title', { p: eur(l, at[0]) }), desc: say('ro_desc', { km }), h1: say('ro_h1'), crumb: put(LANG[l].trip, { a: x, b: y }), about: r.ends.map((e) => cityLd(l, e)), src: [[OSM, t('ro_src')], ...both.flatMap((c) => sources(l, c))],
    answer: say('ro_answer', { p3: eur(l, at[0]), p5: eur(l, at[1]), own: euro(l, at[1].own), km }), map: roadMap(l, [r.road.line], r.ends, via.map((v) => v.town), say('ro_map')), body: `<h2>${esc(say('ro_price_h'))}</h2>${est(l)}${table(h, at.map((e, i) => [f.space([3, 5, 10][i]), f.range(e), f.cash(e.own, e.cur)]))}<p>${esc(say('ro_price'))} ${t('c_note')}</p><p><a class="btn" href="${to('calc', l)}">${t('cy_calc')}</a></p>
<h2>${esc(say('ro_way_h'))}</h2><dl class="facts">${[km, hours(l, r.road.min), r.road.roads.slice(0, 3).join(l === 'ar' ? '، ' : ', ')].map((v, i) => `<div><dt>${t('ro_facts')[i]}</dt><dd>${v}</dd></div>`).join('')}</dl><p>${t('ro_note')}</p>
<h2>${esc(say('ro_via_h'))}</h2><p>${esc(say(via.length ? 'ro_via' : 'ro_via0'))}</p>${via.length ? `<ul class="places">${via.map((v) => `<li>${v.city ? `<a href="${to(v.city.id, l)}">${esc(nameOf(v.town, l))}</a>` : esc(nameOf(v.town, l))} <span>${f.way(v.d)}</span></li>`).join('')}</ul>` : ''}
<h2>${esc(say('ro_park_h'))}</h2><p>${t('ro_park')}</p>${table(['', ...both.map((c) => `<a href="${to(c.id, l)}">${esc(nameOf(c.town, l))}</a>`)], compare.map(([n, v]) => [n, ...both.map(v)]))}<p><a href="${to('halteverbot', l)}">${t('t_link')}</a></p>
<h2>${esc(say('ro_share_h'))}</h2>${md(l, say('ro_share'))}
<h2>${t('ro_more')}</h2>${routeLinks(l, TRIPS.filter((o) => o !== r))}` });
}
function cityIndex(l) {
  const t = (k) => texts[l][k], n = TOWNS.length, h = t('ci_t');
  page(l, 'cities', { title: t('ci_title'), desc: put(t('ci_desc'), { n }), crumbs: [[t('nav_cities'), SITE + url.cities[l]]], ld: [{ '@type': 'CollectionPage', name: t('ci_h1'), url: SITE + url.cities[l], inLanguage: l, hasPart: TOWNS.map((c) => ({ '@type': 'Article', headline: smooth(l, put(t('cy_h1'), { c: nameOf(c.town, l) })), url: SITE + url[c.id][l] })) }], body: `<div class="in head"><h1>${t('ci_h1')}</h1><p class="lead">${put(fill(l, t('ci_lead')), { n })}</p></div><div class="in prose wide"><div class="scroll" tabindex="0"><table><thead><tr>${h.map((x) => `<th scope="col">${x}</th>`).join('')}</tr></thead><tbody>${TOWNS.map((c) => `<tr><th scope="row"><a href="${to(c.id, l)}">${esc(nameOf(c.town, l))}</a></th>${[fee(l, c.park), apply(l, c.park), bulkyShort(l, c.bulky)].map((x, i) => `<td data-h="${h[i + 1]}">${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>${md(l, t('ci_more'))}<h2>${t('ro_home')}</h2>${routeLinks(l, TRIPS)}</div>` });
}
/** How it works: the three steps with pictures, then the rules the app really uses (src/match.mjs, src/notice.mjs). */
function howPage(l) {
  const t = (k) => texts[l][k];
  page(l, 'how', { title: t('how_title'), desc: t('how_desc'), crumbs: [[t('nav_how'), SITE + url.how[l]]], ld: [{ '@type': 'HowTo', name: t('how_h1'), inLanguage: l, step: t('how').map(([name, text, i], k) => ({ '@type': 'HowToStep', position: k + 1, name, text, image: `${SITE}images/${i}-${fs.existsSync(path.join(ROOT, 'docs/images', `${i}-${l}-light.png`)) ? l : 'en'}-light.png` })) }], body: `<div class="in head"><h1>${t('how_h1')}</h1><p class="lead">${t('lead')}</p></div><section class="in"><ol class="steps">${t('how').map(([h, p, i]) => `<li><div><h2>${h}</h2><p>${p}</p></div>${pic(l, i, h)}</li>`).join('')}</ol></section><div class="in prose">${md(l, t('how_more'))}</div>` });
}
/** The words for site/city.js, which fits the first page to the town of the visitor. */
function townWords(l) {
  const t = (k) => texts[l][k], { head, park, pages: own } = parkRows(l), words = { more: t('t_more'), pages: own, h1: t('t_h1'), board: t('t_board'), near: t('t_near'), calc: t('t_calc'), city: t('t_h'), prices: t('t_h_all'), park_h: t('t_park'), park_other: t('t_other'), park_link: t('t_link'), park_to: to('halteverbot', l), park_head: head, park, route: LANG[l].route, trip: LANG[l].trip, within: LANG[l].within, rough: t('c_rough'), note: t('c_note'), nofig: t('c_nofig'), unit: { m3: LANG[l].m3, ft3: LANG[l].ft3, km: LANG[l].km, mi: LANG[l].mi, upto: LANG[l].upto } };
  return `<script type="application/json" id="town-words">${json(words)}</script>`;
}
const COMMON = ['sofa3', 'bed', 'mattress', 'wardrobe_l', 'desk', 'drawers', 'washer', 'bicycle'];
const step = (l, i, n) => `<li><span>${esc(i.name || item(l, i))}</span><span class="qty"><button type="button" data-d="-1" aria-label="${texts[l].less}: ${esc(i.name || item(l, i))}">−</button><output data-id="${i.id}" data-m3="${i.m3}" aria-live="off">${n}</output><button type="button" data-d="1" aria-label="${texts[l].more}: ${esc(i.name || item(l, i))}">+</button></span></li>`;
function calc(l, all) {
  const t = (k) => texts[l][k], cc = LANG[l].land, rooms = Object.keys(catalog.rooms).filter((r) => catalog.items.some((i) => i.room === r));
  // The page already shows a finished example: a sofa and six boxes between two large towns of its country.
  const [a, b] = start(PLACES[cc].map(townOf), cc, WORLD), f = writer(l, cc, WORLD, LANG[l]), m3 = catalog.items.find((i) => i.id === 'sofa3').m3 + 6 * catalog.box_m3, e = quote(m3, a, b, WORLD);
  const end = (k, town) => `<fieldset data-end="${k}"><legend>${t(`c_${k}`)}</legend><label for="c-${k}-land">${t('c_country')}</label><select id="c-${k}-land"><option value="${cc}">${esc(country(l, cc))}</option></select><label for="c-${k}">${t('c_town')}</label><div class="pick"><input id="c-${k}" type="text" autocomplete="off" role="combobox" aria-expanded="false" aria-controls="c-${k}-list" value="${esc(nameOf(town, l))}"><div class="towns" id="c-${k}-list" hidden></div></div></fieldset>`;
  const words = { m3: LANG[l].m3, ft3: LANG[l].ft3, km: LANG[l].km, mi: LANG[l].mi, upto: LANG[l].upto, ...Object.fromEntries(['none', 'large', 'choose', 'sea', 'nofig', 'rough', 'note'].map((k) => [k, t(`c_${k}`)])) };
  const list = (items) => `<ul class="items">${items.map((i) => step(l, i, i.id === 'sofa3' ? 1 : 0)).join('')}</ul>`;
  return `${est(l)}<div class="calc ${HIDE}" data-say="${esc(JSON.stringify(words))}"><div class="calc-in"><div class="ends">${end('from', a)}${end('to', b)}</div>
${all ? rooms.map((r) => `<fieldset><legend>${esc(room(l, r))}</legend>${list(catalog.items.filter((i) => i.room === r))}</fieldset>`).join('') : list(COMMON.map((id) => catalog.items.find((i) => i.id === id)))}
<ul class="items boxes">${step(l, { id: 'boxes', name: t('c_boxes'), m3: catalog.box_m3 }, 6)}</ul></div>
<div class="calc-out"><div class="stick" aria-live="polite"><p class="big"><span>${t('c_share')}</span><strong data-o="share">${f.range(e)}</strong><em>${t('est_tag')}</em></p><dl><div><dt>${t('c_vol')}</dt><dd data-o="vol">${f.space(m3)}</dd></div><div><dt>${t('c_km')}</dt><dd data-o="km">${f.way(tripKm(a, b, pricing))}</dd></div><div><dt>${t('c_own')}</dt><dd data-o="own">${f.cash(e.own, e.cur)}</dd></div></dl><p class="hint" data-o="hint"></p><p class="over" hidden>${inline(l, t('c_customs'))}</p><p class="tiny" data-o="note">${e.rough ? put(t('c_rough'), { y: PRICE_YEAR }) : t('c_note')}</p>${all ? '' : `<a href="${to('calc', l)}">${t('c_all')}</a>`}${HUB ? `<button type="button" class="btn" id="rq-open" aria-controls="rq" aria-expanded="false" hidden>${t('rq_open')}</button>` : ''}</div></div></div>${HUB ? ask(l) : ''}`;
}
const LIFTS = ['unknown', 'none', 'small', 'medium', 'large'], FLOORS = ['fl_b', 'fl_0', 'fl_us', 'fl_n', 'fl_6', 'fl_us6'], ERRORS = ['generic', 'consent', 'incomplete', 'hub_unreachable', 'no_offer', 'already_confirmed'];
/** The request form under the calculator (site/request.js). Hidden until the button is pressed. */
function ask(l) {
  const t = (k) => texts[l][k], a = (k) => esc(inApp(l, k)), say = { wait: t('rq_wait'), e_slow_down: t('rq_slow'), e_town: t('c_choose'), e_items: t('c_none'), e_date_past: inApp(l, 'miss_date_past'), e_date_long: inApp(l, 'miss_date_long'), ...Object.fromEntries([...FLOORS, ...ERRORS.slice(0, 4).map((k) => `e_${k}`)].map((k) => [k, inApp(l, k)])) };
  const end = (k) => `<fieldset><legend>${t(`c_${k}`)}: <bdi data-town-of="${k}"></bdi></legend><label for="rq-${k}-floor">${a('floor')}</label><select id="rq-${k}-floor" name="${k}_floor"></select><label for="rq-${k}-lift">${a('lift')}</label><select id="rq-${k}-lift" name="${k}_lift">${LIFTS.map((x) => `<option value="${x}">${a(`lift_${x}`)}</option>`).join('')}</select></fieldset>`;
  const tick = (k, text) => `<label class="tick"><input type="checkbox" name="${k}"><span>${text}</span></label>`;
  return `<form class="rq ${HIDE}" id="rq" novalidate hidden data-mine="${to('mine', l)}" data-say="${esc(JSON.stringify(say))}"><h3 tabindex="-1">${t('rq_h')}</h3><p>${t('rq_p')}</p><div class="ends">${end('from')}${end('to')}</div>
<div class="ends">${['date_from', 'date_to'].map((k) => `<div><label for="rq-${k}">${a(k)}</label><input type="date" id="rq-${k}" name="${k}"></div>`).join('')}</div><p class="tiny">${a('when_hint')}</p>
${tick('share', t('rq_share'))}${tick('broker', a('c_broker'))}${tick('map', a('c_map'))}<p class="tiny">${inline(l, t('rq_rules'))}</p><p class="note" id="rq-err" role="alert" tabindex="-1" hidden></p><button type="submit" class="btn">${t('rq_h')}</button></form>`;
}
/** The page a sender sees their request on (site/mine.js). */
function minePage(l) {
  const t = (k) => texts[l][k], from = ['st_open', 'st_bundled', 'st_offered', 'st_accepted', 'st_confirmed', 'st_done', 'ex_open', 'ex_bundled', 'ex_accepted', 'offer_h', 'offer_by', 'offer_loads', 'offer_solo', 'insured_y', 'insured_n', 'accept', 'decline', 'accept_sure', 'decline_sure', 'hand_h', 'nf_h', 'nf_kept', 'wt_p', 'wt_short', 'wt_cal', 'cal_title', 'refresh', 'past_h', 'copied', ...LIFTS.map((x) => `lift_${x}`), ...FLOORS, ...ERRORS.map((k) => `e_${k}`)];
  const say = { ...Object.fromEntries(from.map((k) => [k, inApp(l, k)])), ...Object.fromEntries(['none', 'gone', 'new', 'save_h', 'save_p', 'copy', 'self', 'del', 'del_sure', 'deleted', 'to_mover'].map((k) => [k, t(`rq_${k}`)])), e_slow_down: t('rq_slow'), what_h: t('rq_what'), to: t('to'), upto: LANG[l].upto, box: LANG[l].box };
  page(l, 'mine', { title: `${t('rq_mine')} | Bundlemove`, desc: t('rq_mine_d'), noindex: true, quiet: true, body: `<div class="in head"><h1>${t('rq_mine')}</h1></div><div class="in"><p id="mine-say-it" role="status"></p><div id="mine" data-calc="${to('calc', l)}"><p>${t('rq_none')}</p></div></div><script type="application/json" id="mine-say">${json({ say, locale: LANG[l].locale, items: Object.fromEntries(catalog.items.map((i) => [i.id, item(l, i)])) })}</script>` });
}

fs.rmSync(OUT, { recursive: true, force: true }); fs.mkdirSync(OUT, { recursive: true });
fs.cpSync(path.join(ROOT, 'docs/images'), path.join(OUT, 'images'), { recursive: true });
for (const d of ['maps', 'fonts']) fs.cpSync(path.join(ROOT, 'site', d), path.join(OUT, d), { recursive: true });
// The table with towns is too large for the repository. Where it is missing, the website knows the country only.
const CITY = path.join(ROOT, 'site/ip-city'); fs.cpSync(fs.existsSync(CITY) && !process.env.NO_CITY ? CITY : path.join(ROOT, 'site/ip'), path.join(OUT, 'ip'), { recursive: true });
for (const f of ['site.css', 'page.js', 'map.js', 'early.js', 'consent.js', 'stats.js', 'ease.js', 'estimate.js', 'trips.js', 'visitor.js', 'where.js', 'city.js', 'calc.js', 'dates.js', 'journey.js', 'week.js', 'film.js', 'films.js', 'films-more.js', 'film-parts.js', ...(HUB ? ['request.js', 'mine.js'] : []), 'country.php', '.htaccess']) fs.copyFileSync(path.join(ROOT, 'site', f), path.join(OUT, f));
// The words of the 52 stories, for the story of the week (site/journey.js).
fs.mkdirSync(path.join(OUT, 'stories'), { recursive: true }); for (const l of L) fs.writeFileSync(path.join(OUT, 'stories', `${l}.json`), JSON.stringify(stories.map((s) => s[l])));
fs.copyFileSync(path.join(ROOT, 'web/logo.svg'), path.join(OUT, 'logo.svg'));
for (const f of ['favicon.ico', 'icon.png']) fs.copyFileSync(path.join(ROOT, 'site', f), path.join(OUT, f));
fs.mkdirSync(path.join(OUT, 'places'));
for (const [cc, list] of Object.entries(PLACES)) fs.writeFileSync(path.join(OUT, 'places', `${cc.toLowerCase()}.json`), JSON.stringify(list));
// Districts, for visitors who let the page know where they are: [name, Arabic name or 0, lat, lon, place of the town in the list above].
const PARTS = Object.entries(JSON.parse(fs.readFileSync(path.join(ROOT, 'site/parts.json'), 'utf8'))), spots = new Map(towns().map((p) => [p.area, p])), nth = {};
for (const p of towns()) spots.get(p.area).nth = nth[p.cc] = (nth[p.cc] ?? -1) + 1;
fs.mkdirSync(path.join(OUT, 'parts')); for (const [cc, list] of PARTS) fs.writeFileSync(path.join(OUT, 'parts', `${cc.toLowerCase()}.json`), JSON.stringify(list.map(([n, ar, lat, lon, id]) => [n, ar || 0, lat, lon, spots.get(cc + id).nth]).filter((x) => x[4] < 3000)));
WORLD.parts = PARTS.map(([cc]) => cc); fs.writeFileSync(path.join(OUT, 'world.json'), JSON.stringify(WORLD));
if (HUB) { fs.mkdirSync(path.join(OUT, 'areas')); for (const [cc, list] of Object.entries(AREAS)) fs.writeFileSync(path.join(OUT, 'areas', `${cc.toLowerCase()}.json`), JSON.stringify(list)); }
/** Browsers keep scripts, styles and data for a week. A new address after every change keeps old and new files apart. */
const kept = fs.readdirSync(OUT, { recursive: true }).filter((f) => /\.(js|css|json)$/.test(f)).sort();
const VERSION = kept.reduce((h, f) => h.update(fs.readFileSync(path.join(OUT, f))), createHash('sha256')).digest('hex').slice(0, 10);
for (const f of kept.filter((x) => x.endsWith('.js'))) fs.writeFileSync(path.join(OUT, f), fs.readFileSync(path.join(OUT, f), 'utf8').replace(/((?:from |import |import\()'\.\/[\w-]+\.js)'/g, `$1?v=${VERSION}'`));
/** The route of the example conversation, the same towns as in the text ai_said. */
const TALK = { en: ['London', 'Leeds'], de: ['Berlin', 'München'], es: ['Madrid', 'Valencia'], fr: ['Lyon', 'Paris'], ar: ['Cairo', 'Alexandria'] };
const talk = (l) => { const [a, b] = TALK[l].map((n) => ({ area: findArea(n, { country: LANG[l].land }) })), e = estimate(cleanMove({ from: a, to: b, items: [{ id: 'sofa3', qty: 1 }], boxes: 6 })), f = writer(l, LANG[l].land, WORLD, LANG[l]); return { v: f.space(e.volume), km: f.way(e.km) }; };

for (const l of L) {
  const t = (k) => texts[l][k], map = mapOf(l), scene = invent(map, samples(l), l), keys = ['s_find', 's_bundle', 's_drive', 's_saved', 's_done', 'board_ex', 'board_mix', 'days', 'days_m', 'real', 'st_open', 'st_bundled', 'st_confirmed', 'st_moving', 'st_done', 'to', 'th_what', 'th_m3', 'th_days', 'th_state'];
  const app = { '@type': 'SoftwareApplication', '@id': `${SITE}#app`, name: 'Bundlemove', description: t('desc'), featureList: [t('of_h'), t('calc_h'), t('la_home')], countriesSupported: Object.keys(PLACES).sort().join(' '), dateModified: EDITED, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Windows, macOS, Linux', inLanguage: L, url: SITE + url.home[l], downloadUrl: GH, license: 'https://polyformproject.org/licenses/noncommercial/1.0.0', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, image: `${SITE}images/${social(l)}`, publisher: { '@id': `${SITE}#org` } };
  page(l, 'home', { title: put(t('title'), { min: eur(l, { low: LOCAL.low, high: LOCAL.low }) }), desc: t('desc'), ld: [app, faqLd(l, faq[l])], body: `
<section class="hero"><div class="in"><div class="say"><h1 class="hold" data-hold="${esc(t('t_h1').replace('{town}', 'Hannover'))}"><span class="${HIDE}" data-town="h1">${esc(t('h1'))}</span></h1><p class="lead">${t('lead')}</p>${townWords(l)}<p class="acts"><a class="btn" href="#price">${t('cta')}</a><a class="btn line" href="${GH}">${MARK}${t('cta2')}</a></p></div>
<div class="map" id="map"><svg viewBox="-20 -20 ${map.w + 40} ${map.h + 40}" role="img" aria-label="${esc(t('map_alt'))}"><path class="land" d="${map.d}"/><g class="dots">${map.cities.map((c) => `<circle cx="${c.x}" cy="${c.y}" r="3"/>`).join('')}</g><g class="live"></g></svg>
<div class="ticker"><p id="say">${t('s_find').replace('{n}', new Set(scene.vans[0].stops.map((s) => s.load)).size)}</p><label><span>${t('map_label')}</span><select id="land"><option value="${LANG[l].land}">${esc(country(l, LANG[l].land))}</option></select></label></div></div></div></section>
${journey(l, { berlin: true })}
<section class="in" id="offers"><h2>${t('of_h')}</h2><ul class="points">${t('of').map(([h, p]) => `<li><h3>${h}</h3><p>${p}</p></li>`).join('')}</ul></section>
<section class="board in"><h2 data-town="board">${t('board_h')}</h2><p id="board-note">${t('board_ex')}</p><table><thead><tr>${['th_route', 'th_what', 'th_m3', 'th_days', 'th_state'].map((k) => `<th scope="col">${t(k)}</th>`).join('')}</tr></thead><tbody id="board">${opening(scene, 7).map(([r, stage]) => boardRow(l, r, stage, t)).join('')}</tbody></table></section>
<script type="application/json" id="scene">${json({ samples: samples(l), map: { ...map, d: undefined }, unit: { m3: LANG[l].m3, ft3: LANG[l].ft3, km: LANG[l].km, mi: LANG[l].mi }, t: Object.fromEntries(keys.map((k) => [k, t(k)])) })}</script>
<section class="in ${HIDE}" id="city" hidden><h2 data-town="city"></h2>${est(l, ' sub')}<div class="prose wide" id="city-in"></div></section>
<section class="in" id="price"><h2 data-town="calc">${t('calc_h')}</h2><p class="sub">${t('calc_p')}</p>${calc(l, false)}</section>
<section class="in prose wide" id="near"><h2 data-town="near">${t('nr_h')}</h2>${md(l, t('nr_b'))}</section>
<section class="in" id="how"><h2>${t('how_h')}</h2><ol class="steps">${t('how').map(([h, p, i]) => `<li><div><h3>${h}</h3><p>${p}</p></div>${pic(l, i, h)}</li>`).join('')}</ol><p class="note">${t('how_note')}</p><p><a href="${to('how', l)}">${t('how_link')}</a></p></section>
<section class="in two" id="try"><div class="prose"><h2>${t('try_h')}</h2>${md(l, t('try_p'))}<pre tabindex="0"><code>${esc(`git clone --depth 1 ${GH}.git\ncd ${name}\nnpm run demo`)}</code></pre></div>${HUB ? '' : `<div class="prose"><h2>${t('not_h')}</h2>${md(l, t('not_b'))}</div>`}</section>
<section class="in prose wide"><h2>${t('cmp_h')}</h2>${md(l, `${t('cmp')}\n\n${t('cmp_src')}`)}</section>
<section class="in prose"><h2>${t('ready_h')}</h2>${md(l, t('ready_b'))}</section>
<section class="agent" id="ai"><div class="in"><h2>${t('ai_h')}</h2><p class="sub">${t('ai_p')}</p><div class="two"><figure class="chat"><p class="me">${t('ai_said')}</p><p class="it">${put(t('ai_got'), talk(l))}</p><figcaption>${t('ai_cap')}</figcaption></figure><div class="setup">${t('ai_steps').map(([h, p, c]) => `<div><h3>${h}</h3><p>${p}</p><pre tabindex="0"><code>${esc(c.replace('{gh}', GH).replaceAll('{name}', name))}</code></pre></div>`).join('')}</div></div><p class="tiny">${t('ai_warn')}</p>${rush(t)}</div></section>
<section class="in"><h2>${t('guides_h')}</h2>${cards(l, home(l))}<p><a href="${to('guides', l)}">${t('g_all')}</a></p><p><a href="${to('stories', l)}">${WORDS[l].st_h1}</a></p></section>
<section class="in">${l === 'de' ? `<h2>${t('cy_home')}</h2>${cityLinks(l, TOWNS)}<p><a href="${to('cities', l)}">${t('cy_all')}</a></p><h2 class="after">${t('ro_home')}</h2>${routeLinks(l, TRIPS)}${landHome(l).replace('<h2>', '<h2 class="after">')}` : `${landHome(l)}<p><a href="${to('cities', l)}">${put(t('cy_link'), { n: TOWNS.length })}</a></p>`}</section>
<section class="in two"><div class="prose" id="movers"><h2>${t('pro_h')}</h2>${md(l, t('pro_b'))}</div><div class="prose"><h2>${t('who_h')}</h2>${md(l, t('who_b'))}</div></section>
<section class="in"><h2>${t('faq_h')}</h2>${faqHtml(faq[l])}</section>
<section class="end"><div class="in"><h2>${t('end_h')}</h2><p>${t('end_p')}</p><a class="btn" href="${to('calc', l)}">${t('cta')}</a></div></section>` });

  page(l, 'calc', { title: t('calc_title'), desc: t('calc_desc'), crumbs: [[t('calc_h1'), SITE + url.calc[l]]], ld: [{ '@type': 'WebApplication', name: t('calc_h1'), url: SITE + url.calc[l], applicationCategory: 'UtilitiesApplication', operatingSystem: 'Any', inLanguage: l, isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' } }], body: `<div class="in head"><h1>${t('calc_h1')}</h1><p class="lead">${t('calc_p')}</p></div><div class="in">${calc(l, true)}</div><div class="in prose">${md(l, t('calc_more'))}</div>` });

  page(l, 'guides', { title: t('guides_title'), desc: t('guides_desc'), crumbs: [[t('nav_guides'), SITE + url.guides[l]]], ld: [{ '@type': 'CollectionPage', name: t('guides_h'), url: SITE + url.guides[l], inLanguage: l, hasPart: guides.map((g) => ({ '@type': 'Article', headline: g[l].title, url: SITE + url[g.id][l] })) }], body: `<div class="in head"><h1>${t('guides_h')}</h1><p class="lead">${fill(l, t('guides_p'))}</p></div><div class="in">${(l === 'de' ? [['g_de', HERE], ['g_world', WIDE]] : [['g_world', WIDE], ['g_de', HERE]]).map(([k, list]) => `<h2>${t(k)}</h2>${cards(l, list)}`).join('')}</div>` });

  blogPages(l); storiesPage(l); howPage(l); landIndex(l); cityIndex(l); for (const c of TOWNS) cityPage(l, c); for (const r of TRIPS) routePage(l, r);
  for (const [n, g] of guides.entries()) {
    const image = `images/guide-${g.id}.png`, a = g[l], body = md(l, a.body), heads = [...body.matchAll(/<h2 id="(.+?)">(.+?)<\/h2>/g)], answer = fill(l, a.answer), words = `${a.body} ${answer}`.split(/\s+/).length;
    const at = guides.indexOf(g), next = [1, 2, 3].map((k) => guides[(at + k) % guides.length]);
    const ld = [{ '@type': 'Article', headline: a.title, description: a.desc, inLanguage: l, datePublished: g.id === 'angebote' ? EDITED : CHECKED, dateModified: dated(g.id), image: SITE + image, author: { '@id': `${SITE}#org` }, publisher: { '@id': `${SITE}#org` }, mainEntityOfPage: SITE + url[g.id][l], wordCount: words, ...(g.world ? {} : { contentLocation: { '@type': 'Country', name: 'Germany' } }), citation: g.sources.map(([n, u]) => ({ '@type': 'WebPage', name: n, url: u })), speakable: { '@type': 'SpeakableSpecification', cssSelector: ['.answer'] } }, faqLd(l, a.faq)];
    if (g.howto) { const ol = /<ol>([\s\S]*?)<\/ol>/.exec(body)[1]; ld.push({ '@type': 'HowTo', name: a.title, inLanguage: l, step: [...ol.matchAll(/<li><strong>(.+?)<\/strong> ?([\s\S]*?)<\/li>/g)].map((m, i) => ({ '@type': 'HowToStep', position: i + 1, name: m[1].replace(/\.$/, ''), text: m[2].replace(/<[^>]+>/g, '') })) }); }
    const pdfs = g.check && l !== 'ar'; // the fonts every PDF reader has don't cover Arabic
    page(l, g.id, { title: a.title.length <= 48 ? `${a.title} | Bundlemove` : a.title, desc: a.desc, type: 'article', image, crumbs: [[t('nav_guides'), SITE + url.guides[l]], [a.short, SITE + url[g.id][l]]], ld, body: `
<article class="in guide${g.check ? ' check' : ''}"><header class="head"><p class="crumbs"><a href="${to('home', l)}">${t('home')}</a> / <a href="${to('guides', l)}">${t('nav_guides')}</a></p><h1>${esc(a.title)}</h1><p class="meta">${t('by')}, ${t('updated').toLowerCase()} <time datetime="${dated(g.id)}">${day(l, dated(g.id))}</time>, ${t('mins').replace('{n}', Math.max(2, Math.round(words / 200)))}</p></header>
<div class="answer"><h2>${t('short')}</h2><p>${esc(answer)}</p></div>
<img class="pic" src="${BASE}${image}" alt="${esc(t('g_alts')[n])}" width="1200" height="630" decoding="async">
<nav class="toc" aria-label="${t('toc')}"><h2>${t('toc')}</h2><ol>${heads.map((h) => `<li><a href="#${h[1]}">${h[2]}</a></li>`).join('')}</ol></nav>
<div class="prose">${g.check ? `<div class="tools ${HIDE}" data-got="${esc(t('got'))}" data-dates="${esc(JSON.stringify({ locale: LANG[l].locale, list: t('day_list'), when: t('day_when'), past: t('day_past'), file: a.slug }))}"><p class="day"><label for="day">${t('day_h')}</label> <input type="date" id="day"></p><div id="dates" aria-live="polite" hidden><ul></ul><p class="tiny">${t('day_p')}</p><button type="button" class="btn small line" id="ics">${t('day_ics')}</button></div><p id="got"></p>${pdfs ? `<a class="btn small" href="${a.slug}.pdf" download>${t('pdf')}</a>` : ''}<button type="button" class="btn small line" id="print">${t('print')}</button><button type="button" class="btn small line" id="reset">${t('reset')}</button><p class="tiny">${t('tick_p')}</p></div>` : ''}${body}
<h2 id="faq">${t('faq_h')}</h2>${faqHtml(a.faq)}
<h2 id="sources">${t('sources')}</h2><p>${fill(l, t('src_p'))}</p><ul class="sources">${g.sources.map(([n, u]) => `<li><a href="${u}" rel="noopener">${esc(n)}</a></li>`).join('')}</ul></div></article>
<section class="in more"><h2>${t('more_h')}</h2>${cards(l, next)}</section>` });
    if (pdfs) fs.writeFileSync(path.join(OUT, url[g.id][l], `${a.slug}.pdf`), checklistPdf({ lang: l, title: a.short, day: t('pdf_day'), parts: tasks(a.body), link: SITE + url[g.id][l], foot: `${(SITE + url[g.id][l]).replace('https://', '')}  |  ${t('updated')} ${day(l)}` }));
  }
  page(l, 'about', { title: t('about').length <= 48 ? `${t('about')} | Bundlemove` : t('about'), desc: t('about_d'), crumbs: [[t('about'), SITE + url.about[l]]], ld: [{ '@type': 'AboutPage', name: t('about'), url: SITE + url.about[l], inLanguage: l, mainEntity: { '@id': `${SITE}#org` } }], body: `<div class="in head"><h1>${t('about')}</h1></div><div class="in prose">${md(l, t('about_b'))}</div>` });
  for (const k of ['imprint', 'privacy', 'access']) page(l, k, { title: `${t(k)} | Bundlemove`, desc: `${t(k)}: Bundlemove`, noindex: true, body: `<div class="in head"><h1>${t(k)}</h1></div><div class="in prose">${md(l, t(`${k}_b`))}</div>` });
  if (HUB) { page(l, 'terms', { title: `${t('terms')} | Bundlemove`, desc: `${t('terms')}: Bundlemove`, noindex: true, body: `<div class="in head"><h1>${t('terms')}</h1></div><div class="in prose">${md(l, t('terms_b'))}</div>` }); minePage(l); }
}
// An error page in every language; the .htaccess of each folder names its own.
for (const l of L) {
  const t = (k) => texts[l][k]; page(l, 'home', { file: `${LANG[l].home}404.html`, noindex: true, title: `${t('e404_h')} | Bundlemove`, desc: t('e404_p'), body: `<div class="in head"><h1>${t('e404_h')}</h1><p class="lead">${t('e404_p')}</p></div><div class="in">${cards(l, guides)}</div>` });
  if (LANG[l].home) fs.writeFileSync(path.join(OUT, LANG[l].home, '.htaccess'), `ErrorDocument 404 ${BASE}${LANG[l].home}404.html\n`);
}

// ---- for search engines and assistants
const out = (f, s) => fs.writeFileSync(path.join(OUT, f), s), ids = [...new Set(pages)];
// Bing and other search engines read this file to see that a notice of new pages really comes from us (scripts/indexnow.mjs). It is public.
out(`${INDEXNOW}.txt`, INDEXNOW);
// country.php would show a search engine the page for the town of its own computers; without it, it reads the general page.
// A crawler reads only the group with its own name, so the owner's rule on AI training stands in every group.
out('robots.txt', '# Search may use these pages. AI models may not be trained on them. See https://contentsignals.org\n\n' + ['*', 'Googlebot', 'Bingbot', 'GPTBot', 'OAI-SearchBot', 'ChatGPT-User', 'ClaudeBot', 'Claude-User', 'Claude-SearchBot', 'PerplexityBot', 'Google-Extended', 'Applebot-Extended'].map((a) => `User-agent: ${a}\nContent-Signal: search=yes, ai-train=no\nAllow: /\nDisallow: /country.php\n`).join('\n') + `\nSitemap: ${SITE}sitemap.xml\n`);
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">\n${ids.flatMap((id) => L.map((l) => `<url><loc>${SITE}${url[id][l]}</loc><lastmod>${dated(id)}</lastmod>${L.map((x) => `<xhtml:link rel="alternate" hreflang="${x}" href="${SITE}${url[id][x]}"/>`).join('')}${guides.some((g) => g.id === id) ? `<image:image><image:loc>${SITE}images/guide-${id}.png</image:loc></image:image>` : id === 'stories' ? stories.map((s) => `<image:image><image:loc>${SITE}images/story-${s.id}.webp</image:loc></image:image>`).join('') : ''}</url>`)).join('\n')}\n</urlset>\n`);
for (const l of L) out(`${LANG[l].home}feed.xml`, `<?xml version="1.0" encoding="UTF-8"?>\n<rss version="2.0"><channel><title>Bundlemove ${texts[l].nav_guides}</title><link>${SITE}${url.guides[l]}</link><description>${esc(texts[l].guides_desc)}</description><language>${l}</language>${guides.map((g) => `<item><title>${esc(g[l].title)}</title><link>${SITE}${url[g.id][l]}</link><guid>${SITE}${url[g.id][l]}</guid><pubDate>${new Date(CHECKED).toUTCString()}</pubDate><description>${esc(g[l].desc)}</description></item>`).join('')}${posts.map((p) => `<item><title>${esc(p[l].title)}</title><link>${SITE}${url[`post-${p.id}`][l]}</link><guid>${SITE}${url[`post-${p.id}`][l]}</guid><pubDate>${new Date(p.day).toUTCString()}</pubDate><description>${esc(p[l].desc)}</description></item>`).join('')}<item><title>${esc(WORDS[l].st_h1)}</title><link>${SITE}${url.stories[l]}</link><guid>${SITE}${url.stories[l]}</guid><pubDate>${new Date('2027-01-01').toUTCString()}</pubDate><description>${esc(WORDS[l].st_desc)}</description></item></channel></rss>\n`);
const raw = `https://raw.githubusercontent.com/${REPO}/main`;
const list = (l, some) => some.map((g) => `- [${g[l].title}](${SITE}${url[g.id][l]}): ${fill(l, g[l].answer)}`).join('\n');
const more = ['de', 'es', 'fr', 'ar'];
out('llms.txt', `# Bundlemove

> ${texts.en.desc}

Bundlemove is a free app for small moves and shared furniture transport, for people in every country. It works wherever a van can drive from one place to the other, and it is not limited to Germany or to any other country. People can use it today: the app finds moving companies nearby, writes the request and compares the prices movers name, and people send the request from their own mailbox. The app calculates no prices. They make the contract directly with the mover. Bundlemove is not a moving company and takes no bookings. It covers part loads, backloading, consolidated moves, groupage, mudanza compartida, Beiladung. It speaks English, German, Spanish, French and Arabic and runs on the user's own computer. It is free for non-commercial use, and its source code can be read on GitHub (PolyForm Noncommercial 1.0.0). The website also has a cost calculator. Its prices for Germany are guide prices. Its prices for other countries are rough calculations with World Bank price levels for ${PRICE_YEAR}, not market prices.${HUB ? '' : ' Matching the loads of different people is not available yet.'}

## About

- [${texts.en.nav_how}](${SITE}${url.how.en}): the three steps, when two moves fit, how the price is split, what stays private
- [${texts.en.about}](${SITE}${url.about.en}): who runs Bundlemove, where prices and facts come from, how to report a mistake

## Calculator

- [Moving cost calculator](${SITE}${url.calc.en}): volume in cubic metres or feet and a guide price in local money, for 245 countries and territories

## Countries

- [${texts.en.la_h1}](${SITE}${url.lands.en}): an example route, the distance and a rough price in local money for ${PRICED.length} countries and territories
${[...routes.map((r) => r.cc), 'DE'].map((cc) => { const r = landRow('en', PRICED.find((x) => x.cc === cc)); return `- ${r.name}: ${r.trip}, ${r.km}, ${r.price} for 3 m³ in a shared van`; }).join('\n')}

## Blog: one real move from Berlin to Cologne

- [${WORDS.en.st_h1}](${SITE}${url.stories.en}): ${WORDS.en.st_desc}
${posts.map((p) => `- [${p.en.title}](${SITE}${url[`post-${p.id}`].en}): ${p.en.desc}`).join('\n')}

## Guides for every country

${list('en', WIDE)}

## Guides for moving within Germany

${list('en', HERE)}

## German cities: guide prices, parking zone fees, bulky waste, low emission zones

- [${texts.en.ci_h1}](${SITE}${url.cities.en}): one table with ${TOWNS.length} cities
${TOWNS.map((c) => `- [${nameOf(c.town, 'en')}](${SITE}${url[c.id].en}): no-parking zone ${fee('en', c.park)}; bulky waste collection ${bulkyShort('en', c.bulky)}`).join('\n')}

## Routes between German cities: distance by road and guide price for 3 m³ in a shared van

${TRIPS.map((r) => { const [a, b] = r.ends, e = quote(3, a, b, WORLD); return `- [${nameOf(a, 'en')} to ${nameOf(b, 'en')}](${SITE}${url[r.id].en}): ${r.road.km} km, about €${e.low} to €${e.high}`; }).join('\n')}

${more.map((l) => `## ${LANG[l].name}\n\n- [${texts[l].la_h1}](${SITE}${url.lands[l]})\n- [${texts[l].ci_h1}](${SITE}${url.cities[l]})\n- [${texts[l].calc_h1}](${SITE}${url.calc[l]})\n${list(l, guides)}`).join('\n\n')}

## The app

- [README, English](${raw}/README.md)
- [README, German](${raw}/README.de.md)
${['es', 'fr', 'ar'].map((l) => `- [README, ${LANG[l].name}](${raw}/docs/README.${l}.md)`).join('\n')}
- [Help](${raw}/docs/troubleshooting.md): when something does not start
- [Privacy](${raw}/docs/privacy.md): what stays local and what is shared
- [Architecture](${raw}/docs/architecture.md)
- [Running the service](${raw}/docs/hub.md)
- [Agent guide](${raw}/AGENTS.md)

## Optional

- [Everything in one file](${SITE}llms-full.txt)
`);
const plain = (l, s) => fill(l, s).replace(/\]\((guide|page):(.+?)\)/g, (_, __, id) => `](${SITE}${url[id][l]})`);
out('llms-full.txt', [...L.flatMap((l) => guides.map((g) => `# ${g[l].title}\n\n${plain(l, g[l].answer)}\n${plain(l, g[l].body)}\n${g[l].faq.map(([q, a]) => `**${q}** ${a}`).join('\n\n')}\n\n${texts[l].sources}: ${g.sources.map(([n, u]) => `${n} ${u}`).join('; ')}`)), ...['README.md', 'README.de.md', 'docs/privacy.md', 'docs/architecture.md', 'docs/hub.md'].map(read)].join('\n\n---\n\n').replace(/<!--[\s\S]*?-->\n?/g, ''));
console.log(`${ids.length * L.length} pages for ${SITE} in ${path.relative(ROOT, OUT) || OUT}/${open.length ? `\nNot ready to go online. Missing in site/config.mjs: ${open.join(', ')}` : ''}`);
