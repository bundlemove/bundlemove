// Finds personal details in free text and takes them out, on this computer,
// before the text is stored, shared or shown to an AI. Best effort: it catches
// emails, phone numbers, links, street addresses, exact postcodes and "my name is ...",
// written the way people write them in different countries.
const L = 'A-Za-zÀ-ÖØ-öø-ÿĀ-ſ', UP = 'A-ZÀ-ÖØ-ÞŠŽČĆŁŞĞİŚŹŻŘĎŤŇŐŰĐĄĘŃ';
const AFTER = `(?:\\s?(?:bis|ter|quater|[a-zA-Z]))?(?![${L}\\d])`;
/** One way of writing for what looks the same: digits of other scripts, wide letters, characters nobody sees. Otherwise ٠١٧١ or a hidden space in a number would slip through. */
const ZEROS = [0x660, 0x6f0, 0x966, 0x9e6, 0xe50];
const tidy = (s) => s.replace(/[\u00ad\u200b-\u200f\u202a-\u202e\u2060\u2066-\u2069\ufeff]/g, '').replace(/[\uff01-\uff5e]/g, (c) => String.fromCharCode(c.charCodeAt(0) - 0xfee0)).replace(/[\u2024\u3002]/g, '.').replace(/(?<=\d)[\u2010-\u2015](?=\d)/g, '-')
  .replace(/[\u0660-\u0669\u06f0-\u06f9\u0966-\u096f\u09e6-\u09ef\u0e50-\u0e59]/g, (c) => { const n = c.charCodeAt(0); return String(n - ZEROS.findLast((z) => z <= n)); });
