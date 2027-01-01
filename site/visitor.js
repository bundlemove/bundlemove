// Where the visitor is. The country: what they chose here before, else what time zone, language and IP address say together, see where.js. The town: a guess from the IP address. country.php looks addresses up on
// our own server; nobody else is asked. The device's own location comes before all of it: the page asks for it when it opens, and the browser asks the person. robots.txt keeps crawlers from country.php, so they read the page without a town.
import { recall, remember } from './consent.js';
import { townOf } from './estimate.js';
import { countryFor, clockOf, sure, townAt, spotAt } from './where.js';
const base = document.documentElement.dataset.base;
/** The version the build gave this file goes along, so that a browser never mixes old data with new scripts. */
export const get = (f) => fetch(`${base}${f}${f.endsWith('.json') ? new URL(import.meta.url).search : ''}`).then((r) => { if (!r.ok) throw new Error(f); return r.json(); });
export const world = get('world.json');
const files = {};
/** The towns of a country, largest first. */
export const places = (cc) => (files[cc] ??= get(`places/${cc.toLowerCase()}.json`).then((l) => l.map((t, i) => ({ ...townOf(t), cc, i }))));

/** The districts of a country, only loaded once a device has said where it is. */
const districts = async (cc) => ((await world).parts.includes(cc) ? (await get(`parts/${cc.toLowerCase()}.json`)).map(([n, ar, lat, lon, of]) => ({ n, more: ar ? { ar } : undefined, at: [lat, lon], of })) : []);

let now = null;
/** { cc, town, how }, after a yes to the device's location also { part, at }: the district and the spot. how: how is "guess", "device", "chosen", or "typed" for a town entered in the calculator, which then keeps what it shows. */
export const here = () => now;
export function settle(cc, town, how, more) { now = { cc, town, how, ...more }; document.dispatchEvent(new CustomEvent('town', { detail: now })); }
/** The visitor chooses another country below the map. */
export function choose(cc) { remember('country', cc); remember('town', null); settle(cc, null, 'chosen'); }
/** A town entered as the start in the calculator. The browser remembers it if it may. */
export function live(cc, town) { remember('country', cc); remember('town', town.n); settle(cc, town, 'typed'); }

/** `refused`: the lookup did not answer. That is a search engine, which robots.txt keeps away from it, or a copy of this page without the lookup. */
const server = get('country.php').catch(() => ({ refused: true })), zone = Intl.DateTimeFormat().resolvedOptions().timeZone;
/** The place the device reports, or null after a no or when it is off by more than 25 km. "exact" is within one kilometre. The coordinates stay in the browser and are not kept. */
const device = new Promise((ok) => { if (navigator.geolocation) navigator.geolocation.getCurrentPosition(({ coords: c }) => ok(c.accuracy < 25000 ? { at: [c.latitude, c.longitude], exact: c.accuracy <= 1000 } : null), () => ok(null), { timeout: 15000, maximumAge: 600000 }); else ok(null); });
/** Whether the browser may answer without asking. Then the page waits for it a moment instead of showing another town first. */
const allowed = navigator.permissions ? navigator.permissions.query({ name: 'geolocation' }).then((p) => p.state === 'granted', () => false) : Promise.resolve(false);
export const visitor = (async () => {
  const w = await world, known = (c) => (w.countries[c] ? c : '');
  const slow = new Promise((r) => { setTimeout(r, 2500, {}); });
  const chosen = known(recall('country')) || sure(zone, navigator.languages, w); if (chosen) return chosen;
  // A search engine's own clock says nothing about its readers: Google reads every page with the clock of California. It keeps the example country of the page.
  const { country, refused } = await Promise.race([server, slow]);
  return (!refused && countryFor(zone, country, navigator.languages, w)) || document.documentElement.dataset.country;
})();
const said = () => now && ['chosen', 'typed'].includes(now.how);
/** Done when the device's place is on the page, or at once after a no. */
const placed = (async () => {
  const spot = await device; if (!spot) return; const { at, exact } = spot, w = await world, found = [];
  // Near a border the nearest place decides, not the country the clock was set in.
  for (const cc of new Set([await visitor, ...clockOf(zone, w), (await server).country])) if (w.countries[cc]) {
    const s = spotAt(await places(cc).catch(() => []), exact ? await districts(cc).catch(() => []) : [], ...at, w.countries[cc]); if (s) found.push({ cc, ...s });
  }
  // Without a town within 30 km the page speaks of the country only.
  const best = found.sort((a, b) => a.km - b.km)[0]; if (best && best.km < 800 && !said()) settle(best.cc, best.town, 'device', { part: exact && best.part, at });
})().catch(() => {});
(async () => {
  const cc = await visitor; if (await allowed) await Promise.race([placed, new Promise((r) => { setTimeout(r, 2500); })]);
  if (now) return; settle(cc, null, 'guess');
  const mine = now, kept = recall('town') && (await places(cc).catch(() => [])).find((t) => t.n === recall('town'));
  if (kept) { if (now === mine) settle(cc, kept, 'guess'); return; }
  const { country, at } = await server; if (country !== cc || !at) return;
  const town = townAt(await places(cc).catch(() => []), ...at, (await world).countries[cc]); if (town && now === mine) settle(cc, town, 'guess');
})();
