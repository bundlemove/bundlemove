// Which country and which town a visitor is in. Only sums, no page and no network, so that tests/where.test.mjs can go through every country.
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
/** The town at a point, from a list with the largest first. Parts of a large city that the list holds as places of their own count as the city. */
export function townAt(list, lat, lon) {
  const far = (t, y, x) => Math.hypot((t.at[0] - y) * 111, (t.at[1] - x) * 111 * Math.cos(y * RAD)), km = (t) => far(t, lat, lon);
  let i = -1, d = 30; list.forEach((t, k) => { const x = km(t); if (x < d) { d = x; i = k; } }); if (i < 0) return null;
  const words = ` ${plain(list[i].n)} `, city = list.slice(0, i).find((t) => words.includes(` ${plain(t.n)} `) && far(t, ...list[i].at) < 25); // "Bur Dubai" is Dubai
  return city || list.slice(0, Math.min(i, 20)).find((t) => km(t) < 4) || (d > 1 && i > 1000 && list.slice(0, 20).find((t) => km(t) < 14)) || list[i];
}
