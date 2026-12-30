// Where the visitor is. The country: what they chose here before, else the one of the computer's time zone, else the one of
// the IP address. The town: what they chose here before, else a guess from the IP address. country.php looks addresses up on
// our own server; nobody else is asked. The time zone comes first because it is set where people live: an address can be
// registered in another country. robots.txt keeps crawlers from country.php, so they read the page without a town.
import { recall, remember } from './consent.js';
import { townOf } from './estimate.js';
const base = document.documentElement.dataset.base;
/** The version the build gave this file goes along, so that a browser never mixes old data with new scripts. */
export const get = (f) => fetch(`${base}${f}${f.endsWith('.json') ? new URL(import.meta.url).search : ''}`).then((r) => { if (!r.ok) throw new Error(f); return r.json(); });
export const world = get('world.json');
const files = {};
/** The towns of a country, largest first. */
export const places = (cc) => (files[cc] ??= get(`places/${cc.toLowerCase()}.json`).then((l) => l.map((t) => ({ ...townOf(t), cc }))));

/** The town at a point. Parts of a large city that the list holds as places of their own count as the city. */
export function townAt(list, lat, lon) {
  const km = (t) => Math.hypot((t.at[0] - lat) * 111, (t.at[1] - lon) * 111 * Math.cos((lat * Math.PI) / 180));
  let i = -1, d = 30; list.forEach((t, k) => { const x = km(t); if (x < d) { d = x; i = k; } }); if (i < 0) return null;
  return (d > 1 && i > 1000 && list.slice(0, 20).find((t) => km(t) < 14)) || list[i];
}
let now = null;
/** { cc, town, how }: how is "guess", "kept" or "chosen". */
export const here = () => now;
export function settle(cc, town, how) { now = { cc, town, how }; document.dispatchEvent(new CustomEvent('town', { detail: now })); }
/** The visitor chooses, on the map or in the field for the town. */
export function choose(cc, town = null) { remember('country', cc); remember('town', town?.n || null); settle(cc, town, 'chosen'); }

const server = get('country.php').catch(() => ({}));
export const visitor = (async () => {
  const w = await world, known = (c) => (w.countries[c] ? c : '');
  return known(recall('country')) || known(w.zones[Intl.DateTimeFormat().resolvedOptions().timeZone]) || known((await server).country) || document.documentElement.dataset.country;
})();
(async () => {
  const cc = await visitor; if (now) return; settle(cc, null, 'guess');
  const mine = now, kept = recall('town'), list = await places(cc).catch(() => []);
  let town = kept && list.find((t) => t.n === kept); const how = town ? 'kept' : 'guess';
  if (!town) { const { country, at } = await server; if (country === cc && at) town = townAt(list, ...at); }
  if (town && now === mine) settle(cc, town, how);
})();
