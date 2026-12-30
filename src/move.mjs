// The move itself. `cleanMove` is the only way data gets in and `toBrief` the
// only way it gets out: both are allowlists, so a field nobody listed is dropped.
import { AppError, catalog, itemById, pricing, round, isDate, daysBetween, localDay, MOVE_ID } from './core.mjs';
import { isGermanArea, regionOf, tripKm, coarse, areaOfCity } from './geo.mjs';
import { scrub } from './scrub.mjs';

export const BUILDINGS = ['front', 'back', 'side', 'house'];
export const LIFTS = ['unknown', 'none', 'small', 'medium', 'large'];
export const SLOTS = ['any', 'morning', 'midday', 'evening'];
export const SPECIAL = ['over80', 'piano', 'sbs_fridge', 'glass'];
export const SERVICES = ['pack', 'unpack', 'dismantle', 'reassemble', 'storage', 'disposal'];
export const LANGUAGES = ['de', 'en', 'ar', 'es', 'fr'];
export const MAX_WINDOW_DAYS = 14;

const pick = (v, list, fallback) => (list.includes(v) ? v : fallback);
const int = (v, max) => { const n = Math.floor(Number(v)); return Number.isFinite(n) && n > 0 ? Math.min(n, max) : 0; };
const text = (v, max) => scrub(String(v ?? '').replace(/[\u0000-\u001f\u007f]+/g, ' ').trim().slice(0, max)).trim();

function cleanEnd(e = {}) {
  const area = coarse(isGermanArea(e.area) ? e.area : areaOfCity(e.area));
  return {
    area,
    region: area ? regionOf(area).name : '',
    floor: e.floor === null || e.floor === undefined || e.floor === '' ? null : Math.max(-1, Math.min(6, Math.trunc(Number(e.floor)) || 0)),
    building: pick(e.building, BUILDINGS, ''),
    lift: pick(e.lift, LIFTS, 'unknown'),
    carry_m: int(e.carry_m, 200),
    parking: e.parking === true,
  };
}

function cleanItem(i = {}) {
  const known = itemById.get(i.id);
  const qty = int(i.qty ?? 1, 99);
  if (!qty) return null;
  if (known) return { id: known.id, qty };
  const name = text(i.name, 60);
  if (!name) return null;
  const dims = ['w', 'd', 'h'].map((k) => int(i[k], 600));
  return { name, qty, w: dims[0], d: dims[1], h: dims[2] };
}

export function cleanMove(m = {}) {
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
    special: SPECIAL.filter((s) => m.special?.includes?.(s)),
    services: SERVICES.filter((s) => m.services?.includes?.(s)),
    note: text(m.note, 500),
    language: pick(m.language, LANGUAGES, 'de'),
  };
}

export const itemVolume = (i) => {
  if (i.id) return itemById.get(i.id).m3;
  const v = (i.w * i.d * i.h) / 1e6;
  return v > 0 ? round(v, 3) : 0.3; // no measurements given
};
export const volume = (m) => round(
  m.items.reduce((s, i) => s + itemVolume(i) * i.qty, 0) + m.boxes * catalog.box_m3 + m.small * catalog.small_m3, 2);

export function estimate(m) {
  const v = volume(m), d = tripKm(m.from.area, m.to.area);
  if (!v || !d) return null;
  const p = pricing;
  const mid = Math.max(p.minimum_eur, p.base_eur + p.base_per_km * Math.min(d, p.base_km_cap) + v * (p.per_m3_eur + p.per_m3_km_eur * d));
  const five = (n) => Math.round(n / 5) * 5;
  return {
    km: d, volume: v, mid: five(mid),
    low: Math.max(p.minimum_eur, five(mid * (1 - p.spread))), high: five(mid * (1 + p.spread)),
    dedicated: five(mid * p.dedicated_multiplier), large: v > p.small_load_max_m3,
  };
}

/** What still has to be answered, in the order a person would be asked. */
export function missing(m, today = localDay()) {
  const out = [];
  if (!m.from.area) out.push('from.area');
  if (!m.to.area) out.push('to.area');
  if (!m.date_from) out.push('date');
  else if (m.date_from < today) out.push('date_past');
  else if (daysBetween(m.date_from, m.date_to) > MAX_WINDOW_DAYS) out.push('date_long');
  if (!m.items.length && !m.boxes && !m.small) out.push('items');
  for (const end of ['from', 'to']) {
    if (m[end].floor === null) out.push(`${end}.floor`);
    else if (m[end].floor > 0 && m[end].lift === 'unknown') out.push(`${end}.lift`);
  }
  return out;
}

/** The anonymous brief: everything Bundlemove or a mover gets before you accept an offer. */
export function toBrief(id, move) {
  const m = cleanMove(move);
  return { v: 1, id, ...m, volume_m3: volume(m), distance_km: tripKm(m.from.area, m.to.area) };
}

export function readBrief(b) {
  if (!b || typeof b !== 'object' || b.v !== 1 || !MOVE_ID.test(b.id || '')) throw new AppError('bad_brief');
  const m = cleanMove(b);
  if (missing(m).some((k) => ['from.area', 'to.area', 'date', 'date_past', 'date_long', 'items'].includes(k))) throw new AppError('incomplete');
  return toBrief(b.id, m);
}
