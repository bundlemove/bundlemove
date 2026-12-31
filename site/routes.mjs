// The routes with a page of their own, most searched first (Germany, DataForSEO, December 2026), and which routes a city page lists.
// Both directions share one page. Distances, driving times and motorways: roads.json, written by scripts/roads.mjs.
export const ROUTES = [['Berlin', 'Hamburg'], ['Berlin', 'München'], ['Berlin', 'Köln'], ['Berlin', 'Frankfurt'], ['Hamburg', 'München'], ['Berlin', 'Stuttgart'], ['Berlin', 'Düsseldorf'], ['Berlin', 'Leipzig'], ['Hamburg', 'Köln'], ['Köln', 'München']];
/** The name of a pair of towns in roads.json, the same in both directions. */
export const pair = (a, b) => [a, b].sort((x, y) => (x < y ? -1 : 1)).join('|');
/** Large cities at least 120 km away, and none next to another one. */
export function endsOf(a, towns, km) { const ends = []; for (const b of towns) if (ends.length < 5 && b !== a && km(a, b) >= 120 && ends.every((x) => km(x, b) > 90)) ends.push(b); return ends; }