/** Words that go on with the sentence after a first name. */
const GO_ON = 'und|and|et|y|e|i|ich|je|yo|wir|we|from|aus|de|von|in|the|a|mit|with|moving|need|brauche|will|möchte|want|quiero|voudrais';
/** Days, months, floors and rooms: no streets. */
const NO_STREET = 'Montag|Dienstag|Mittwoch|Donnerstag|Freitag|Samstag|Sonnabend|Sonntag|Januar|Februar|März|April|Mai|Juni|Juli|August|September|Oktober|November|Dezember|Wochenende|Vormittag|Nachmittag|Abend|Etage|Stock|Geschoss|Obergeschoss|Erdgeschoss|Wohnung|Zimmer|Keller|Haus|Lkw|Transporter|KW|OG|EG';
const RULES = [
  ['email', /(?<![\p{L}\p{N}._%+-])[\p{L}\p{N}._%+-]{1,64}\s?@\s?[\p{L}\p{N}-]+(?:\.[\p{L}\p{N}-]+)+/gu],
  // max (at) example (dot) com
  ['email', /(?<![\p{L}\p{N}._%+-])[\p{L}\p{N}._%+-]{1,64}\s?[([{]\s?(?:at|ät|arroba|arobase)\s?[)\]}]\s?[\p{L}\p{N}-]+(?:\s?(?:\.|[([{]\s?(?:dot|punkt|punto|point)\s?[)\]}])\s?[\p{L}\p{N}-]+)+/giu],
  ['link', /(?<![\p{L}\p{N}])(?:[\p{L}\p{N}-]+\.)+[a-z]{2,10}\/\S+/giu],
  ['link', /(?<![\p{L}\p{N}])@[\p{L}\p{N}_][\p{L}\p{N}_.]{2,}/gu],
  ['link', /\b(?:https?:\/\/|www\.)\S+/gi],
  ['phone', /(?<![\w.])(?:\+|00)\d(?:[\s()/-]?\d){7,14}(?!\w)|(?<![\w.])0\d{2,5}[\s/-]?\d(?:[\s/-]?\d){4,10}(?!\w)/g],
  // +49 (0)171 2345678, 0171.234.5678, 0 1 7 1 2 3 4 5 6
  ['phone', /(?<![\w.])(?:\+|00)\d{1,3}[\s/-]{0,2}\(0\)[\s/-]?\d(?:[\s()/.-]?\d){5,12}(?!\w)|(?<![\w.])(?:\+\d{1,3}\.?|0)\d{2,4}(?:\.\d{2,8}){1,4}(?!\w)|(?<![\w.])0(?:\s\d){8,13}(?!\w)|(?<![\w.])\(0\d{2,5}\)[\s/-]?\d(?:[\s/-]?\d){4,10}(?!\w)|(?<![\w.,])\d{9,15}(?![\w])/g],
  // 06 12 34 56 78, 212-555-0100, (212) 555-0100, 612 345 678
  ['phone', /(?<![\w.])0\d(?:[\s.-]?\d{2}){4}(?!\w)|(?<![\w.])(?:1[\s.-])?(?:\(\d{3}\)\s?|\d{3}[\s.-])\d{3}[\s.-]\d{4}(?!\w)|(?<![\w.])[2-9]\d{1,2}[\s.-]\d{3}[\s.-]\d{3}(?!\w)/g],
  // Whole postcodes that stand for a few houses: SW1A 1AA, 1012 AB
  ['postcode', /(?<!\w)(?:[A-Z]{1,2}\d[A-Z\d]? ?\d[A-Z]{2}|[A-Z]\d[A-Z] \d[A-Z]\d|[1-9]\d{3} [A-Z]{2})(?!\w)/g],
  // HAUPTSTRASSE 12, Hauptstr.12
  ['street', new RegExp(`(?<![${L}])[${UP}][${UP}.-]*(?:STRASSE|STR\\.?|WEG|ALLEE|PLATZ|GASSE|DAMM|UFER|RING|CHAUSSEE)\\s*\\d{1,4}\\s?[a-zA-Z]?(?![${L}\\d])|(?<![${L}])[${UP}a-zäöüß][${L}-]*(?:str\\.|stra(?:ß|ss)e)\\d{1,4}[a-zA-Z]?(?![${L}\\d])`, 'g')],
  // Unter den Linden 5, Am Hang 3. Only at the end of a part of the sentence, and not with a day or a floor: "am Montag 5 Kisten"
  ['street', new RegExp(`(?<![${L}])(?:[Aa]m|[Ii]m|[Aa]n der|[Uu]nter den|[Aa]uf dem|[Aa]uf der|[Ii]n der|[Zz]um|[Zz]ur)\\s+(?!(?:${NO_STREET}))[${UP}][${L}-]+\\s+\\d{1,3}\\s?[a-z]?(?=\\s*(?:$|[,;)]|\\.(?:\\s|$)))`, 'g')],
  // 12 baker street, calle mayor 5
  ['street', new RegExp(`(?<![${L}\\d])\\d{1,4}[a-z]?\\s+[a-z'-]{3,}\\s+(?:street|road|avenue|lane|boulevard)(?![${L}])`, 'g')],
  ['street', new RegExp(`(?<![${L}])(?:calle|avenida|plaza|rue|avenue|boulevard|via|rua)\\s+(?:(?:de|del|du|des|la|le|les|da|do)\\s+)*[${L}'-]{3,}\\s+(?:n\\.?º?\\s*)?\\d{1,4}${AFTER}`, 'gi')],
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
  ['name', new RegExp(`((?:[Ii]ch hei(?:ß|ss)e|[Mm]ein Name ist|[Mm]y name is|[Ii] am called)\\s+)([${UP}][${L}'-]+(?:\\s+[${UP}][${L}'-]+){0,2})`, 'g')],
  // "I am" also starts other sentences, so here it takes two capitalised words.
  ['name', new RegExp(`((?:[Ii]ch bin|[Hh]ier ist|\\bI am|\\bI['’]m|[Tt]his is)\\s+)([${UP}][${L}'-]+(?:\\s+[${UP}][${L}'-]+){1,2})`, 'g')],
  // Written small, as people type and as speech is noted down: my name is max muster
  ['name', new RegExp(`((?:ich hei(?:ß|ss)e|mein name ist|my name is|i am called|je m['’]appelle|mon nom est|me llamo|mi nombre es|mi chiamo|meu nome é)\\s+)(?!\\[)([${L}'-]{2,}(?:\\s+(?!(?:${GO_ON})(?![${L}]))[${L}'-]{2,})?)`, 'gi')],
  ['name', new RegExp(`((?:[Jj]e suis|[Ss]oy|[Ss]ono)\\s+)([${UP}][${L}'-]+(?:\\s+[${UP}][${L}'-]+){1,2})`, 'g')],
  ['name', new RegExp(`((?<![${L}])(?:Gruß|Grüße|Regards|Cheers|Saludos|Cordialement),?\\s+)([${UP}][${L}'-]+(?:\\s+[${UP}][${L}'-]+)?)`, 'g')],
  // Herr Muster, Mme Dupont, Name: Max Muster, bei Muster klingeln. Not used to fill in the person's own name: it may be a neighbour.
  ['person', new RegExp(`((?<![${L}])(?:Herrn?|Frau|Familie|Mrs?\\.?|Ms\\.?|Mme|Señora?|Sra?\\.|[Nn]ame:|[Kk]lingeln? (?:bei )?|[Rr]ing at)\\s*)([${UP}][${L}'-]+(?:\\s+[${UP}][${L}'-]+)?)`, 'g')],
  ['person', new RegExp(`((?<![${L}])bei\\s+)(?!Bedarf|Ankunft|Nachbar)([${UP}][${L}'-]+(?:\\s+[${UP}][${L}'-]+)?)(?=\\s+(?:klingeln|läuten))`, 'g')],
];

export function extractPrivate(input) {
  let text = tidy(String(input ?? ''));
  const found = {};
  for (const [kind, re] of RULES) {
    const who = kind === 'name' || kind === 'person';
    text = text.replace(re, (...args) => {
      const value = (who ? args[2] : args[0]).trim();
      (found[kind] ??= []).push(value);
      return who ? `${args[1]}[name]` : `[${kind}]`;
    });
  }
  return { text, found };
}
export const scrub = (s) => extractPrivate(s).text;
