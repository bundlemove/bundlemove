// The parts of the 52 films (films.js): people, animals, vehicles, buildings, weather. All drawn on a small canvas that film.js turns into dots.
// The stage is 1600 wide. 0,0 is the left end of the ground, up is negative. Colour is the colour of the dots, opacity their size.
export const C = '#ff8552', A = '#fbbd23', P = '#cdb4ee', W = '#ffffff', N = '#24103c';
let g, K = 0, T = 0, focus = 800;
/** True when the scene has a sun or a moon of its own, so that the sky does not add a second one. */
export const ownMoon = () => orb;
let orb = false, dark = false;
/** Before every frame: the canvas, the time in beats and in seconds. */
export const begin = (ctx, beat, sec) => { orb = dark = false; focus = 800; g = ctx; K = beat; T = sec; };
export const looked = () => focus;
export const now = () => T;
/** How high a building may be here, so that its top is still in the picture. */
const fit = (high) => { const m = g.getTransform(); return Math.min(1, (m.f / m.d - 8) / high); };
const clamp = (t) => Math.max(0, Math.min(1, t)), soft = (t) => t * t * (3 - 2 * t);
export const mix = (a, b, t) => a + (b - a) * t;
/** From 0 to 1 while the film goes from beat a to beat b. */
export const on = (a, b = a + 1) => soft(clamp((K - a) / (b - a)));
export const lin = (a, b = a + 1) => clamp((K - a) / (b - a));
/** From x to y while the film goes from beat a to beat b. */
export const go = (a, b, x, y) => mix(x, y, on(a, b));
/** Small screens show a part of the stage, around x. */
export const look = (x) => { focus = x; };
export const rnd = (i, s = 1) => { const n = Math.sin(i * 127.1 + s * 311.7) * 43758.5453; return n - Math.floor(n); };
export const many = (n, f) => { for (let i = 0; i < n; i++) f(i); };
export const at = (x, y, k, f, turn = 0) => { g.save(); g.translate(x, y); if (turn) g.rotate(turn); g.scale(Array.isArray(k) ? k[0] : k, Array.isArray(k) ? k[1] : k); f(); g.restore(); };
export const fade = (o, f) => { if (o <= 0) return; g.save(); g.globalAlpha *= o; f(); g.restore(); };
/** Shows only what is inside the rectangle. */
export const only = (x, y, w, h, f) => { g.save(); g.beginPath(); g.rect(x, y, w, h); g.clip(); f(); g.restore(); };
/** One scene, from beat a to beat b. How one turns into the next is in film.js. */
export const shot = (a, b, f) => { if (K < a || K >= b) return; focus = 800; fade(1, () => f((K - a) / (b - a))); };

// Effects
/** Light around something. It lies behind what is already there. */
export const glow = (x, y, r, c = A, o = 0.5) => { if (r <= 0) return; const l = g.createRadialGradient(x, y, 0, x, y, r); l.addColorStop(0, c + Math.round(o * 255).toString(16).padStart(2, '0')); l.addColorStop(1, c + '00'); g.save(); g.globalCompositeOperation = 'destination-over'; g.fillStyle = l; g.fillRect(x - r, y - r, r * 2, r * 2); g.restore(); };
/** The light of a van at night. */
const beam = (x, y, far = 420) => { const l = g.createLinearGradient(x, 0, x + far, 0); l.addColorStop(0, A + '99'); l.addColorStop(1, A + '00'); g.save(); g.globalCompositeOperation = 'destination-over'; g.fillStyle = l; g.beginPath(); g.moveTo(x, y - 12); g.lineTo(x + far, y - 110); g.lineTo(x + far, y + 70); g.lineTo(x, y + 12); g.fill(); g.restore(); };
/** Dust where something lands. t from 0 to 1. */
export const puff = (x, y, t, r = 90, c = W) => { if (t > 0 && t < 1) many(14, (i) => { const a = Math.PI * (i / 13), v = r * (0.6 + 0.5 * rnd(i, 11)) * (1 - (1 - t) ** 2); dot(x - Math.cos(a) * v, y - Math.sin(a) * v * 0.42, 15 * (1 - t) + 3, c, 1 - t * 0.7); }); };
/** The picture shakes for a moment when something hits at beat a. */
export const jolt = (a, h = 16) => { const t = (K - a) / 0.14; if (t > 0 && t < 1) g.translate(h * Math.sin(t * 24) * (1 - t), h * 0.6 * Math.cos(t * 30) * (1 - t)); };
/** Small stars that rise and go out. */
export const sparks = (x, y, c = W, r = 90) => many(10, (i) => { const t = (T * (0.3 + 0.2 * rnd(i, 21)) + i / 10) % 1; star(x + (rnd(i, 22) - 0.5) * 2 * r, y - t * r, 13 * Math.sin(t * 3.14), i % 3 ? c : A); });
/** The wind of a fast ride. */
export const rush = (v = 260) => many(8, (i) => { const s = 0.7 + rnd(i, 41) * 0.8, x = ((rnd(i, 42) * 2000 - T * v * 1.7 * s) % 2000 + 2000) % 2000 - 200, y = -130 - rnd(i, 43) * 210; line([x, y, x + 50 + 70 * s, y], W, 5, 0.45); });

