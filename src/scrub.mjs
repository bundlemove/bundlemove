// Finds personal details in free text and takes them out, on this computer,
// before the text is stored, shared or shown to an AI. Best effort: it catches
// emails, phone numbers, links, street addresses and "my name is ...".
const L = 'A-Za-zÄÖÜäöüß';
const RULES = [
  ['email', /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g],
  ['link', /\b(?:https?:\/\/|www\.)\S+/gi],
  ['phone', /(?<![\w.])(?:\+|00)\d(?:[\s()/-]?\d){7,14}(?!\w)|(?<![\w.])0\d{2,5}[\s/-]?\d(?:[\s/-]?\d){4,10}(?!\w)/g],
  // Hauptstraße 12a, Berliner Str. 5, Am Alten Markt 3, Eichenallee 4
  ['street', new RegExp(`(?<![${L}])(?:[A-ZÄÖÜ][${L}.-]*\\s+){0,2}[A-ZÄÖÜa-zäöüß][${L}-]*(?:stra(?:ß|ss)e|str\\.?|weg|allee|platz|gasse|damm|ufer|ring|chaussee|markt)\\s+\\d{1,4}\\s?[a-zA-Z]?(?![${L}\\d])`, 'g')],
  ['street', new RegExp(`(?<![${L}])[A-ZÄÖÜ][${L}-]+\\s+(?:Stra(?:ß|ss)e|Str\\.?|Weg|Allee|Platz|Gasse|Damm|Ufer|Ring|Chaussee|Markt|Street|Road)\\s+\\d{1,4}\\s?[a-zA-Z]?(?![${L}\\d])`, 'g')],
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
