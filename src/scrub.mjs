// Finds personal details in free text and takes them out, on this computer,
// before the text is stored, shared or shown to an AI. Best effort: it catches
// emails, phone numbers, links, street addresses, exact postcodes and "my name is ...",
// written the way people write them in different countries.
const L = 'A-Za-zÀ-ÖØ-öø-ÿĀ-ſ', UP = 'A-ZÀ-ÖØ-ÞŠŽČĆŁ';
const AFTER = `(?:\\s?(?:bis|ter|quater|[a-zA-Z]))?(?![${L}\\d])`;
const RULES = [
  ['email', /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g],
  ['link', /\b(?:https?:\/\/|www\.)\S+/gi],
  ['phone', /(?<![\w.])(?:\+|00)\d(?:[\s()/-]?\d){7,14}(?!\w)|(?<![\w.])0\d{2,5}[\s/-]?\d(?:[\s/-]?\d){4,10}(?!\w)/g],
  // 06 12 34 56 78, 212-555-0100, (212) 555-0100, 612 345 678
  ['phone', /(?<![\w.])0\d(?:[\s.-]?\d{2}){4}(?!\w)|(?<![\w.])(?:1[\s.-])?(?:\(\d{3}\)\s?|\d{3}[\s.-])\d{3}[\s.-]\d{4}(?!\w)|(?<![\w.])[2-9]\d{1,2}[\s.-]\d{3}[\s.-]\d{3}(?!\w)/g],
  // Whole postcodes that stand for a few houses: SW1A 1AA, 1012 AB
  ['postcode', /(?<!\w)(?:[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}|[A-Z]\d[A-Z] \d[A-Z]\d|[1-9]\d{3} [A-Z]{2})(?!\w)/g],
  // Hauptstraße 12a, Berliner Str. 5, Am Alten Markt 3, Eichenallee 4
  ['street', new RegExp(`(?<![${L}])(?:[A-ZÄÖÜ][${L}.-]*\\s+){0,2}[A-ZÄÖÜa-zäöüß][${L}-]*(?:stra(?:ß|ss)e|str\\.?|weg|allee|platz|gasse|damm|ufer|ring|chaussee|markt)\\s+\\d{1,4}\\s?[a-zA-Z]?(?![${L}\\d])`, 'g')],
  ['street', new RegExp(`(?<![${L}])[A-ZÄÖÜ][${L}-]+\\s+(?:Stra(?:ß|ss)e|Str\\.?|Weg|Allee|Platz|Gasse|Damm|Ufer|Ring|Chaussee|Markt|Street|Road)\\s+\\d{1,4}\\s?[a-zA-Z]?(?![${L}\\d])`, 'g')],
  // 12 Baker Street, 12 bis rue de la Paix, Calle Mayor 5, Via Roma 10, Kerkstraat 5, 12 شارع الحبيب
  ['street', new RegExp(`(?<![${L}\\d])\\d{1,5}[a-zA-Z]?\\s+(?:[${UP}][${L}'.-]*\\s+){1,4}(?:Street|St|Road|Rd|Avenue|Ave|Lane|Ln|Drive|Dr|Boulevard|Blvd|Court|Ct|Place|Pl|Close|Way|Terrace|Crescent|Square|Sq|Gardens|Highway|Hwy|Parkway|Pkwy)(?![${L}])\\.?`, 'g')],
  ['street', new RegExp(`(?<![${L}\\d])\\d{1,4}(?:\\s?(?:bis|ter|[a-zA-Z]))?,?\\s+(?:[Rr]ue|[Aa]venue|[Bb]oulevard|[Bb]d|[Pp]lace|[Cc]hemin|[Ii]mpasse|[Aa]llée|[Rr]oute|[Qq]uai|[Cc]ours)\\s+(?:(?:de|du|des|la|le|les|l'|d'|en)\\s*)*[${UP}][${L}'-]*(?:\\s+[${UP}][${L}'-]*)*`, 'g')],
  ['street', new RegExp(`(?<![${L}])(?:[Cc]alle|C/|[Aa]venida|[Aa]vda\\.?|[Pp]laza|[Pp]aseo|[Cc]arrera|[Vv]ia|[Vv]iale|[Pp]iazza|[Cc]orso|[Rr]ua|[Tt]ravessa|[Pp]raça|[Uu]l\\.)\\s*(?:(?:de|del|la|las|los|da|do|dos|di)\\s+)*[${UP}][${L}'-]*(?:\\s+(?:(?:de|del|la|las|los|da|do|dos|di)\\s+)*[${UP}][${L}'-]*)*,?\\s+(?:n\\.?º?\\s*)?\\d{1,4}${AFTER}`, 'g')],
  ['street', new RegExp(`(?<![${L}])[${UP}][${L}-]*(?:straat|laan|plein|gracht|kade|gatan|vägen|gata|vej|gade|gate|veien)\\s+\\d{1,4}${AFTER}`, 'g')],
  ['street', /(?:\d{1,4}\s*[,،]?\s*)?(?:شارع|نهج|طريق|زنقة)\s+[\u0600-\u06ff]+(?:\s+[\u0600-\u06ff]+)?(?:\s+\d{1,4})?/g],
  ['name', new RegExp(`((?:[Jj]e m['’]appelle|[Mm]on nom est|[Mm]e llamo|[Mm]i nombre es|[Mm]i chiamo|[Mm]eu nome é)\\s+)([${UP}][${L}'-]+(?:\\s+[${UP}][${L}'-]+){0,2})`, 'g')],
  ['name', /((?:اسمي|أنا اسمي)\s+)([\u0600-\u06ff]+(?:\s+[\u0600-\u06ff]+)?)/g],
  ['name', new RegExp(`((?:[Ii]ch hei(?:ß|ss)e|[Mm]ein Name ist|[Mm]y name is|[Ii] am called)\\s+)([A-ZÄÖÜ][${L}'-]+(?:\\s+[A-ZÄÖÜ][${L}'-]+){0,2})`, 'g')],
  // "I am" also starts other sentences, so here it takes two capitalised words.
  ['name', new RegExp(`((?:[Ii]ch bin|[Hh]ier ist|\\bI am|\\bI['’]m|[Tt]his is)\\s+)([A-ZÄÖÜ][${L}'-]+(?:\\s+[A-ZÄÖÜ][${L}'-]+){1,2})`, 'g')],
];

export function extractPrivate(input) {
  let text = String(input ?? '');
  const found = {};
  for (const [kind, re] of RULES) {
    text = text.replace(re, (...args) => {
      const value = (kind === 'name' ? args[2] : args[0]).trim();
      (found[kind] ??= []).push(value);
      return kind === 'name' ? `${args[1]}[name]` : `[${kind}]`;
    });
  }
  return { text, found };
}
export const scrub = (s) => extractPrivate(s).text;
