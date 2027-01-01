// Shows one of the 52 films (films.js) as dots on a canvas. The films are drawings that move, no video files.
import { FILMS } from './films.js';
import { begin, looked, ownMoon, rnd, now } from './film-parts.js';
/** Seconds per beat. Every film has five, one for each sentence of its story. */
export const BEAT = 5.2;
const STAGE = 1600, FLOOR = 88;
/** What the sky does on each day of the week, so that the same film looks different every day. */
const SKIES = ['stars', 'moon', 'flakes', 'rain', 'clouds', 'lights', 'falling'];
const small = new Map();
function sheet(cols, rows) { const id = `${cols}x${rows}`; if (!small.has(id)) { const c = document.createElement('canvas'); c.width = cols; c.height = rows; small.set(id, c.getContext('2d', { willReadFrequently: true })); } return small.get(id); }

/** Draws film n at a time in beats on a canvas of w by h. day sets the sky. Small canvases show a part of the stage; zoom sets how much. */
export function frame(ctx, n, beat, { w, h, day = 0, month = 0, still = false, zoom = 0 }) {
  const step = w < 700 ? 4.4 : Math.max(7, w / 212), cols = Math.ceil(w / step), rows = Math.ceil(h / step), wide = Math.min(STAGE, Math.max(zoom || (w < 700 ? 1060 : STAGE), (458 * w) / h)), k = cols / wide, tall = rows / k, sec = beat * BEAT, g = sheet(cols, rows);
  const paint = () => { g.setTransform(1, 0, 0, 1, 0, 0); g.globalAlpha = 1; g.clearRect(0, 0, cols, rows); const from = Math.max(0, Math.min(STAGE - wide, looked() - wide / 2)); g.setTransform(k, 0, 0, k, -from * k, rows - FLOOR * k); begin(g, beat, sec); FILMS[n](); return from; };
  let from = paint(); if (still) from = paint();
  const px = g.getImageData(0, 0, cols, rows).data, sky = SKIES[((day % 7) + 7) % 7], own = ownMoon(), winter = month < 2 || month > 10, sets = new Map(), add = (x, y, r, c) => { const s = sets.get(c); if (s) s.push(x, y, r); else sets.set(c, [x, y, r]); };
  for (let y = 0; y < rows; y++) for (let x = 0; x < cols; x++) {
    const i = (y * cols + x) * 4, a = px[i + 3] / 255, dark = px[i] + px[i + 1] + px[i + 2] < 190;
    if (a > 0.1 && !dark) { add(x, y, 0.26 + a * 0.74, `rgb(${px[i] & 248} ${px[i + 1] & 248} ${px[i + 2] & 248})`); continue; } if (a >= 0.5) continue;
    const sx = x + Math.round(from * k * 0.25), v = rnd(sx * 1.37 + y * 71.3, day + 1), high = 1 - y / rows; let r = 0.15, c = '#8f6bb8';
    if (v > (sky === 'clouds' ? 0.996 : 0.987)) { r = 0.34 + 0.2 * Math.sin(sec * 2 + v * 9000); c = '#fbbd23'; }
    if (sky === 'moon' && !own) { const mx = x - cols * 0.86, my = y - rows * 0.2, q = Math.hypot(mx, my) / (cols * 0.028); if (q < 1) { r = 1; c = '#fbbd23'; } else if (q < 1.9) { r = 0.3 * (1.9 - q) + 0.15; c = '#fbbd23'; } }
    if (sky === 'lights') { const q = Math.sin(x * 0.045 + sec * 0.25 + Math.sin(x * 0.02 - sec * 0.16) * 2), m = high - 0.66 - 0.12 * q; if (m > 0 && m < 0.3) { r = 0.16 + 0.42 * (1 - Math.abs(m - 0.13) / 0.17) * (0.7 + 0.3 * Math.sin(x * 0.8)); c = q > 0 ? '#cdb4ee' : '#ff8552'; r = Math.max(0.15, r); } }
    if (sky === 'clouds') { const q = Math.sin((x + sec * 1.1) * 0.06) + Math.sin((x + sec * 0.7) * 0.13 + 2) * 0.6 + Math.sin((x - sec * 0.5) * 0.31) * 0.25, m = 1 - Math.abs(high - 0.84) / (0.05 + Math.max(0, q) * 0.07); if (q > 0.1 && m > 0) { r = 0.16 + 0.34 * m; c = '#cdb4ee'; } }
    add(x, y, r, c);
  }
  const fall = (count, speed, drift, r, c, tail = 0) => { for (let i = 0; i < count; i++) { const v = 0.6 + rnd(i, 5) * 0.8, y = (rnd(i, 3) * rows + sec * speed * v) % rows, x = (rnd(i, 4) * cols + sec * drift * v + (tail ? 0 : Math.sin(sec + i) * 2)) % cols; for (let j = 0; j <= tail; j++) { const fx = Math.floor(x - j * drift * 0.02), fy = Math.floor(y - j); if (fx < 0 || fy < 0) continue; const q = (fy * cols + fx) * 4; if (px[q + 3] < 26) add(fx, fy, r, c); } } };
  if (sky === 'flakes') winter ? fall(Math.round(cols * 0.42), 7, 2, 0.6, '#ffffff') : fall(Math.round(cols * 0.16), 1.2, 1.5, 0.5 + 0.2 * Math.sin(sec * 3), '#fbbd23');
  if (sky === 'rain') fall(Math.round(cols * 0.3), 34, 5, 0.42, '#cdb4ee', 2);
  if (sky === 'falling') for (let i = 0; i < 2; i++) { const t = (sec * 0.16 + i * 0.5) % 1, sx = cols * (0.15 + 0.6 * rnd(Math.floor(sec * 0.16 + i * 0.5) + i * 7, day)), q = t * 5; if (q < 1) for (let j = 0; j < 12; j++) { const x = Math.floor(sx + q * cols * 0.22 - j), y = Math.floor(rows * 0.06 + q * rows * 0.26 - j * 0.45); if (x >= 0 && y >= 0 && x < cols && px[(y * cols + x) * 4 + 3] < 26) add(x, y, 0.8 - j * 0.055, j ? '#fbbd23' : '#ffffff'); } }
  ctx.clearRect(0, 0, w, h); const s = w / cols;
  for (const [c, list] of sets) { ctx.fillStyle = c; ctx.beginPath(); for (let i = 0; i < list.length; i += 3) { const r = Math.max(0.35, list[i + 2] * s * 0.46), x = (list[i] + 0.5) * s, y = (list[i + 1] + 0.5) * s; if (r < 0.9) ctx.rect(x - r, y - r, r * 2, r * 2); else { ctx.moveTo(x + r, y); ctx.arc(x, y, r, 0, 6.2832); } } ctx.fill(); }
  return now();
}

