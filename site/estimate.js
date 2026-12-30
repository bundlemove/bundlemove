// The same price formula as src/move.mjs, for the calculator on the website. tests/site.test.mjs compares the two.
// a and b are places: { cc, lat, lon }. w is world.json: countries with currency, price level and land.
export const plain = (s) => String(s || '').normalize('NFD').replace(/\p{M}+/gu, '').toLowerCase().replace(/ß/g, 'ss').replace(/ة/g, 'ه').replace(/ى/g, 'ي').replace(/[^\p{L}\d]+/gu, ' ').trim();
export function tripKm(a, b, p) {
  const r = Math.PI / 180, h = Math.sin(((b.lat - a.lat) * r) / 2) ** 2 + Math.cos(a.lat * r) * Math.cos(b.lat * r) * Math.sin(((b.lon - a.lon) * r) / 2) ** 2;
  return Math.max(12, Math.round(2 * 6371 * Math.asin(Math.sqrt(h)) * p.road_factor));
}
const land = (a, w) => (a.cc === 'US' && a.lat < 23 && a.lon < -154 ? 'hawaii' : w.countries[a.cc].land);
export const drivable = (a, b, w) => land(a, w) === land(b, w);
export const customs = (a, b, w) => a.cc !== b.cc && !(w.countries[a.cc].eu && w.countries[b.cc].eu);
/** Steps of about five euros in the money of the country. */
function stepFor(factor) { const x = 5 * factor, ten = 10 ** Math.floor(Math.log10(x) + 1e-9); return [1, 2, 5, 10].map((n) => n * ten).sort((a, b) => Math.abs(Math.log(a / x)) - Math.abs(Math.log(b / x)))[0]; }
/** Null where no van can drive or where there are no figures for the country. */
export function estimate(m3, a, b, w) {
  const p = w.pricing, x = w.countries[a.cc], y = w.countries[b.cc], km = tripKm(a, b, p), rough = a.cc !== 'DE' || b.cc !== 'DE', levels = [x.level, y.level].filter(Boolean);
  const f = rough ? (x.fx && levels.length ? x.fx * (levels.reduce((s, n) => s + n, 0) / levels.length) : null) : 1;
  if (!f || !drivable(a, b, w)) return null;
  const mid = Math.max(p.minimum_eur, p.base_eur + p.base_per_km * Math.min(km, p.base_km_cap) + m3 * (p.per_m3_eur + p.per_m3_km_eur * km));
  const step = rough ? stepFor(f) : 5, to = (n) => Math.round((n * f) / step) * step, spread = rough ? p.spread_rough : p.spread;
  return { km, rough, cur: x.cur, low: Math.max(to(p.minimum_eur), to(mid * (1 - spread))), high: to(mid * (1 + spread)), own: to(mid * p.dedicated_multiplier) };
}
/** The trip the calculator starts with: the largest town, and the next one a van can reach that is worth sharing for. */
export function start(towns, cc, w) {
  const a = { ...towns[0], cc }, far = towns.slice(1).map((t) => ({ ...t, cc })).filter((t) => drivable(a, t, w));
  return [a, far.find((t) => tripKm(a, t, w.pricing) >= 120) || far.sort((x, y) => tripKm(a, y, w.pricing) - tripKm(a, x, w.pricing))[0] || a];
}

// ---- how figures are written: language of the page, habits of the country
/** The habits of the country only where it speaks the language: English about Germany is written 2.4, not 2,4. */
export const localeOf = (lang, cc) => `${new Intl.Locale('und', { region: cc }).maximize().language === lang ? `${lang}-${cc}` : { en: 'en-GB', de: 'de-DE', es: 'es-ES', fr: 'fr-FR', ar: 'ar-EG' }[lang]}${lang === 'ar' ? '-u-nu-latn' : ''}`;
export function writer(lang, cc, w, words) {
  const loc = localeOf(lang, cc), c = w.countries[cc] || {}, nr = (n, d) => n.toLocaleString(loc, { maximumFractionDigits: d });
  const cash = (n, cur) => n.toLocaleString(loc, { style: 'currency', currency: cur, minimumFractionDigits: 0, maximumFractionDigits: 0 });
  return {
    space: (m3) => (c.ft ? `${nr(m3 * 35.3147, 0)} ${words.ft3}` : `${nr(m3, 1)} ${words.m3}`),
    way: (km) => (c.mi ? `${nr(km * 0.621371, 0)} ${words.mi}` : `${nr(km, 0)} ${words.km}`),
    cash, range: (e) => (e.low === e.high ? cash(e.low, e.cur) : `${cash(e.low, e.cur)} ${words.upto} ${cash(e.high, e.cur)}`),
  };
}
/** A town as it stands in places/<cc>.json: [English name, latitude, longitude, region, names in other languages, where it really is].
    Prices in Germany count from the middle of a postal region, as in the app; the last part says where the town lies. */
export const townOf = ([n, lat, lon, adm, more, at]) => ({ n, lat, lon, adm, more: more || undefined, at: at || [lat, lon] });
export const nameOf = (t, lang) => t.more?.[lang] || t.n;