const ink = (c, o, f) => { g.save(); g.globalAlpha *= o; g.fillStyle = g.strokeStyle = c; f(); g.restore(); };
export const box = (x, y, w, h, c = P, o = 1, r = 4) => ink(c, o, () => { g.beginPath(); g.roundRect(x, y, w, h, Math.min(r, Math.abs(w) / 2, Math.abs(h) / 2)); g.fill(); });
export const dot = (x, y, r, c = P, o = 1) => ink(c, o, () => { g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.fill(); });
export const ring = (x, y, r, c = P, w = 8, o = 1) => ink(c, o, () => { g.lineWidth = w; g.beginPath(); g.arc(x, y, Math.max(0, r), 0, 7); g.stroke(); });
export const oval = (x, y, a, b, c = P, o = 1, turn = 0) => ink(c, o, () => { g.beginPath(); g.ellipse(x, y, a, b, turn, 0, 7); g.fill(); });
const paths = new Map(), path = (d) => paths.get(d) || paths.set(d, new Path2D(d)).get(d);
export const way = (d, c = P, o = 1) => ink(c, o, () => g.fill(path(d)));
export const line = (pts, c = P, w = 10, o = 1) => ink(c, o, () => { g.lineWidth = w; g.lineCap = g.lineJoin = 'round'; if (typeof pts === 'string') return g.stroke(path(pts)); g.beginPath(); for (let i = 0; i < pts.length; i += 2) g[i ? 'lineTo' : 'moveTo'](pts[i], pts[i + 1]); g.stroke(); });
/** Letters and figures. Anything below 100 would be unreadable in dots, apart from figures on a thing. */
export const num = (s, x, y, size, c = A, o = 1) => ink(c, o, () => { if (size >= 60 && size < 104 && c !== N) size = 104; if (size >= 104 && g.getTransform().b === 0) y = Math.max(y, size * 0.72 - 352); g.font = `700 ${size}px Sign, Barlow, system-ui, sans-serif`; g.textAlign = 'center'; g.direction = 'ltr'; g.fillText(s, x, y); });
/** Counts up to n while the film goes from beat a to beat b. */
export const count = (n, a, b, x, y, size = 110, c = A) => num(Math.round(n * on(a, b)).toLocaleString('en-US'), x, y, size, c);