const root = document.documentElement;
export const calm = () => matchMedia('(prefers-reduced-motion: reduce)').matches || root.classList.contains('a-motion');
/** Ends the film that is running. Only one runs at a time, the one somebody came to last. */
let halt = null;
/** Film n on the page. It starts by itself when it comes into view, plays once and rests on its last picture or on the one of rest. view says where on the screen it starts. tell(beat) is called at every new sentence, tell(-1) at the end. */
export function film(canvas, { n, day, month, rest = 4.98, view = { threshold: 0.35 }, tell = () => {} }) {
  let beat = rest, run = 0, seen = false, last = -1, size = { w: 0, h: 0 };
  const paint = (still) => { if (!size.w) return; const ctx = canvas.getContext('2d'), d = Math.min(2, devicePixelRatio || 1); ctx.setTransform(d, 0, 0, d, 0, 0); frame(ctx, n, beat, { ...size, day, month, still }); };
  const end = () => { cancelAnimationFrame(run); run = 0; if (halt === end) halt = null; beat = rest; paint(true); last = -1; tell(-1); };
  const play = () => {
    halt?.(); if (calm()) return end(); halt = end; const start = performance.now(); let drawn = 0;
    const tick = (at) => { beat = Math.max(0, (at - start) / 1000 / BEAT); if (calm() || beat >= 4.98) return end(); const b = Math.floor(beat); if (b !== last) tell(last = b); if (at - drawn > 38) { drawn = at; paint(); } run = requestAnimationFrame(tick); };
    run = requestAnimationFrame(tick);
  };
  new ResizeObserver(() => { const { width: w, height: h } = canvas.getBoundingClientRect(), d = Math.min(2, devicePixelRatio || 1); if (!w || (w === size.w && h === size.h)) return; size = { w, h }; canvas.width = Math.round(w * d); canvas.height = Math.round(h * d); paint(true); canvas.dataset.ready = '1'; }).observe(canvas);
  new IntersectionObserver(([e]) => { if (e.isIntersecting && !seen) { seen = true; play(); } else if (!e.isIntersecting) { if (run) end(); seen = false; } }, view).observe(canvas);
  document.addEventListener('still', () => { if (run) end(); }); canvas.addEventListener('click', () => (run ? end() : play()));
  return (i, d) => { n = i; day = d; if (seen) play(); else end(); };
}
