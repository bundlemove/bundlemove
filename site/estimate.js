// The same price formula as src/move.mjs, for the calculator on the website. tests/site.test.mjs compares the two.
export function tripKm(a, b, p) {
  const r = Math.PI / 180, h = Math.sin(((b[0] - a[0]) * r) / 2) ** 2 + Math.cos(a[0] * r) * Math.cos(b[0] * r) * Math.sin(((b[1] - a[1]) * r) / 2) ** 2;
  return Math.max(12, Math.round(2 * 6371 * Math.asin(Math.sqrt(h)) * p.road_factor));
}
export function estimate(m3, km, p) {
  const five = (n) => Math.round(n / 5) * 5;
  const mid = Math.max(p.minimum_eur, p.base_eur + p.base_per_km * Math.min(km, p.base_km_cap) + m3 * (p.per_m3_eur + p.per_m3_km_eur * km));
  return { low: Math.max(p.minimum_eur, five(mid * (1 - p.spread))), high: five(mid * (1 + p.spread)), own: five(mid * p.dedicated_multiplier) };
}
