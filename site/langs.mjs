// The languages of the website: addresses, number formats and small words. Longer texts are in text.mjs
// (German, English) and lang/*.mjs. scripts/check-lang.mjs compares them.
import { T } from './text.mjs';
import { guides } from './guides.mjs';
import { faq as source, FIGURES } from '../docs/content.mjs';
import { catalog } from '../src/core.mjs';
import * as ar from './lang/ar.mjs';
import * as es from './lang/es.mjs';
import * as fr from './lang/fr.mjs';
import * as arApp from '../web/lang/ar.js';
import * as esApp from '../web/lang/es.js';
import * as frApp from '../web/lang/fr.js';

/** English is at the main address, every other language in a folder of its own. */
export const L = ['en', 'de', 'es', 'fr', 'ar'];
/** land: the country a page starts with, before the visitor's own is known. */
export const LANG = {
  de: { land: 'DE', mi: 'Meilen', name: 'Deutsch', locale: 'de-DE', og: 'de_DE', money: '{} €', upto: 'bis', trip: '{a} nach {b}', within: 'Innerhalb von {a}', route: 'Strecke', item: 'Möbel', vol: 'Volumen', box: 'Umzugskarton', boxes: '{n} Kartons', m3: 'm³', ft3: 'Kubikfuß', km: 'km',
    home: 'de/', guides: 'de/ratgeber/', calc: 'de/umzugsrechner/', imprint: 'de/impressum/', privacy: 'de/datenschutz/', access: 'de/barrierefreiheit/', about: 'de/ueber-uns/', how: 'de/so-geht-es/', cities: 'de/umzug/' },
  en: { land: 'GB', mi: 'miles', name: 'English', locale: 'en-GB', og: 'en_GB', money: '€{}', upto: 'to', trip: '{a} to {b}', within: 'Within {a}', route: 'Route', item: 'Item', vol: 'Volume', box: 'Moving box', boxes: '{n} boxes', m3: 'm³', ft3: 'cu ft', km: 'km',
    home: '', guides: 'guides/', calc: 'moving-calculator/', imprint: 'imprint/', privacy: 'privacy/', access: 'accessibility/', about: 'about/', how: 'how-it-works/', cities: 'moving/' },
  ar: { land: 'EG', mi: 'ميل', name: 'العربية', locale: 'ar-u-nu-latn', og: 'ar_AR', dir: 'rtl', money: '{} يورو', upto: 'إلى', trip: 'من {a} إلى {b}', within: 'داخل {a}', route: 'المسار', item: 'قطعة الأثاث', vol: 'الحجم', box: 'كرتونة نقل', boxes: '{n} × كرتونة', m3: 'م³', ft3: 'قدم³', km: 'كم',
    home: 'ar/', guides: 'ar/guides/', calc: 'ar/moving-calculator/', imprint: 'ar/imprint/', privacy: 'ar/privacy/', access: 'ar/accessibility/', about: 'ar/about/', how: 'ar/how-it-works/', cities: 'ar/moving/' },
  es: { land: 'ES', mi: 'millas', name: 'Español', locale: 'es-ES', og: 'es_ES', money: '{} €', upto: 'a', trip: 'De {a} a {b}', within: 'Dentro de {a}', route: 'Trayecto', item: 'Mueble', vol: 'Volumen', box: 'Caja de mudanza', boxes: '{n} cajas', m3: 'm³', ft3: 'pies³', km: 'km',
    home: 'es/', guides: 'es/guias/', calc: 'es/calculadora-de-mudanza/', imprint: 'es/aviso-legal/', privacy: 'es/privacidad/', access: 'es/accesibilidad/', about: 'es/sobre-nosotros/', how: 'es/como-funciona/', cities: 'es/mudanza/' },
  fr: { land: 'FR', mi: 'miles', name: 'Français', locale: 'fr-FR', og: 'fr_FR', money: '{}\u00a0€', upto: 'à', trip: 'De {a} à {b}', within: 'Dans {a}', route: 'Trajet', item: 'Meuble', vol: 'Volume', box: 'Carton de déménagement', boxes: '{n} cartons', m3: 'm³', ft3: 'pi³', km: 'km',
    home: 'fr/', guides: 'fr/guides/', calc: 'fr/calculateur-demenagement/', imprint: 'fr/mentions-legales/', privacy: 'fr/confidentialite/', access: 'fr/accessibilite/', about: 'fr/a-propos/', how: 'fr/comment-ca-marche/', cities: 'fr/demenagement/' },
};
const MORE = { ar, es, fr }, APP = { ar: arApp, es: esApp, fr: frApp };
const EN = { München: 'Munich', Köln: 'Cologne', Nürnberg: 'Nuremberg', Hannover: 'Hanover', Braunschweig: 'Brunswick' };

/** All texts of one language as { key: text }. */
export const texts = { de: {}, en: {}, ar: ar.text, es: es.text, fr: fr.text };
for (const [k, [d, e]] of Object.entries(T)) { texts.de[k] = d; texts.en[k] = e; }
for (const g of guides) for (const l in MORE) g[l] = MORE[l].guides[g.id];
export { guides };
export const faq = { ...source };
for (const l in MORE) faq[l] = MORE[l].faq.map((x) => x.map((s) => s.replace(/\{(\w+)\}/g, (_, k) => FIGURES[k])));
export const CITIES = { de: {}, en: EN, ar: ar.CITIES, es: es.CITIES, fr: fr.CITIES };
export const city = (l, n) => CITIES[l][n] || n;
export const item = (l, i) => APP[l]?.ITEMS[i.id] || i[l];
export const room = (l, r) => APP[l]?.ROOMS[r] || catalog.rooms[r][l === 'de' ? 1 : 0];
export const country = (l, code) => new Intl.DisplayNames(l, { type: 'region' }).of(code);