// Ground and sky
export const ground = (o = 0.34, c = P) => box(-100, 0, 1800, 200, c, o, 0);
export const hills = (o = 0.2, s = 0, h = 90) => ink(P, o, () => { g.beginPath(); g.moveTo(-100, 4); for (let x = -100; x <= 1700; x += 20) g.lineTo(x, -h * (0.55 + 0.3 * Math.sin((x + s) / 170) + 0.25 * Math.sin((x + s) / 71))); g.lineTo(1700, 4); g.fill(); });
/** The road, its yellow marks rolling by. */
export const road = (s = 0, o = 0.3) => { ground(o); many(14, (i) => box(((i * 130 - s) % 1820 + 1820) % 1820 - 130, 44, 76, 11, A, 1, 5)); };
export const bob = (h = 8, s = 1.7, d = 0) => h * Math.sin(T * s + d);
export const star = (x, y, r = 8, c = W, o = 0.9) => many(2, (i) => line(i ? [x - r, y, x + r, y] : [x, y - r, x, y + r], c, r * 0.5, o));
export const shine = (x, y, r = 30, c = A) => many(8, (i) => { const a = i * 0.785 + T * 0.4, k = 1 + 0.18 * Math.sin(T * 4 + i); line([x + Math.cos(a) * r, y + Math.sin(a) * r, x + Math.cos(a) * r * 1.5 * k, y + Math.sin(a) * r * 1.5 * k], c, r * 0.16, 0.9); });
export const moon = (x, y, r = 46) => { orb = dark = true; glow(x, y, r * 2.6); dot(x, y, r, A, 1); dot(x + r * 0.45, y - r * 0.2, r * 0.82, N, 1); };
export const sun = (x, y, r = 50) => { orb = true; glow(x, y, r * 2.8); dot(x, y, r, A, 1); };
export const snow = (n = 90, wind = 40, v = 90, c = W) => many(n, (i) => { const s = 0.6 + rnd(i, 9), x = ((rnd(i) * 1800 + T * wind * s * 4) % 1800 + 1800) % 1800 - 100, y = ((rnd(i, 2) * 900 + T * v * s) % 900) - 820; dot(x, y, 5 + 4 * rnd(i, 5), c, 0.9); });
export const rain = (n = 70, wind = 60) => many(n, (i) => { const y = ((rnd(i, 2) * 900 + T * 620) % 900) - 820, x = ((rnd(i) * 1800 + T * wind * 3) % 1800) - 100; line([x, y, x + wind * 0.2, y + 34], P, 5, 0.8); });
export const smoke = (x, y, k = 1, c = P, wind = -1) => many(6, (i) => { const t = (T * 0.45 + i / 6) % 1; dot(x + wind * t * 120 * k + 8 * Math.sin(i * 9), y - t * 90 * k, (10 + t * 26) * k, c, 0.75 * (1 - t)); });
export const splash = (x, y, t, c = W) => { if (t > 0 && t < 1) many(11, (i) => { const a = -0.3 - i * 0.255, v = 150 + 110 * rnd(i, 7); dot(x + Math.cos(a) * v * t * 1.2, y + Math.sin(a) * v * t * 1.7 + 300 * t * t, 13 * (1 - t * 0.6), c, 1); }); };
export const party = (x, y, c = A) => many(3, (j) => { const t = (T * 0.6 + j / 3) % 1, px = x + (rnd(j, 31) - 0.5) * 520, py = y + (rnd(j, 32) - 0.5) * 120; many(14, (i) => dot(px + Math.cos(i * 0.449) * t * 110, py + Math.sin(i * 0.449) * t * 110 + 40 * t * t, 8 * (1 - t) + 2, [c, C, W][j], 1 - t * 0.7)); });
export const ask = (x, y, k = 1, c = A) => num('?', x, y, 150 * Math.max(k, 0.7), c);

