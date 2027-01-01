// The guide prices on the website: the calculator, the guides and the tables. The app has no such figures,
// there a price is what a mover has named. site/estimate.js does the same sums in the browser; a test compares the two.
import { pricing } from '../src/core.mjs';
import { tripKm, drivable, currency, priceFactor, countryAt } from '../src/geo.mjs';
import { volume, weight } from '../src/move.mjs';

/** Round figures in any currency: steps of 5 euros in Germany, of 5 dollars, 10 dinars or 5,000 rupiah elsewhere. */
function stepFor(factor) { const x = 5 * factor, ten = 10 ** Math.floor(Math.log10(x) + 1e-9); return [1, 2, 5, 10].map((n) => n * ten).sort((a, b) => Math.abs(Math.log(a / x)) - Math.abs(Math.log(b / x)))[0]; }

/** In Germany from checked guide prices. Everywhere else the same sum, moved to the price level and currency of the country: `rough`. */
export function estimate(m) {
  const v = volume(m), d = tripKm(m.from.area, m.to.area);
  if (!v || !d) return null;
  const p = pricing, mid = weight(m);
  const rough = countryAt(m.from.area) !== 'DE' || countryAt(m.to.area) !== 'DE', f = rough ? priceFactor(m.from.area, m.to.area) : 1;
  const base = { km: d, volume: v, large: v > p.small_load_max_m3, rough, cur: currency(m.from.area) };
  if (!f || !drivable(m.from.area, m.to.area)) return null;
  const step = rough ? stepFor(f) : 5, to = (n) => Math.round((n * f) / step) * step, spread = rough ? p.spread_rough : p.spread;
  return { ...base, mid: to(mid), low: Math.max(to(p.minimum_eur), to(mid * (1 - spread))), high: to(mid * (1 + spread)), dedicated: to(mid * p.dedicated_multiplier) };
}
