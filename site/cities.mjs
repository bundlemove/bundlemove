// What cities.json says about a German city, put into words. Every figure there comes with the page of the city it was read on
// and a quote from it. A city stands in the list only if the fee or the time for a parking zone is known.
import fs from 'node:fs';
import { LANG, texts } from './langs.mjs';
export const cities = JSON.parse(fs.readFileSync(new URL('cities.json', import.meta.url), 'utf8'));
const FORMS = ['one', 'two', 'few', 'many', 'other'];
/** "14 Tage", "3 weeks": the forms of a unit in the order one, two, few, many, other. */
const UNITS = {
  de: { days: ['Tag', 'Tage'], fulldays: ['voller Tag', 'volle Tage'], workdays: ['Arbeitstag', 'Arbeitstage'], weeks: ['Woche', 'Wochen'], hours: ['Stunde', 'Stunden'] },
  en: { days: ['day', 'days'], fulldays: ['full day', 'full days'], workdays: ['working day', 'working days'], weeks: ['week', 'weeks'], hours: ['hour', 'hours'] },
  es: { days: ['día', 'días'], fulldays: ['día completo', 'días completos'], workdays: ['día laborable', 'días laborables'], weeks: ['semana', 'semanas'], hours: ['hora', 'horas'] },
  fr: { days: ['jour', 'jours'], fulldays: ['jour entier', 'jours entiers'], workdays: ['jour ouvrable', 'jours ouvrables'], weeks: ['semaine', 'semaines'], hours: ['heure', 'heures'] },
  ar: { days: ['يوم', 'يومين', 'أيام', 'يومًا', 'يوم'], fulldays: ['يوم كامل', 'يومين كاملين', 'أيام كاملة', 'يومًا كاملًا', 'يوم كامل'], workdays: ['يوم عمل', 'يومي عمل', 'أيام عمل', 'يوم عمل', 'يوم عمل'], weeks: ['أسبوع', 'أسبوعين', 'أسابيع', 'أسبوعًا', 'أسبوع'], hours: ['ساعة', 'ساعتين', 'ساعات', 'ساعة', 'ساعة'] },
};
export function span(l, n, unit) {
  const u = UNITS[l][unit], i = FORMS.indexOf(new Intl.PluralRules(l).select(n));
  return l === 'ar' && n <= 2 ? u[n - 1] : `${n.toLocaleString(LANG[l].locale)} ${u.length > 2 ? u[i] : u[i ? 1 : 0]}`;
}
const put = (s, v) => s.replace(/\{(\w+)\}/g, (_, k) => v[k]);
export const euro = (l, n) => LANG[l].money.replace('{}', n.toLocaleString(LANG[l].locale, { minimumFractionDigits: n % 1 ? 2 : 0 }));
const FEE = ['fixed', 'from', 'range', 'first', 'none'], WHEN = ['min', 'ask', 'takes', 'city', 'signs'], BULKY = ['free', 'fixed', 'from', 'none'];
export const fee = (l, { fee: f, plus }) => { const t = texts[l].cy_fee, v = (n) => n != null && euro(l, n); return f ? put(t[FEE.indexOf(f.kind)], { a: v(f.a), b: v(f.b), n: f.days && span(l, f.days, 'days') }) + (plus ? put(texts[l].cy_plus, { a: v(plus) }) : '') : t[5]; };
export const apply = (l, { apply: a }) => { const t = texts[l].cy_when; return a ? put(t[WHEN.indexOf(a.kind)], { n: span(l, a.n, a.unit) }) : t[3]; };
export const signs = (l, { signs: s }) => { const t = texts[l].cy_when; return s ? put(t[0], { n: span(l, s.n, s.unit) }) : t[3]; };
export const bulkyShort = (l, b) => (b ? put(texts[l].cy_bulk_s[BULKY.indexOf(b.kind)], { a: b.a != null && euro(l, b.a) }) : texts[l].cy_fee[5]);
export const bulkyLong = (l, b, c) => [put(texts[l].cy_bulk[BULKY.indexOf(b.kind)], { c, a: b.a != null && euro(l, b.a) }), b.times && put(texts[l].cy_bulk_t, { n: b.times }), b.m3 && put(texts[l].cy_bulk_m, { v: `${b.m3.toLocaleString(LANG[l].locale)} ${LANG[l].m3}` }), b.kind !== 'none' && texts[l].cy_bulk_e].filter(Boolean).join(' ');
/** French joins "de" with a vowel: d’Essen. */
export const smooth = (l, s) => (l === 'fr' ? s.replace(/\b([Dd])e (?=[AEIOUÉ])/g, '$1’') : s);
