// Which story it is today, by the clock in Berlin. Used by the page (journey.js) and by scripts/build-site.mjs.
/** Days since 1 January 2027. */
export const dayOf = (now = new Date()) => Math.round((Date.parse(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(now)) - Date.parse('2027-01-01')) / 864e5);
export const mod = (n, m) => ((n % m) + m) % m;
/** The number of the story, 0 to 51. Weeks begin on Monday; the first one also has the three days before it. */
export const weekOf = (day) => mod(Math.max(0, Math.floor((day - 3) / 7)), 52);
/** The day the story of that day began, as 2027-01-04. */
export const since = (day) => new Date(Date.parse('2027-01-01') + (day < 10 ? 0 : day - mod(day - 3, 7)) * 864e5).toISOString().slice(0, 10);