// People and animals, all looking to the right. step: how fast the legs go, 0 stands still.
const leg = (x, y, h, w, c, a) => line([x, y, x + Math.sin(a) * h * 0.5, y + h * (1 - 0.12 * Math.abs(Math.sin(a)))], c, w);
/** A person, 100 high. arm: down, up, push, wave, hold */
export const man = (x, y = 0, k = 1, { c = C, dir = 1, step = 0, arm = 'down', hat = '', phase = 0, skirt = false } = {}) => at(x, y - (step ? 3 * Math.abs(Math.sin(T * step + phase)) : 0), [k * dir, k], () => {
  const s = step ? Math.sin(T * step + phase) * 0.9 : 0.18; if (skirt) way('M-12 -66H12L26 -18H-26Z', c); leg(-4, -36, 35, 11, c, s); leg(4, -36, 35, 11, c, -s); line([0, -64, 0, -40], c, 26); dot(0, -88, 14, c === P ? A : P); const h = c === P ? W : A;
  const w = Math.sin(T * 9 + phase) * 8; if (arm === 'down') { line([-4, -66, -16 - s * 8, -40], c, 8); line([4, -66, 16 - s * 8, -40], c, 8); } if (arm === 'up') line([-6, -66, -22, -104, -6, -66, 6, -66, 22, -104], c, 8); if (arm === 'push') line([2, -64, 36, -58], c, 9); if (arm === 'wave') line([4, -66, 24 + w, -106], c, 8); if (arm === 'hold') line([2, -60, 30, -50], c, 9);
  if (hat === 'cap') { const q = c === A ? C : h; box(-16, -106, 32, 13, q, 1, 4); box(8, -98, 18, 6, q, 1, 2); } if (hat === 'top') { const q = c === A ? C : h; box(-22, -102, 44, 8, q, 1, 2); box(-13, -128, 26, 28, q, 1, 2); } if (hat === 'helmet') way('M-18 -92A18 18 0 0 1 18 -92Z', h); if (hat === 'bun') dot(-10, -102, 8, h);
});
const legs4 = (xs, y, h, w, c, step, phase = 0) => xs.forEach((x, i) => leg(x, y, h, w, c, step ? Math.sin(T * step + phase + i * 2.2) * 0.9 : 0.1 * (i % 2 ? 1 : -1)));
export const dog = (x, y = 0, k = 1, { c = W, step = 0, phase = 0 } = {}) => at(x, y - (step ? 5 * Math.abs(Math.sin(T * step + phase)) : 0), k, () => { legs4([-22, -15, 14, 20], -24, 23, 7, c, step, phase); box(-28, -40, 54, 20, c, 1, 9); way('M16 -36L24 -58L30 -50L48 -44L44 -34L28 -28Z', c); line([-26, -36, -40, -52], c, 8); });

// Things
export const carton = (x, y, w, h, c = A) => { box(x, y - h, w, h, c, 1, 5); box(x + w / 2 - w * 0.08, y - h, w * 0.16, h * 0.42, W, 0.95, 0); };
export const sofa = (x, y, k = 1, c = W) => at(x, y, k, () => { box(12, -76, 148, 46, c, 1, 14); box(0, -52, 34, 44, c, 1, 11); box(138, -52, 34, 44, c, 1, 11); box(20, -38, 132, 28, c, 1, 6); box(10, -10, 12, 10, P); box(150, -10, 12, 10, P); });
export const chair = (x, y, k = 1, c = A, turn = 0) => at(x, y, k, () => { line([-20, 0, -20, -84], c, 10); line([-20, -42, 24, -42, 24, 0], c, 10); }, turn);
export const table = (x, y, k = 1, legs = 1, c = A) => at(x, y, k, () => { box(-90, -84, 180, 16, c, 1, 6); if (legs > 0) [-70, 0, 70].forEach((a) => line([a, -72, a * 1.08, -72 + 70 * legs], c, 12)); });
export const fridge = (x, y, k = 1, turn = 0) => at(x, y, k, () => { box(-32, -120, 64, 120, W, 1, 8); line([-30, -78, 30, -78], N, 6); line([18, -106, 18, -90], C, 6); line([18, -66, 18, -36], C, 6); }, turn);
export const coin = (x, y, r = 24, c = A) => { dot(x, y, r, c); ring(x, y, r * 0.62, N, r * 0.14, 0.8); };
export const wheel = (x, y, r, turn = 0, c = A, spokes = 4) => { ring(x, y, r, c, Math.max(8, r * 0.24)); many(spokes, (i) => { const a = turn + (i * Math.PI) / spokes; line([x - Math.cos(a) * r, y - Math.sin(a) * r, x + Math.cos(a) * r, y + Math.sin(a) * r], c, 6); }); };
export const clock = (x, y, r, hour) => { dot(x, y, r, W); ring(x, y, r, A, r * 0.16); const a = (hour / 12) * 6.283 - 1.571, m = (hour % 1) * 6.283 - 1.571; line([x, y, x + Math.cos(a) * r * 0.45, y + Math.sin(a) * r * 0.45], N, r * 0.16); line([x, y, x + Math.cos(m) * r * 0.7, y + Math.sin(m) * r * 0.7], N, r * 0.12); };
export const page = (x, y, s, k = 1) => at(x, y, k, () => { box(-60, -120, 120, 120, W, 1, 10); box(-60, -120, 120, 30, C, 1, 8); num(s, 0, -16, 78, N); });

