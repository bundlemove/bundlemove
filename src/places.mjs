// Towns and countries of the world, on this computer. 65,000 towns with more than 5,000 people from GeoNames
// (geonames.org, CC BY 4.0); prices and exchange rates from the World Bank (CC BY 4.0). Nothing is looked up online.
import fs from 'node:fs';
import path from 'node:path';
import { gunzipSync } from 'node:zlib';
import { ROOT } from './core.mjs';

export const { countries, zones, year: PRICE_YEAR } = JSON.parse(fs.readFileSync(path.join(ROOT, 'reference/countries.json'), 'utf8'));
export const PLACE_LANGS = ['de', 'en', 'es', 'fr', 'ar'];
/** One way to write a name: no accents, no capitals, no hyphens, one form of the Arabic letters people mix up. */
export const plain = (s) => String(s || '').normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase().replace(/ß/g, 'ss').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^\p{L}\d]+/gu, ' ').trim();

let list, byId, byName;
/** Largest town first. Read when it is first needed, because a German move never needs it. */
export function towns() {
  if (list) return list;
  list = gunzipSync(fs.readFileSync(path.join(ROOT, 'reference/places.tsv.gz'))).toString('utf8').split('\n').map((l) => {
    const [id, cc, name, adm, lat, lon, pop, own, more] = l.split('\t');
    return { area: cc + id, cc, name, adm, lat: +lat, lon: +lon, pop: +pop, own, more };
  });
  byId = new Map(list.map((p) => [p.area, p]));
  return list;
}
const forms = (p) => (p.keys ??= [...new Set([p.name, ...p.own.split('|'), ...p.more.split('|')].filter(Boolean).map(plain))].filter(Boolean));
function names() {
  if (byName) return byName;
  byName = new Map();
  for (const p of towns()) for (const k of forms(p)) (byName.get(k) || byName.set(k, []).get(k)).push(p);
  return byName;
}
export const PLACE_ID = /^[A-Z]{2}\d{3,9}$/;
export const town = (area) => (PLACE_ID.test(area) ? (towns(), byId.get(area) || null) : null);
export const label = (p, lang) => (p.own && p.own.split('|')[PLACE_LANGS.indexOf(lang)]) || p.name;

const display = {};
export const countryName = (cc, lang = 'en') => (display[lang] ??= new Intl.DisplayNames([lang], { type: 'region' })).of(cc);
let lands;
/** "Frankreich", "France", "USA", "UK" or "FR" as FR, US, GB. */
export function countryOf(text) {
  if (!lands) {
    lands = new Map(Object.entries({ usa: 'US', 'u s a': 'US', us: 'US', 'u s': 'US', america: 'US', amerika: 'US', uk: 'GB', 'u k': 'GB', england: 'GB', scotland: 'GB', schottland: 'GB', wales: 'GB', 'great britain': 'GB', grossbritannien: 'GB', holland: 'NL', 'czech republic': 'CZ', turkey: 'TR', uae: 'AE' }));
    for (const cc of Object.keys(countries)) for (const l of PLACE_LANGS) { const k = plain(countryName(cc, l)); if (!lands.has(k)) lands.set(k, cc); }
  }
  const k = plain(text);
  return lands.get(k) || (/^[A-Z]{2}$/.test(String(text).trim()) && countries[text.trim()] ? text.trim() : null);
}

/** Every town with this name, the most likely first: the country that was said, then home, then size. */
export function named(name, { country, home } = {}) {
  const all = (names().get(plain(name)) || []).filter((p) => !country || p.cc === country), w = (p) => (p.pop + 1000) * (p.cc === home ? 20 : 1) * (plain(p.name) === plain(name) ? 3 : 1) * (p.name === name && /[^\x00-\x7f]/.test(name) ? 20 : 1); // "Mâcon" is not Macon
  return [...all].sort((a, b) => w(b) - w(a));
}
/** For the list under the field while someone types. */
export function suggest(q, { country, lang = 'en', max = 8 } = {}) {
  const k = plain(q); if (k.length < 2) return [];
  const exact = [], start = [];
  for (const p of towns()) {
    if (country && p.cc !== country) continue;
    const f = forms(p); if (f.includes(k)) exact.push(p); else if (start.length < max && f.some((x) => x.startsWith(k))) start.push(p);
    if (exact.length >= max) break;
  }
  const hits = [...exact, ...start].slice(0, max), twins = (p) => hits.some((x) => x !== p && x.cc === p.cc && label(x, lang) === label(p, lang));
  return hits.map((p) => ({ area: p.area, name: label(p, lang), cc: p.cc, near: twins(p) ? hint(p, lang) : '' }));
}
export function away(a, b) {
  const r = Math.PI / 180, h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h));
}
const nearest = (p, pop, km) => { let best = null, d = km; for (const x of towns()) { if (x.pop < pop) break; if (x === p || Math.abs(x.lat - p.lat) > km / 100 || x.cc !== p.cc) continue; const y = away(p, x); if (y < d) { d = y; best = x; } } return best; };
/** Two towns of one name in one country are told apart by the state in the USA, elsewhere by a larger town near them. */
const hint = (p, lang) => (p.cc === 'US' ? p.adm : label(nearest(p, 100_000, 400) || p, lang));
const wide = new Map();
/** A small town says too much about who lives there. In its place stands the next town of at least 50,000 people within 30 km. */
export function widen(p) {
  if (p.pop >= 50_000) return p;
  if (!wide.has(p.area)) wide.set(p.area, nearest(p, 50_000, 30) || p);
  return wide.get(p.area);
}
