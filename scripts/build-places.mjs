// node scripts/build-places.mjs <folder>: towns and countries for the app, from open data. Needed only when the data changes.
// The folder holds: cities5000.txt and countryInfo.txt (GeoNames, CC BY 4.0, download.geonames.org/export/dump),
// ppp.json and fx.json (World Bank, PA.NUS.PPP and PA.NUS.FCRF, CC BY 4.0) and p10.json (Natural Earth, public domain, see build-maps.mjs).
import fs from 'node:fs';
import path from 'node:path';
import { gzipSync } from 'node:zlib';

const src = process.argv[2], OUT = path.resolve(import.meta.dirname, '../reference');
const lines = (f) => fs.readFileSync(path.join(src, f), 'utf8').split('\n').filter((l) => l && !l.startsWith('#')).map((l) => l.split('\t'));
const LANGS = ['de', 'en', 'es', 'fr', 'ar'];

// Names in the five languages of the app, where Natural Earth has them.
const names = new Map();
for (const { properties: p } of JSON.parse(fs.readFileSync(path.join(src, 'p10.json'), 'utf8')).features) if (p.GEONAMESID > 0) names.set(String(p.GEONAMESID), LANGS.map((l) => p[`NAME_${l.toUpperCase()}`] || ''));

// What the same everyday goods cost in each country (purchasing power parity) and what the currency cost, latest year.
const latest = (file) => { const o = {}; for (const x of JSON.parse(fs.readFileSync(path.join(src, file), 'utf8'))[1]) if (x.value > 0 && !(o[x.country.id]?.year >= +x.date)) o[x.country.id] = { v: x.value, year: +x.date }; return o; };
const ppp = latest('ppp.json'), fx = latest('fx.json'), three = (n) => +n.toPrecision(4);
/** Local money per euro, and the price level against Germany. Nothing where the two sources are old or contradict each other. */
const money = (cc) => {
  const p = ppp[cc], f = fx[cc]; if (!p || !f || p.year < 2023 || f.year < 2023) return {};
  const rate = MONEY[cc] === 'EUR' ? 1 : f.v / fx.DE.v, level = p.v / ppp.DE.v / rate; return level > 0.12 && level < 1.7 ? { fx: three(rate), level: three(level) } : {};
};
// Territories with the money of a larger country and no figures of their own.
const LIKE = { GG: 'GB', JE: 'GB', IM: 'GB', GP: 'FR', MQ: 'FR', GF: 'FR', RE: 'FR', YT: 'FR', PM: 'FR', BL: 'FR', MF: 'FR', MC: 'FR', AX: 'FI', LI: 'CH', VA: 'IT', SJ: 'NO', GU: 'US', AS: 'US', MP: 'US', VI: 'US', CK: 'NZ', NU: 'NZ', TK: 'NZ', CX: 'AU', CC: 'AU', NF: 'AU', EH: 'MA' };
// Newer than the list: Bulgaria has had the euro since 2026 (its price figures already are in euros), Curaçao and Sint Maarten the Caribbean guilder since 2025, Zimbabwe the ZiG since 2024.
const MONEY = { BG: 'EUR', CW: 'XCG', SX: 'XCG', ZW: 'ZWG' };

