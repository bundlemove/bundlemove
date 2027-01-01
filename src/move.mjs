// The move itself. `cleanMove` is the only way data gets in and `toBrief` the
// only way it gets out: both are allowlists, so a field nobody listed is dropped.
import { AppError, catalog, itemById, pricing, round, isDate, daysBetween, localDay, MOVE_ID } from './core.mjs';
import { regionOf, tripKm, areaOf, townOf, findArea, drivable, customs, currency, priceFactor, countryAt } from './geo.mjs';
import { town as place, label } from './places.mjs';
import { scrub } from './scrub.mjs';

export const BUILDINGS = ['front', 'back', 'side', 'house'];
export const LIFTS = ['unknown', 'none', 'small', 'medium', 'large'];
export const SLOTS = ['any', 'morning', 'midday', 'evening'];
export const SPECIAL = ['over80', 'piano', 'sbs_fridge', 'glass'];
export const SERVICES = ['pack', 'unpack', 'dismantle', 'reassemble', 'storage', 'disposal', 'paint', 'clean', 'kitchen'];
export const LANGUAGES = ['de', 'en', 'ar', 'es', 'fr'];
export const MAX_WINDOW_DAYS = 14;
/** So far ahead a move can be planned. Without a limit, a request for the year 9999 would never be deleted. */
export const MAX_AHEAD_DAYS = 366;

const pick = (v, list, fallback) => (list.includes(v) ? v : fallback);
const plain = (v) => (['string', 'number'].includes(typeof v) ? v : ''), dict = (v) => (v && typeof v === 'object' ? v : {}), many = (v) => (Array.isArray(v) ? v : []);
const int = (v, max) => { const n = Math.floor(Number(plain(v))); return Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0; };
// Cleaned before it is cut to length: half an email address would not be recognised.
const text = (v, max) => scrub(String(plain(v)).slice(0, max * 4).replace(/[\u0000-\u001f\u007f]+/g, ' ')).trim().slice(0, max).trim();

function cleanEnd(input) {
  const e = dict(input);
  // `country` only helps to read what was typed; the area itself says which country it is in.
  const found = findArea(e.area, { country: e.country }), area = /^DE\d/.test(found) ? areaOf(place(found)) : found;
  const town = townOf(/^DE\d/.test(found) ? found : e.area, area) || townOf(e.town, area);
  return {
    area,
    ...(town ? { town } : {}),
    region: town ? label(place(town), 'de') : area ? regionOf(area).name : '',
    floor: e.floor === null || e.floor === undefined || e.floor === '' ? null : Math.max(-1, Math.min(6, Math.trunc(Number(plain(e.floor))) || 0)),
    building: pick(e.building, BUILDINGS, ''),
    lift: pick(e.lift, LIFTS, 'unknown'),
    carry_m: int(e.carry_m, 200),
    parking: e.parking === true,
  };
}

function cleanItem(input) {
  const i = dict(input);
  const known = itemById.get(i.id);
  const qty = int(i.qty ?? 1, 99);
  if (!qty) return null;
  if (known) return { id: known.id, qty };
  const name = text(i.name, 60);
  if (!name) return null;
  const dims = ['w', 'd', 'h'].map((k) => int(i[k], 600));
  return { name, qty, w: dims[0], d: dims[1], h: dims[2] };
}

export function cleanMove(input) {
  const m = dict(input);
  const from = isDate(m.date_from) ? m.date_from : '';
  let to = isDate(m.date_to) ? m.date_to : from;
  if (from && to < from) to = from;
  const merged = new Map();
  for (const raw of Array.isArray(m.items) ? m.items.slice(0, 100) : []) {
    const it = cleanItem(raw);
    if (!it) continue;
    const key = it.id || `${it.name}|${it.w}|${it.d}|${it.h}`;
    if (merged.has(key)) merged.get(key).qty = Math.min(99, merged.get(key).qty + it.qty);
    else merged.set(key, it);
  }
  return {
    from: cleanEnd(m.from), to: cleanEnd(m.to),
    stops: int(m.stops, 3),
    date_from: from, date_to: to, slot: pick(m.slot, SLOTS, 'any'),
    items: [...merged.values()],
    boxes: int(m.boxes, 200), small: int(m.small, 200),
    special: SPECIAL.filter((s) => many(m.special).includes(s)),
    services: SERVICES.filter((s) => many(m.services).includes(s)),
    note: text(m.note, 500),
    language: pick(m.language, LANGUAGES, 'en'),
  };
}

