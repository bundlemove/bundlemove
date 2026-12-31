// Where the visitor is. The country: what they chose here before, else the one of the computer's time zone, else the one of
// the IP address. The town: a guess from the IP address. country.php looks addresses up on
// our own server; nobody else is asked. The time zone comes first because it is set where people live: an address can be
// registered in another country. The device's own location comes before all of it: the page asks for it when it opens, and the browser asks the person. robots.txt keeps crawlers from country.php, so they read the page without a town.
import { recall, remember } from './consent.js';
import { townOf } from './estimate.js';
const base = document.documentElement.dataset.base;
/** The version the build gave this file goes along, so that a browser never mixes old data with new scripts. */
export const get = (f) => fetch(`${base}${f}${f.endsWith('.json') ? new URL(import.meta.url).search : ''}`).then((r) => { if (!r.ok) throw new Error(f); return r.json(); });
export const world = get('world.json');
const files = {};
/** The towns of a country, largest first. */
export const places = (cc) => (files[cc] ??= get(`places/${cc.toLowerCase()}.json`).then((l) => l.map((t, i) => ({ ...townOf(t), cc, i }))));

/** The town at a point. Parts of a large city that the list holds as places of their own count as the city. */
export function townAt(list, lat, lon) {
  const km = (t) => Math.hypot((t.at[0] - lat) * 111, (t.at[1] - lon) * 111 * Math.cos((lat * Math.PI) / 180));
  let i = -1, d = 30; list.forEach((t, k) => { const x = km(t); if (x < d) { d = x; i = k; } }); if (i < 0) return null;
  return (d > 1 && i > 1000 && list.slice(0, 20).find((t) => km(t) < 14)) || list[i];
}
let now = null;
/** { cc, town, how }: how is "guess", "device", "chosen", or "typed" for a town entered in the calculator, which then keeps what it shows. */
export const here = () => now;
export function settle(cc, town, how) { now = { cc, town, how }; document.dispatchEvent(new CustomEvent('town', { detail: now })); }
/** The visitor chooses another country below the map. */
export function choose(cc) { remember('country', cc); remember('town', null); settle(cc, null, 'chosen'); }
/** A town entered as the start in the calculator. The browser remembers it if it may. */
export function live(cc, town) { remember('country', cc); remember('town', town.n); settle(cc, town, 'typed'); }

const server = get('country.php').catch(() => ({})), zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
/** The place the device reports, or null after a no. The coordinates stay in the browser and are not kept. */
const device = new Promise((ok) => { if (navigator.geolocation) navigator.geolocation.getCurrentPosition(({ coords: c }) => ok([c.latitude, c.longitude]), () => ok(null), { timeout: 15000, maximumAge: 600000 }); else ok(null); });
/** Whether the browser may answer without asking. Then the page waits for it a moment instead of showing another town first. */
const allowed = navigator.permissions ? navigator.permissions.query({ name: 'geolocation' }).then((p) => p.state === 'granted', () => false) : Promise.resolve(false);
export const visitor = (async () => {
  const w = await world, known = (c) => (w.countries[c] ? c : '');
  return known(recall('country')) || known(w.zones[zone]) || known((await server).country) || document.documentElement.dataset.country;
})();
const said = () => now && ['chosen', 'typed'].includes(now.how);
(async () => {
  const spot = await device; if (!spot) return; const w = await world;
  for (const cc of new Set([w.zones[zone], (await server).country, await visitor])) { const town = w.countries[cc] && townAt(await places(cc).catch(() => []), ...spot); if (town) { if (!said()) settle(cc, town, 'device'); return; } }
})();
(async () => {
  const cc = await visitor; if (await allowed) await Promise.race([device, new Promise((r) => { setTimeout(r, 2500); })]);
  if (now) return; settle(cc, null, 'guess');
  const mine = now, kept = recall('town') && (await places(cc).catch(() => [])).find((t) => t.n === recall('town'));
  if (kept) { if (now === mine) settle(cc, kept, 'guess'); return; }
  const { country, at } = await server; if (country !== cc || !at) return;
  const town = townAt(await places(cc).catch(() => []), ...at); if (town && now === mine) settle(cc, town, 'guess');
})();
