// Distance between postal regions. Coarse on purpose: a two-digit region is
// enough to match and price a small load, and says little about who lives there.
import { regions, cities, pricing } from './core.mjs';

export const regionOf = (area) => regions[String(area || '').slice(0, 2)] || null;
export const isGermanArea = (area) => /^\d{2,5}$/.test(String(area || '')) && !!regionOf(area);
export const areaOfCity = (name) => cities[String(name || '').trim().toLowerCase()] || null;
export const coarse = (plz) => String(plz || '').slice(0, 3);

const LOCAL_KM = 12;   // a move inside one region
const HOP_KM = 3;      // two addresses in the same region

export function km(a, b) {
  const p = regionOf(a), q = regionOf(b);
  if (!p || !q) return null;
  const rad = Math.PI / 180;
  const h = Math.sin(((q.lat - p.lat) * rad) / 2) ** 2
    + Math.cos(p.lat * rad) * Math.cos(q.lat * rad) * Math.sin(((q.lon - p.lon) * rad) / 2) ** 2;
  return 2 * 6371 * Math.asin(Math.sqrt(h)) * pricing.road_factor;
}
export const hop = (a, b) => Math.max(HOP_KM, km(a, b));
export const tripKm = (a, b) => { const d = km(a, b); return d === null ? null : Math.max(LOCAL_KM, Math.round(d)); };