// Vehicles. roll: how far they have gone, so that the wheels turn.
export const van = (x, y = 0, k = 1, load = null, roll = x) => at(x, y, k, () => { box(0, -250, 330, 236, C, 1, 18); box(20, -230, 290, 190, N, 1, 8); if (load) at(34, -44, 1, load); way('M342 -14V-196H420Q440 -196 450 -178L486 -104Q490 -96 490 -86V-14Z', C); way('M364 -174H412Q420 -174 424 -166L450 -110H364Z', N); [90, 410].forEach((w) => { dot(w, -6, 38, N); dot(w, -6, 28, A); const a = roll / 28; dot(w + Math.cos(a) * 14, -6 + Math.sin(a) * 14, 6, N, 0.7); }); if (dark) beam(488, -52); });
export const bike = (x, y = 0, k = 1, { rider = true, c = C, load = null, pedals = true, step = 8 } = {}) => at(x, y, k, () => { wheel(-46, -28, 28, x / 28, W, 3); wheel(46, -28, 28, x / 28, W, 3); line([-46, -28, -18, -68, 30, -68, 0, -28, -46, -28], c, 8); line([46, -28, 28, -84, 42, -90], c, 8); if (load) at(-50, -62, 1, load); if (rider) { line([-16, -76, 2, -126], A, 22); dot(10, -148, 14, A); line([4, -116, 36, -90], A, 8); const a = T * step; line(pedals ? [-12, -74, 18, -52, 2 + Math.cos(a) * 12, -28 + Math.sin(a) * 12] : [-12, -74, 10, -40, 6 + Math.cos(a) * 34, -2 - 12 * Math.max(0, Math.sin(a))], A, 10); } });