export const itemVolume = (i) => {
  if (i.id) return itemById.get(i.id).m3;
  const v = (i.w * i.d * i.h) / 1e6;
  return v > 0 ? round(v, 3) : 0.3; // no measurements given
};
export const volume = (m) => round(
  m.items.reduce((s, i) => s + itemVolume(i) * i.qty, 0) + m.boxes * catalog.box_m3 + m.small * catalog.small_m3, 2);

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
/** What a load would cost alone, in one unit for every country. Only for sharing a bill. */
export function weight(m) {
  const v = volume(m), d = tripKm(m.from.area, m.to.area), p = pricing;
  return v && d ? Math.max(p.minimum_eur, p.base_eur + p.base_per_km * Math.min(d, p.base_km_cap) + v * (p.per_m3_eur + p.per_m3_km_eur * d)) : 1;
}

/** What still has to be answered, in the order a person would be asked. */
export function missing(m, today = localDay()) {
  const out = [];
  if (!m.from.area) out.push('from.area');
  if (!m.to.area) out.push('to.area');
  if (m.from.area && m.to.area && !drivable(m.from.area, m.to.area)) out.push('no_road');
  if (!m.date_from) out.push('date');
  else if (m.date_from < today) out.push('date_past');
  else if (daysBetween(m.date_from, m.date_to) > MAX_WINDOW_DAYS) out.push('date_long');
  else if (daysBetween(today, m.date_from) > MAX_AHEAD_DAYS) out.push('date_far');
  if (!m.items.length && !m.boxes && !m.small) out.push('items');
  for (const end of ['from', 'to']) {
    if (m[end].floor === null) out.push(`${end}.floor`);
    else if (m[end].floor > 0 && m[end].lift === 'unknown') out.push(`${end}.lift`);
  }
  return out;
}

/** The brief without a name: everything Bundlemove or a mover gets before you accept an offer. The town and, in Germany, its postal code are in it, because no mover can name a price that holds without them. Your own note stays here. */
export function toBrief(id, move) {
  const { note, ...m } = cleanMove(move);
  return { v: 1, id, ...m, volume_m3: volume(m), distance_km: tripKm(m.from.area, m.to.area), ...(m.from.area && m.to.area && customs(m.from.area, m.to.area) ? { customs: true } : {}) };
}

/** What a service gets: the same, without the words somebody typed for their own things. They are the only free text left, and a name could stand in them. Size and number stay. */
export const toService = (b) => ({ ...b, items: b.items.map((i) => (i.id ? i : { ...i, name: '' })) });
/** What a service keeps once everybody has agreed: route, days, volume and the number. The mover has the list, and the person has the mover. */
export const slim = (b) => ({ ...b, ...Object.fromEntries(['from', 'to'].map((s) => [s, { area: b[s].area, ...(b[s].town ? { town: b[s].town } : {}), region: b[s].region, floor: null, building: '', lift: 'unknown', carry_m: 0, parking: false }])), stops: 0, slot: 'any', items: [], boxes: 0, small: 0, special: [], services: [] });

export function readBrief(b) {
  if (!b || typeof b !== 'object' || b.v !== 1 || !MOVE_ID.test(b.id || '')) throw new AppError('bad_brief');
  const m = cleanMove(b);
  if (missing(m).some((k) => ['from.area', 'to.area', 'no_road', 'date', 'date_past', 'date_long', 'date_far', 'items'].includes(k))) throw new AppError('incomplete');
  return toBrief(b.id, m);
}
