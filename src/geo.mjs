// Where a load starts and ends. An area is either the first digits of a German postal code ("104")
// or the whole code, or a town from places.mjs ("FR2996944"). A mover needs the postal code and the town to name a
// price that holds. Passers-by do not: the public map gets `coarse`.
import { regions, cities, pricing } from './core.mjs';
import { town, widen, named, countries, countryOf, countryName, away, label, plain } from './places.mjs';

const isDigits = (a) => /^\d{2,5}$/.test(a);
export function regionOf(area) {
  const a = String(area || '');
  if (isDigits(a)) return regions[a.slice(0, 2)] || null;
  return town(a);
}
export const isArea = (area) => !!regionOf(area);
export const countryAt = (area) => (isDigits(String(area || '')) ? 'DE' : /^[A-Z]{2}\d/.test(area || '') ? area.slice(0, 2) : '');
export const areaOfCity = (name) => cities[String(name || '').trim().toLowerCase()] || null;
/** Germany keeps its postal regions: a German town becomes the region it lies in. */
const german = (p) => Object.entries(regions).map(([k, r]) => [away(p, r), k]).sort((a, b) => a[0] - b[0])[0][1];
export const areaOf = (p) => (p.cc === 'DE' ? areaOfCity(p.name) || german(p) : p.area);
/** What anybody may see: three digits in Germany, elsewhere a town of 50,000 people or more where there is one. */
export const coarse = (area) => { const a = String(area || ''); if (isDigits(a)) return a.slice(0, 3); const p = town(a); return p ? widen(p).area : ''; };

/** "10437", "Lyon", "75011 Paris", "Springfield, IL", "Tunis, Tunisia". `country` is what was chosen next to it, `home` where the person lives. */
export function findArea(text, { country = '', home = '' } = {}) {
  // Cut short and with single spaces: the patterns below would take seconds for an address of 40,000 spaces.
  let s = ['string', 'number'].includes(typeof text) ? String(text).slice(0, 200).replace(/\s+/g, ' ').trim() : '', cc = countries[country] ? country : '';
  if (!s) return '';
  if (isArea(s) && (!isDigits(s) || !cc || cc === 'DE')) return s;
  const parts = s.split(/\s*[,،]\s*|\s+\((?=[^)]*\)$)/).map((x) => x.replace(/\)$/, '')); let state = '';
  while (parts.length > 1) {
    const last = parts.at(-1).replace(/\s+\d{5}(-\d{4})?$/, ''), us = /^[A-Z]{2}$/.test(last) && (cc || home) !== 'DE' && named(parts[0].replace(/^\d+\s+/, ''), { country: 'US' }).some((p) => p.adm === last);
    if (us && (!cc || cc === 'US')) { cc = 'US'; state = last; } else { const c = countryOf(last); if (!c && !/^\d*$/.test(last)) break; if (c) cc = c; }
    parts.pop();
  }
  s = parts.join(' ');
  const zip = /(?:^|\s)(\d{5})(?=\s|$)/.exec(s)?.[1];
  const name = s.replace(/^(?:[A-Z]{1,2}-)?\d[\d\s-]*\s+|\s+\d[\d\s-]*$/g, '').trim();
  if ((!cc || cc === 'DE') && areaOfCity(name)) return zip && isArea(zip) ? zip : areaOfCity(name);
  const look = (n) => (/^\d*$/.test(n) ? [] : named(n, { country: cc, home }).filter((p) => !state || p.adm === state));
  let hits = look(name);
  if (!hits.length) hits = look(name.split(/\s+/).filter((w) => !/\d/.test(w)).join(' ')); // "SW1A 1AA London"
  if (hits[0]) return hits[0].cc === 'DE' && zip && isArea(zip) ? zip : areaOf(hits[0]);
  return zip && (!cc || cc === 'DE') && isArea(zip) ? zip : '';
}

/** The German town somebody named next to a postal code or instead of one, as a place from the list, so that no other text gets through. Only one that lies near the code. */
export function townOf(text, area) {
  const r = regionOf(area); if (countryAt(area) !== 'DE' || !r) return '';
  const s = typeof text === 'string' ? text.slice(0, 200) : '', p = /^DE\d+$/.test(s) ? town(s) : named(s.split(',')[0].replace(/\d+/g, ' ').replace(/\s+/g, ' ').trim(), { country: 'DE' }).find((x) => away(x, r) < 100);
  return p && away(p, r) < 100 ? p.area : '';
}

const own = {};
/** The name of an area in the language of the reader: "Munich" for "München". */
export function areaName(area, lang) {
  const r = regionOf(area); if (!r) return '';
  if (r.area) return label(r, lang);
  if (!(r.name in own)) own[r.name] = named(r.name, { country: 'DE' }).find((p) => away(p, r) < 80) || null;
  return own[r.name] && lang !== 'de' ? label(own[r.name], lang) : r.name;
}
/** The name of one end of a move: the town somebody named, or the region its postal code lies in. */
export const endName = (e, lang) => (e.town && town(e.town) ? label(town(e.town), lang) : areaName(e.area, lang));
const AROUND = { de: 'Region', en: 'area of', es: 'zona de', fr: 'région de', ar: 'منطقة' };
/** One end of a move as a mover reads it: "15711 Königs Wusterhausen", "Lyon, Frankreich". A code without a town names only the region, because the list has no town for each code. */
export function placeText(e, lang) {
  const cc = countryAt(e.area), name = endName(e, lang); if (cc !== 'DE') return `${name}, ${countryName(cc, lang)}`;
  return e.area.length === 5 ? (e.town ? `${e.area} ${name}` : `${e.area} (${AROUND[lang] || AROUND.en} ${name})`) : e.town ? name : `${e.area.padEnd(5, 'x')} ${name}`;
}

const LOCAL_KM = 12;   // a move inside one region
const HOP_KM = 3;      // two addresses in the same region

export function km(a, b) {
  const p = regionOf(a), q = regionOf(b);
  return p && q ? away(p, q) * pricing.road_factor : null;
}
export const hop = (a, b) => Math.max(HOP_KM, km(a, b));
export const tripKm = (a, b) => { const d = km(a, b); return d === null ? null : Math.max(LOCAL_KM, Math.round(d)); };

const landOf = (area) => { const cc = countryAt(area), p = regionOf(area); return cc === 'US' && p.lat < 23 && p.lon < -154 ? 'hawaii' : countries[cc].land; };
/** Can a van do it, ferries included? Berlin to New York goes by ship or plane. */
export const drivable = (a, b) => landOf(a) === landOf(b);
/** Goods inside the European Union need no customs papers. */
export const customs = (a, b) => { const x = countryAt(a), y = countryAt(b); return x !== y && !(countries[x].eu && countries[y].eu); };
export const currency = (area) => countries[countryAt(area)]?.cur || 'EUR';
/** The language movers there most likely read, of the five this app has. */
export const talk = (area) => countries[countryAt(area)]?.talk || 'en';
/** What a German price becomes there: how many units of local money for one euro of it. Null where there are no figures. */
export function priceFactor(a, b) {
  const x = countries[countryAt(a)], y = countries[countryAt(b)], levels = [x.level, y.level].filter(Boolean);
  return x.fx && levels.length ? x.fx * (levels.reduce((s, n) => s + n, 0) / levels.length) : null;
}
export { plain };
