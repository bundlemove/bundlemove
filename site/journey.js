// The picture of the day: one of 14 drawings (journey-art.mjs) made of dots, another one every day, the same for everybody.
// It moves for a few seconds and then rests. Nothing is stored and nothing is sent.
const root = document.documentElement, $$ = (s, e = document) => [...e.querySelectorAll(s)];
/** Days since the first picture, by the clock in Berlin. */
export const dayOf = (now = new Date()) => Math.round((Date.parse(new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(now)) - Date.parse('2027-01-01')) / 864e5);
const mod = (n, m) => ((n % m) + m) % m;
/** The same number from the same seed, so that the small stars differ from day to day but not from visit to visit. */
const noise = (x, y, seed) => { const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453; return n - Math.floor(n); };
const load = (i) => new Promise((ok, bad) => { const img = new Image(); img.onload = () => ok(img); img.onerror = bad; img.src = `${root.dataset.base}journey/${i + 1}.svg`; });

/** What the drawing looks like on a grid of dots: [x, y, radius 0 to 1, colour]. */
function grid(img, w, h, step, seed) {
  const cols = Math.ceil(w / step), rows = Math.ceil(h / step), c = document.createElement('canvas'), k = Math.max(cols / 1600, rows / 700), iw = 1600 * k, ih = 700 * k, g = c.getContext('2d', { willReadFrequently: true });
  c.width = cols; c.height = rows; g.imageSmoothingQuality = 'high'; g.drawImage(img, (cols - iw) / 2, rows - ih, iw, ih);
  const px = g.getImageData(0, 0, cols, rows).data, out = [];
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = (y * cols + x) * 4, a = px[i + 3] / 255, n = noise(x, y, seed), dark = px[i] + px[i + 1] + px[i + 2] < 160;
    if (a > 0.1 && !dark) out.push([x, y, 0.28 + a * 0.72, `rgb(${px[i]} ${px[i + 1]} ${px[i + 2]})`]); else if (!dark || a < 0.5) out.push([x, y, n > 0.985 ? 0.5 : 0.16, n > 0.985 ? '#fbbd23' : '#8f6bb8']);
  }
  return out;
}
function draw(g, dots, step, t = 0) {
  for (const [x, y, r, c] of dots) { const wave = t ? 1 + 0.22 * Math.sin(x * 0.17 + y * 0.11 - t * 3) * Math.min(1, 5 - t) : 1; g.fillStyle = c; g.beginPath(); g.arc((x + 0.5) * step, (y + 0.5) * step, Math.max(0.4, r * wave * step * 0.46), 0, 7); g.fill(); }
}
/** Breaks a line of text so that it fits. */
function wrap(g, text, width) { const out = ['']; for (const word of text.split(' ')) { const next = `${out.at(-1)} ${word}`.trim(); if (g.measureText(next).width > width && out.at(-1)) out.push(word); else out[out.length - 1] = next; } return out; }

for (const part of $$('.journey')) start(part);
async function start(part) {
  const t = JSON.parse(part.querySelector('script').textContent), canvas = part.querySelector('canvas'), day = dayOf(), n = mod(day, t.lines.length), line = t.lines[n], shows = t.shows[n];
  part.querySelector('h2').replaceChildren(...line.split(/(?<=[.?؟]) /).flatMap((s) => [Object.assign(document.createElement('span'), { textContent: s }), ' '])); canvas.setAttribute('aria-label', t.alt.replace('{x}', shows)); part.dataset.scene = n + 1;
  const date = part.querySelector('time'), now = new Date(); date.dateTime = new Intl.DateTimeFormat('en-CA', { timeZone: 'Europe/Berlin' }).format(now); date.textContent = new Intl.DateTimeFormat(t.locale, { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'Europe/Berlin' }).format(now);
  const img = await load(n); let dots = [], step = 9, run = 0;
  const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('a-motion');
  const paint = (time = 0) => { const g = canvas.getContext('2d'), d = Math.min(2, devicePixelRatio || 1); g.setTransform(d, 0, 0, d, 0, 0); g.clearRect(0, 0, canvas.width, canvas.height); draw(g, dots, step, time); };
  const size = () => { const { width: w, height: h } = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!w) return; step = w < 700 ? 6 : 9; canvas.width = w * d; canvas.height = h * d; dots = grid(img, w, h, step, day); paint(); part.dataset.ready = '1'; };
  const play = () => { cancelAnimationFrame(run); if (calm()) return paint(); const from = performance.now(), tick = (at) => { const s = (at - from) / 1000; paint(s < 4.9 ? Math.max(s, 0.01) : 0); if (s < 4.9 && !calm()) run = requestAnimationFrame(tick); else paint(); }; run = requestAnimationFrame(tick); };
  new ResizeObserver(() => { cancelAnimationFrame(run); size(); }).observe(canvas);
  new IntersectionObserver((e, me) => { if (e[0].isIntersecting && dots.length) { me.disconnect(); play(); } else if (e[0].isIntersecting) setTimeout(play, 100); }, { threshold: 0.2 }).observe(canvas);
  document.addEventListener('still', () => paint());
  const save = part.querySelector('[data-save]'); save.hidden = false; save.addEventListener('click', async () => { const a = document.createElement('a'); a.href = await poster(img, line, t, day); a.download = `bundlemove-berlin-koeln-${date.dateTime}.png`; a.click(); });
}
/** One picture without words, for the files in docs/images (scripts/journey.mjs). */
export async function picture(g, i) { draw(g, grid(await load(i), 1200, 630, 10, i), 10); }
/** The picture to keep and send, 1080 by 1350, with its line. */
export async function poster(img, line, t, day) {
  const c = document.createElement('canvas'), g = c.getContext('2d'), rtl = root.dir === 'rtl', x = rtl ? 1000 : 80; c.width = 1080; c.height = 1350; await document.fonts?.ready;
  g.fillStyle = '#24103c'; g.fillRect(0, 0, 1080, 1350); g.save(); g.translate(0, 620); draw(g, grid(img, 1080, 600, 12, day), 12); g.restore();
  const face = 'Sign, Barlow, Plex, system-ui, sans-serif'; g.textAlign = rtl ? 'right' : 'left'; g.direction = rtl ? 'rtl' : 'ltr'; g.fillStyle = '#fbbd23'; g.font = `700 46px ${face}`; g.fillText(t.way, x, 110); g.fillStyle = '#fff';
  let px = 104, rows; do { g.font = `700 ${px}px ${face}`; rows = wrap(g, line, 920); px -= 4; } while (rows.length * px * 1.15 > 400 && px > 50);
  rows.forEach((r, i) => g.fillText(r, x, 245 + i * (px + 4) * 1.1)); g.fillStyle = '#fbbd23'; g.font = `700 50px ${face}`; g.fillText(t.site, x, 1295);
  return new Promise((ok) => c.toBlob((b) => ok(URL.createObjectURL(b)), 'image/png'));
}
/** On the start page only people in Berlin see it. */
const only = document.querySelector('.journey[data-for="berlin"]');
if (only) { const see = (at) => { only.hidden = !(at?.cc === 'DE' && at.town?.n === 'Berlin'); }; document.addEventListener('town', (e) => see(e.detail)); import('./visitor.js').then((v) => see(v.here())); }
