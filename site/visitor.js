// Where the visitor is: what they chose here before, else the country of the IP address (looked up by country.php
// on our own server), else the time zone of the computer. Nothing is sent to anybody else.
import { recall } from './consent.js';
const base = document.documentElement.dataset.base;
/** The version the build gave this file goes along, so that a browser never mixes old data with new scripts. */
export const get = (f) => fetch(`${base}${f}${f.endsWith('.json') ? new URL(import.meta.url).search : ''}`).then((r) => { if (!r.ok) throw new Error(f); return r.json(); });
export const world = get('world.json');
export const visitor = (async () => {
  const w = await world, known = (c) => (w.countries[c] ? c : '');
  return known(recall('country')) || known((await get('country.php').catch(() => ({}))).country) || known(w.zones[Intl.DateTimeFormat().resolvedOptions().timeZone]) || document.documentElement.dataset.country;
})();