const NAMES = { name: 1, ascii: 2, alt: 3, lat: 4, lon: 5, code: 7, cc: 8, adm: 10, pop: 14, zone: 17 };
const towns = lines('cities5000.txt').filter((r) => !/^PPL[XHQW]$/.test(r[NAMES.code]));
/** The countries of a time zone, the one it is named for first: "Europe/Belgrade": "RS XK". Which zones a country has comes from Node.js itself; the towns add countries that have none of their own. */
const zones = {}, used = new Set(), clocks = (cc) => { const l = new Intl.Locale('und', { region: cc }); return l.getTimeZones?.() || l.timeZones || []; };
const rows = towns.sort((a, b) => b[NAMES.pop] - a[NAMES.pop]).map((r) => {
  const cc = r[NAMES.cc], pop = +r[NAMES.pop], name = r[NAMES.name].replace(/[|\t]/g, ' ');
  used.add(cc);
  const own = names.get(r[0]) || [], alts = r[NAMES.alt].split(',');
  const more = new Set([r[NAMES.ascii], ...own, ...alts.filter((a) => /^[\u0600-\u06ff ]{3,}$/.test(a)).slice(0, 2)]);
  if (pop > 300000) for (const a of alts.filter((x) => /^[A-Za-zÀ-ž' -]{4,}$/.test(x)).slice(0, 12)) more.add(a);
  more.delete(''); more.delete(name);
  return [r[0], cc, name, r[NAMES.adm], (+r[NAMES.lat]).toFixed(3), (+r[NAMES.lon]).toFixed(3), pop, own.length ? own.map((n) => (n === name ? '' : n)).join('|') : '', [...more].filter((x) => !own.includes(x)).join('|')].join('\t');
});
fs.writeFileSync(path.join(OUT, 'places.tsv.gz'), gzipSync(rows.join('\n'), { level: 9 }));

for (const cc of [...used].sort()) for (const z of clocks(cc)) if (!zones[z]?.includes(cc)) zones[z] = zones[z] ? `${zones[z]} ${cc}` : cc;
for (const r of towns) { const cc = r[NAMES.cc], z = r[NAMES.zone]; if (!zones[z]) zones[z] = cc; else if (!clocks(cc).length && !zones[z].includes(cc)) zones[z] += ` ${cc}`; }

// Countries a van can drive to from its neighbours, ferries that carry vans included: Europe, Asia and Africa are one,
// Great Britain, Ireland and North Africa too. The islands below are each on their own.
const ISLAND = 'IS JP AU NZ PH ID TL PG LK MV MG MU SC KM RE YT CU JM HT DO PR BS BB TT AG DM GD KN LC VC AW CW BQ SX VG VI KY TC BM GP MQ AI MS BL MF TW FJ SB VU NC PF WS TO KI NR TV MH FM PW GU MP AS CK NU TK WF CV ST SH FK GL FO PM CX CC NF BH'.split(' ');
const MILES = ['US', 'GB', 'LR', 'MM', 'IM', 'JE', 'GG'], FEET = ['US', 'LR'];
const TALK = (codes) => { const c = codes.split(',').map((x) => x.slice(0, 2)); return c.find((x) => ['de', 'es', 'fr', 'ar'].includes(x) && c.indexOf(x) === 0) || (c.includes('en') ? 'en' : c.find((x) => LANGS.includes(x)) || 'en'); };
const EU = 'AT BE BG HR CY CZ DK EE FI FR DE GR HU IE IT LV LT LU MT NL PL PT RO SK SI ES SE MC'.split(' ');
const countries = {};
for (const r of lines('countryInfo.txt')) {
  const [cc, , , , , , , , cont, , cur] = r; if (!used.has(cc) || !/^[A-Z]{3}$/.test(cur)) continue;
  const m = money(cc);
  countries[cc] = { cur: MONEY[cc] || cur, ...(m.fx ? m : money(LIKE[cc])), land: ISLAND.includes(cc) ? cc : { NA: 'NA', SA: 'SA', EU: 'EA', AS: 'EA', AF: 'EA', OC: cc, AN: cc }[cont], talk: TALK(r[15]), zip: !!r[13], ...(EU.includes(cc) ? { eu: 1 } : {}),
    ...(MILES.includes(cc) ? { mi: 1 } : {}), ...(FEET.includes(cc) ? { ft: 1 } : {}) };
}
fs.writeFileSync(path.join(OUT, 'countries.json'), JSON.stringify({
  note: 'fx: units of local money per euro, yearly average (World Bank, PA.NUS.FCRF). level: prices compared with Germany (World Bank, PA.NUS.PPP divided by the exchange rate). land: countries a van can drive between. talk: language for requests to movers. eu: customs union. Built by scripts/build-places.mjs.',
  year: ppp.DE.year, countries, zones }).replace(/("[A-Z]{2}":\{"cur")/g, '\n$1'));
console.log(rows.length, 'towns,', Object.keys(countries).length, 'countries,', Object.values(countries).filter((c) => !c.fx).length, 'without a price level');