// Buildings
/** A row of houses from the same seed. */
export const houses = (x, n = 6, s = 1, o = 0.36, k = 1, lit = 0.35) => { let a = x; many(n, (i) => { const w = (54 + rnd(i, s) * 34) * k, h = (80 + rnd(i, s + 1) * 120) * k; box(a, -h, w, h, P, o, 2); if (lit) many(6, (j) => { if (rnd(i * 7 + j, s + 2) < lit) box(a + 10 * k + (j % 2) * w * 0.45, -h + 16 * k + Math.floor(j / 2) * 32 * k, 14 * k, 16 * k, A, 1, 2); }); a += w + 7 * k; }); };
export const home = (x, y = 0, k = 1, { c = P, roof = C, lit = 1, o = 0.95 } = {}) => at(x, y, k, () => { box(-60, -84, 120, 84, c, o, 2); way('M-76 -80L0 -142L76 -80Z', roof); box(-14, -48, 30, 48, N, 1, 2); box(-46, -64, 24, 24, lit ? A : N, 1, 2); box(26, -64, 24, 24, lit ? A : N, 1, 2); });
export const berlin = (x, k = 1, o = 0.85) => at(x, 0, k, () => { [[-250, 120], [-180, 165], [-110, 100], [50, 130], [115, 180], [190, 110]].forEach(([a, h]) => box(a, -h, 62, h, P, 0.35, 3)); way('M-20 0L-9 -330H9L20 0Z', P, o); dot(0, -355, 42, P); way('M-7 -390L-3 -560H3L7 -390Z', P, o); box(-46, -362, 92, 12, A, 1, 4); });
const spire = (x, o) => way(`M${x - 46} 0V-230L${x - 34} -270L${x} -470L${x + 34} -270L${x + 46} -230V0Z`, P, o);
export const dom = (x, k = 1, o = 0.85) => at(x, 0, k, () => { spire(-56, o); spire(56, o); way('M-20 0V-250L0 -300L20 -250V0Z', P, o); way('M104 0V-190L150 -230H330V0Z', P, o * 0.75); way('M200 -230L216 -330L232 -230Z', P, o); dot(0, -190, 17, A); });
export const church = (x, y = 0, k = 1, { c = P, roof = C, o = 1, lit = 1 } = {}) => at(x, y, k, () => { box(-120, -120, 170, 120, c, o, 2); way('M-134 -116L-102 -180H32L60 -116Z', roof); box(42, -190, 62, 190, c, o, 2); way('M34 -186L73 -290L112 -186Z', roof); line([73, -290, 73, -318], W, 6); line([63, -306, 83, -306], W, 6); many(3, (i) => way(`M${-98 + i * 50} -40V-82A12 12 0 0 1 ${-74 + i * 50} -82V-40Z`, lit ? A : N)); dot(73, -150, 12, lit ? A : N); });
export const castle = (x, y = 0, k = 1, c = P) => at(x, y, k, () => { box(-110, -110, 220, 110, c, 0.9, 2); [-130, 86].forEach((a) => { box(a, -160, 46, 160, c, 1, 2); way(`M${a - 8} -156L${a + 23} -222L${a + 54} -156Z`, C); }); box(-30, -140, 60, 60, c, 1, 2); way('M-38 -136L0 -196L38 -136Z', C); many(5, (i) => box(-78 + i * 34, -84, 16, 26, A, 1, 3)); way('M-16 0V-36A16 16 0 0 1 16 -36V0Z', N); });
export const tree = (x, y = 0, k = 1, c = P) => at(x, y, k, () => { line([0, 0, 0, -50], c, 12); dot(0, -84, 38, c, 0.75); dot(-26, -62, 26, c, 0.75); dot(26, -62, 26, c, 0.75); });
export const fir = (x, y = 0, k = 1, c = P) => at(x, y, k, () => { box(-6, -24, 12, 24, c); [0, 1, 2].forEach((i) => way(`M${-46 + i * 11} ${-20 - i * 36}L0 ${-84 - i * 36}L${46 - i * 11} ${-20 - i * 36}Z`, c, 0.75)); });
export const palm = (x, y = 0, k = 1) => at(x, y, k, () => { line('M0 0Q10 -70 -4 -130', A, 12); [[-64, -128], [-48, -164], [44, -166], [60, -130], [0, -176]].forEach(([a, b]) => line(`M-4 -130Q${a * 0.5} ${b - 18} ${a} ${b + 16}`, P, 12)); });
export const city = (x, k = 1, o = 0.5) => at(x, 0, k, () => [[0, 150], [64, 230], [126, 180], [186, 320], [250, 210], [312, 270], [376, 160]].forEach(([a, h], i) => { box(a, -h, 54, h, P, o, 2); if (i === 3) way('M186 -318L213 -392L240 -318Z', P, o); many(5, (j) => { if (rnd(i * 5 + j, 77) > 0.4) box(a + 12 + (j % 2) * 20, -h + 22 + j * 24, 11, 13, A, 1, 1); }); }));
export const frame = (x, y, k = 1, turn = 0) => at(x, y, k, () => { box(-52, -136, 104, 136, A, 1, 4); box(-38, -122, 76, 108, N, 1, 2); way('M-30 -16Q-30 -62 0 -64Q30 -62 30 -16Z', C); way('M-22 -62Q-24 -110 0 -112Q24 -110 22 -62Z', P); dot(0, -84, 15, W); }, turn);

/** How every film ends: the van stops between Berlin and Cologne, with something from the story in it, and drives on. */
export const ending = (load) => shot(4, 9, () => { jolt(4.75, 7); const x = go(4, 4.75, -640, 545) + 1350 * lin(5.5, 5.95) ** 2, still = K > 4.75 && K < 5.5; berlin(430, fit(560)); dom(1130, fit(470)); road(0); van(x, 32, 1, load, x); at(x, 32, 1, () => beam(488, -52, 300)); if (still) { puff(x + 90, 36, lin(4.74, 4.95), 110); puff(x + 410, 36, lin(4.74, 4.95), 110); sparks(x + 150, -236, W, 120); fade(Math.min(1, (K - 4.75) * 8, (5.5 - K) * 8), () => { party(330, -240); party(1290, -250, W); }); } else many(3, (i) => dot(x - 40 - i * 46, 34 + bob(5, 9, i), 15 - i * 3, P, 0.8)); look(790); });
export const goods = () => { sofa(0, 0, 1); carton(188, 0, 66, 60); carton(194, -60, 48, 42, P); carton(40, -76, 66, 42, P); };
