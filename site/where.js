// Which country and which town a visitor is in. Only sums, no page and no network, so that tests/where.test.mjs can go through every country.
import { nameOf } from './estimate.js';
const RAD = Math.PI / 180, plain = (s) => s.normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase();
const shift = (zone) => new Intl.DateTimeFormat('en', { timeZone: zone, timeZoneName: 'longOffset' }).formatToParts().find((p) => p.type === 'timeZoneName').value;
/** The countries a browser's languages speak of: "de-AT" is Austria, "de" is Germany. American English says nothing, it is what computers everywhere come with. */
const spoken = (languages) => languages.map((l) => { try { return new Intl.Locale(l).maximize().region; } catch { return ''; } }).filter((r) => r && r !== 'US');
/** The countries that have this time zone. Kosovo shares the one of Serbia. */
export const clockOf = (zone, w) => (w.zones[zone] || '').split(' ').filter((c) => w.countries[c]);
/** The country, if clock and language agree on one. Then nobody needs the IP address for it. */
export const sure = (zone, languages, w) => { const c = clockOf(zone, w); return c.length === 1 && spoken(languages).includes(c[0]) ? c[0] : ''; };
/** Clock, language and IP address together. Windows calls the time in Doha "Riyadh" and the time in Zurich "Berlin" when its region is
    set to another country. So where the clocks of both countries show the same time, the address decides. Where they differ, the address
    belongs to a VPN or to a network abroad, and the clock decides. */
export function countryFor(zone, ip, languages, w) {
  const clock = clockOf(zone, w), net = w.countries[ip] ? ip : '', own = sure(zone, languages, w);
  if (own) return own; if (!clock.length || !net || clock.includes(net)) return net || clock[0] || '';
  try { const now = shift(zone); return Object.keys(w.zones).some((z) => clockOf(z, w).includes(net) && shift(z) === now) ? net : clock[0]; } catch { return clock[0]; }
}
/** The exact spot a device reports, more precisely than its town: { town, part, km }. The part is a district, from `parts` or because the
    list holds it as a place of its own, and only named when its centre is close: a neighbouring one would be wrong. */
export function spotAt(list, parts, lat, lon, big) {
  const far = (at) => Math.hypot((at[0] - lat) * 111, (at[1] - lon) * 111 * Math.cos(lat * RAD)), least = (l) => l.reduce((m, x) => { const d = far(x.at); return d < m[1] ? [x, d] : m; }, [null, Infinity]);
  const [next, km] = least(list), [part, d] = least(parts); if (!next) return null;
  if (part && d < CLOSE && d <= km) return { town: list[part.of], part, km: d };
  const town = townAt(list, lat, lon, big); return { town, part: town !== next && km < CLOSE ? next : null, km };
}
const CLOSE = 1.3;
/** The town moved to the exact spot. A town that is priced by its region keeps the place its price is worked out from. */
export const moved = (town, at) => ({ ...town, at, ...(town.at[0] === town.lat && town.at[1] === town.lon ? { lat: at[0], lon: at[1] } : {}) });
/** "Berlin-Kreuzberg" in German, "Kreuzberg, Berlin" elsewhere. "Dubai Marina" already says it all. */
export function placeName(town, part, lang) {
  const a = nameOf(town, lang), b = part && part !== town && nameOf(part, lang); if (!b || [a, town.n].some((x) => plain(x) === plain(b))) return a;
  if ([a, town.n].some((x) => plain(b).includes(plain(x)))) return lang === 'ar' && a !== town.n ? a : b;
  return lang === 'de' && !/\s/.test(a + b) ? `${a}-${b}` : `${b}${lang === 'ar' ? '،' : ','} ${a}`;
}
/** The town at a point, from a list with the largest first. Parts of a large city that the list holds as places of their own count as the city.
    `big` comes from bigOf(): a city of more than a million people reaches further than the places around it. */
export function townAt(list, lat, lon, big = {}) {
  const far = (t, y, x) => Math.hypot((t.at[0] - y) * 111, (t.at[1] - x) * 111 * Math.cos(y * RAD)), km = (t) => far(t, lat, lon);
  let i = -1, d = 30; list.forEach((t, k) => { const x = km(t); if (x < d) { d = x; i = k; } }); if (i < 0) return null;
  const giant = d > 2.5 && list.slice(0, big.giants || 0).find((t) => km(t) < 14 && (d > 5 || !big.apart?.includes(i))); if (giant) return giant;
  const words = ` ${plain(list[i].n)} `, city = list.slice(0, i).find((t) => words.includes(` ${plain(t.n)} `) && far(t, ...list[i].at) < 25); // "Bur Dubai" is Dubai
  return city || list.slice(0, Math.min(i, 20)).find((t) => km(t) < 4) || (d > 1 && i > 1000 && list.slice(0, 20).find((t) => km(t) < 14)) || list[i];
}
/** For the build: how many towns of a list, largest first with { pop, state, at }, are giants, and which large towns next to one lie in another state. Jersey City is not New York City. */
export function bigOf(list) {
  const giants = list.filter((t) => t.pop >= 1e6), apart = [];
  list.forEach((t, i) => { if (t.pop >= 1e5 && giants.some((g) => g !== t && g.state !== t.state && Math.hypot((g.at[0] - t.at[0]) * 111, (g.at[1] - t.at[1]) * 111 * Math.cos(t.at[0] * RAD)) < 20)) apart.push(i); });
  return giants.length ? { giants: giants.length, ...(apart.length ? { apart } : {}) } : {};
}
