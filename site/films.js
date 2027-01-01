// The 52 films, one for each week, in the order of site/stories.mjs. All of them are drawn here and show nobody real.
// The first, the plainest and the last scenes: 0 to 4 are four of the sentences, 4 to 5.9 is the van at the end. Three more scenes for each are in films-more.js.
import { C, A, P, W, N, mix, on, lin, go, look, rnd, many, at, fade, only, shot, box, dot, ring, oval, way, line, num, ask, now, page, ground, hills, road, bob, star, shine, moon, sun, snow, rain, smoke, splash, party, man, dog, carton, sofa, chair, table, fridge, coin, clock, van, bike, houses, home, tree, fir, palm, city, castle, church, ending, goods, jolt, puff } from './film-parts.js';
const T = () => now(), walk = { step: 8 }, go1 = (a, b) => (on(b - 0.02, b) ? {} : walk);

// People
export const me = (x, y = 0, k = 1.7, o = {}) => man(x, y, k, { c: W, ...o });
export const mover = (x, y = 0, k = 1.7, o = {}) => man(x, y, k, { c: C, hat: 'cap', ...o });
/** Somebody who carries a box. */
export const lift = (x, y = 0, k = 1.6, o = {}, c = A) => { man(x, y, k, { c: C, hat: 'cap', arm: 'push', step: 8, ...o }); const d = o.dir || 1; carton(x + d * 46 * k - 27 * k, y - 42 * k, 54 * k, 44 * k, c); };
// Places
export const street = (o = 0.3) => { houses(0, 22, 9, o); road(0); };
export const indoor = () => { box(-100, -400, 1800, 400, P, 0.1, 0); ground(0.36); };
export const pane = (x, y = -290, c = A, k = 1) => at(x, y, k, () => { box(-60, 0, 120, 130, c, 0.85, 4); line([0, 0, 0, 130], N, 8); line([-60, 62, 60, 62], N, 8); });
export const facade = (x, w, floors, { c = P, lit = 0.5, door = N } = {}) => { const h = floors * 84 + 20; box(x, -h, w, h, c, 0.5, 2); box(x - 8, -h - 12, w + 16, 14, c); const n = Math.floor(w / 62); many(floors * n, (i) => { const r = Math.floor(i / n), q = i % n; if (r === floors - 1 && q === Math.floor(n / 2)) return; box(x + 16 + q * ((w - 20) / n), -h + 18 + r * 84, 34, 48, A, rnd(i, x) < lit ? 1 : 0.28, 2); }); box(x + w / 2 - 26, -74, 52, 74, door, 1, 2); };
/** A stairwell, drawn smaller so that the top fits into the picture. */
export const well = (f) => () => at(180, 0, 0.78, () => { box(-900, -900, 3600, 900, P, 0.1, 0); box(-900, 0, 3600, 300, P, 0.36, 0); f(); });
export const stair = (x, n, dx = 56, dy = 42, y = 0) => many(n, (i) => box(x + i * dx, y - (i + 1) * dy, dx + 1, (i + 1) * dy + 2, P, 0.5, 0));
/** The van with a door that comes down in front of the load: u from 0, open, to 1, shut. */
export const shut = (x, k, load, u = 0, roll = x, y = 32) => { van(x, y, k, load, roll); if (u > 0) at(x, y, k, () => { box(20, -230, 290, 190 * u, C, 1, 3); many(Math.floor(5 * u), (i) => box(32, -212 + i * 36, 266, 8, N, 0.4, 0)); }); };
// Signs
export const tick = (x, y, k = 1, c = A) => line([x - 34 * k, y, x - 8 * k, y + 28 * k, x + 38 * k, y - 32 * k], c, 17 * k);
export const cross = (x, y, k = 1, c = C) => { line([x - 30 * k, y - 30 * k, x + 30 * k, y + 30 * k], c, 16 * k); line([x + 30 * k, y - 30 * k, x - 30 * k, y + 30 * k], c, 16 * k); };
export const coins = (x, y, n, r = 36) => many(Math.round(n), (i) => coin(x, y - r * 0.6 - i * r * 0.62, r));
export const paper = (x, y, k = 1, lines = 5, c = W) => at(x, y, k, () => { box(-52, -140, 104, 140, c, 1, 5); many(lines, (i) => box(-36, -118 + i * 22, i % 2 ? 50 : 70, 9, P, 1, 0)); });
export const phone = (x, y, k = 1, ringing = false) => at(x, y, k, () => { box(-32, -124, 64, 124, W, 1, 10); box(-23, -108, 46, 84, N, 1, 3); dot(0, -12, 7, P); if (ringing) [-1, 1].forEach((d) => many(2, (i) => line([d * (48 + i * 20), -100, d * (60 + i * 22), -62, d * (48 + i * 20), -24], A, 8, 0.4 + 0.6 * Math.abs(Math.sin(T() * 5 + i))))); }, ringing ? 0.1 * Math.sin(T() * 28) : 0);
export const bubble = (x, y, k, f) => at(x, y, k, () => { box(-130, -90, 260, 150, W, 0.95, 40); way('M-70 52L-104 104L-20 56Z', W); f(); });
export const five = (x, y, r, c = A) => { let d = ''; for (let i = 0; i < 10; i++) { const a = -1.571 + i * 0.6283, q = i % 2 ? r * 0.44 : r; d += `${i ? 'L' : 'M'}${(x + Math.cos(a) * q).toFixed(1)} ${(y + Math.sin(a) * q).toFixed(1)}`; } way(`${d}Z`, c); };
const swarm = (x, y, t, r = 90) => { if (t > 0 && t < 1) many(12, (i) => dot(x + Math.cos(i * 0.524) * r * t, y + Math.sin(i * 0.524) * r * t, 9 * (1 - t) + 2, i % 2 ? A : W)); };
// Things
export const plant = (x, y = 0, k = 1, sad = 0) => at(x, y, k, () => { way('M-32 -52H32L24 0H-24Z', C); many(7, (i) => { const a = (i - 3) * (0.3 + sad * 0.24), h = 118 - Math.abs(i - 3) * 10 - sad * 30, ex = Math.sin(a) * h, ey = -52 - Math.cos(a) * h; line(`M0 -52Q${ex * 0.35} ${ey - 16 + sad * 30} ${ex} ${ey + sad * 46}`, sad > 0.5 ? P : A, 9); at(ex, ey + sad * 46, 1, () => oval(0, 0, 13, 26, sad > 0.5 ? P : A), a + sad * 1.5 * Math.sign(i - 3.1)); }); });
export const mirror = (x, y = 0, k = 1, crack = 0, turn = 0) => at(x, y, k, () => { box(-62, -190, 124, 190, A, 1, 50); box(-47, -175, 94, 160, W, 1, 40); line([-24, -60, 14, -130], P, 9); if (crack) { line([-4, -172, -20, -120, 12, -92, -14, -50, 2, -18], N, 9); line([12, -92, 44, -110], N, 8); line([-20, -120, -46, -98], N, 8); line([-14, -50, -42, -40], N, 8); } }, turn);
export const washer = (x, y = 0, k = 1, turn = 0) => at(x, y, k, () => { box(-50, -112, 100, 112, W, 1, 6); box(-40, -104, 44, 12, P, 1, 2); dot(28, -98, 7, C); dot(0, -46, 34, P); dot(0, -46, 24, N); const a = T() * 5; oval(Math.cos(a) * 9, -46 + Math.sin(a) * 9, 9, 7, A); }, turn);
export const piano = (x, y = 0, k = 1, turn = 0) => at(x, y, k, () => { box(-84, -124, 168, 120, P, 1, 4); box(-92, -132, 184, 14, A, 1, 3); box(-96, -74, 192, 22, W, 1, 2); many(9, (i) => box(-84 + i * 20, -74, 8, 12, N, 1, 0)); box(-84, -8, 24, 10, A); box(60, -8, 24, 10, A); }, turn);
export const mattress = (x, y = 0, k = 1, { turn = 0, wet = 0 } = {}) => at(x, y, k, () => { box(-104, -40, 208, 40, W, 1, 10); many(6, (i) => line([-78 + i * 31, -36, -78 + i * 31, -4], P, 6)); if (wet) box(-104, -40 * wet, 208, 40 * wet, P, 0.75, 8); }, turn);
export const wardrobe = (x, y = 0, k = 1, { turn = 0, back = 0, door = 0 } = {}) => at(x, y, k, () => { box(-62, -196, 124, 196, P, 1, 4); if (back) { many(4, (i) => line([-50, -170 + i * 46, 50, -150 + i * 46], N, 6, 0.5)); } else { line([0, -188, 0, -10], N, 7); dot(-13, -96, 7, A); dot(13, -96, 7, A); } if (door) way(`M62 -190L${62 + 62 * door} ${-176}V-10L62 -4Z`, A); }, turn);
export const bed = (x, y = 0, k = 1, { legs = 1, c = A } = {}) => at(x, y, k, () => { box(-124, -128 * legs - 8, 18, 128 * legs + 8, c, 1, 3); box(-110, -58 * legs, 226, 20, c, 1, 3); box(108, -76 * legs, 16, 76 * legs, c, 1, 3); box(-104, -90 * legs, 214, 34, W, 1, 9); box(-98, -106 * legs, 56, 22, P, 1, 8); });
export const lamp = (x, y = 0, k = 1, { turn = 0, shade = 1, lit = 0 } = {}) => at(x, y, k, () => { oval(0, -5, 34, 8, A); line([0, -6, 0, -170], A, 8); if (lit) shine(0, -186, 34, A); if (shade) way('M-46 -160L-26 -216H26L46 -160Z', C); else dot(0, -184, 15, W); }, turn);
export const cat = (x, y = 0, k = 1, { yawn = 0, c = C, dir = 1 } = {}) => at(x, y, [k * dir, k], () => { oval(0, -32, 27, 32, c); dot(4, -78, 23, c); way('M-15 -88L-15 -116L3 -97Z', c); way('M8 -97L24 -116L24 -88Z', c); line(`M-20 -10Q-56 -12 -50 ${-52 + bob(8, 3)}`, c, 9); dot(-3, -82, 4, N); dot(13, -82, 4, N); if (yawn) oval(6, -68, 8 * yawn, 9 * yawn, N); });
export const tv = (x, y = 0, k = 1, { turn = 0, lit = 0, crack = 0 } = {}) => at(x, y, k, () => { box(-92, -124, 184, 112, P, 1, 6); box(-82, -115, 164, 94, lit ? A : N, 1, 3); if (crack) { line([-50, -112, -10, -70, -44, -26], W, 6); line([-10, -70, 60, -96], W, 6); line([-10, -70, 40, -24], W, 6); } box(-34, -12, 68, 12, P); }, turn);
export const snail = (x, y = 0, k = 1) => at(x, y, k, () => { way('M-60 0Q-50 -18 0 -16L40 -14L62 -44L70 -42L60 0Z', W); dot(-4, -32, 28, C); ring(-4, -32, 14, W, 7); line([60, -40, 52, -64], W, 5); line([66, -40, 74, -64], W, 5); });
export const trash = (x, y = 0, k = 1, smell = 1) => at(x, y, k, () => { way('M-38 -88H38L30 0H-30Z', P); box(-46, -102, 92, 13, W, 1, 3); [-14, 14].forEach((a) => line([a, -74, a * 0.8, -14], N, 6)); way('M-26 -102L-10 -130L6 -104L20 -126L30 -102Z', C); if (smell) many(3, (i) => line(`M${-24 + i * 24} -140q${14 * Math.sin(T() * 3 + i)} -18 0 -34t0 -30`, A, 7, 0.9)); });
export const dresser = (x, y = 0, k = 1, { turn = 0, out = 0 } = {}) => at(x, y, k, () => { box(-72, -126, 144, 126, A, 1, 4); many(3, (i) => { const d = out * (34 - i * 6); box(-62 + d, -116 + i * 40, 124, 32, C, 1, 3); dot(d, -100 + i * 40, 6, W); }); }, turn);
export const plates = (x, y, n, k = 1) => many(n, (i) => oval(x, y - i * 9 * k, 34 * k, 6 * k, i % 2 ? P : W));
export const shelf = (x, y = 0, k = 1, turn = 0) => at(x, y, k, () => { box(-60, -190, 120, 190, A, 1, 3); many(3, (i) => { box(-50, -180 + i * 62, 100, 52, N, 1, 0); many(6, (j) => box(-46 + j * 16, -172 + i * 62 + rnd(i, j) * 12, 12, 44 - rnd(i, j) * 12, [C, W, P][(i + j) % 3], 1, 1)); }); }, turn);
export const car = (x, y = 0, k = 1, c = C) => at(x, y, k, () => { way('M-120 -22V-62Q-118 -74 -98 -76L-66 -116H46L84 -76L114 -68Q126 -62 126 -22Z', c); way('M-54 -78L-34 -104H-4V-78Z', N); way('M8 -78V-104H38L62 -78Z', N); [-72, 78].forEach((w) => { dot(w, -18, 25, N); dot(w, -18, 18, P); }); });
export const stack = (x, y, cols, rows, s = 62, pick = (i) => [A, P, W, C][i % 4]) => many(cols * rows, (i) => carton(x + (i % cols) * (s + 4), y - Math.floor(i / cols) * (s * 0.8 + 4), s, s * 0.8, pick(i)));
export const doorway = (x, k = 1, c = A, open = 0) => at(x, 0, k, () => { box(-62, -224, 124, 226, N, 1, 2); line([-62, 0, -62, -224, 62, -224, 62, 0], W, 11); if (open < 1) at(-56, 0, [1 - open * 0.8, 1], () => { box(0, -218, 112, 218, c, 1, 2); dot(94, -104, 8, N); }); });
const tape = (i) => [C, A, W][i % 3];

export const FILMS = [
  // price-that-grew
  () => {
    shot(0, 1, () => { indoor(); pane(260); me(560, 0, 2, { arm: 'hold', skirt: true }); phone(640, -96, 0.5); bubble(930, -200, 1.2, () => { coins(-30, 40, 3, 30); tick(60, -14, 0.8, C); }); stack(1230, 0, 3, 2); });
    shot(1, 2, () => { street(); const u = on(1.65, 1.9); shut(780, 1, () => many(Math.ceil(lin(1, 1.6) * 6), (i) => carton(6 + (i % 3) * 84, -Math.floor(i / 3) * 66, 78, 62, [A, P, W][i % 3])), u); if (u < 0.1) lift(go(1, 1.6, 240, 690), 20, 1.6); me(560, 30, 1.5, { arm: 'wave', skirt: true }); });
    shot(2, 3, () => { street(); shut(860, 1, null, 1); mover(720, 20, 1.8, { dir: -1, arm: 'push' }); coins(600, 20, mix(3, 7, on(2.2, 2.8)), 40); me(360, 20, 1.7, { skirt: true, arm: on(2.5, 2.6) ? 'up' : 'down' }); num('×2', 600, -290, 130, W, on(2.5, 2.7)); });
    shot(3, 4, () => { street(0.2); moon(300, -300, 40); shut(860, 1, () => { sofa(10, 0, 0.9); carton(180, 0, 72, 60); }, 1 - on(3.7, 3.95)); mover(740, 20, 1.8, { dir: -1, arm: 'push' }); me(440, 20, 1.7, { skirt: true, arm: 'push' }); many(7, (i) => { const t = lin(3.1 + i * 0.07, 3.4 + i * 0.07); if (t > 0 && t < 1) coin(mix(500, 690, t), -100 - Math.sin(t * 3.14) * 90, 24); }); });
    ending(() => { paper(54, 0, 1); sofa(112, 0, 0.84); });
  },
  // plant-in-the-cold-van
  () => {
    shot(0, 1, () => { indoor(); pane(360, -300, P); only(300, -300, 120, 130, () => snow(160)); plant(760, 0, 1.9); stack(980, 0, 4, 3); me(560, 0, 1.8, { arm: 'push' }); page(1380, -180, '1', 0.9); });
    shot(1, 2, () => { hills(0.36, T() * 70, 110, W); road(T() * 260); moon(1300, -310, 38); van(640, 32, 1.1, () => { plant(60, 0, 1 + 0.02 * Math.sin(T() * 20), on(1.3, 2) * 0.4); carton(130, 0, 110, 86); }, T() * 260); snow(110, 160, 120); many(5, (i) => star(700 + (i * 61) % 270, -210 + (i * 47) % 150, 12, W)); });
    shot(2, 3, () => { street(); sun(1290, go(2, 3, 20, -210), 54); van(860, 32, 1, () => { stack(130, 0, 2, 2, 56); }); plant(560, 20, 1.8, go(2.1, 2.6, 0.4, 1)); me(340, 20, 1.8, { arm: on(2.4, 2.5) ? 'up' : 'down' }); });
    shot(3, 4, () => { indoor(); pane(360, -300, A); plant(800, 0, 2, 1 - on(3.1, 3.8) * 0.35); const u = on(3.5, 3.9); if (u) at(800, -104, u * 1.6, () => { line([0, 0, 10, -130], A, 9); oval(14, -142, 15, 28, A); }); if (u > 0.9) shine(826, -330, 40, W); page(1160, -170, String(Math.min(4, 1 + Math.floor(lin(3, 3.7) * 4))), 1.3); me(520, 0, 1.8, { arm: 'push' }); oval(600, -96, 20, 16, P); });
    ending(() => { plant(60, 0, 0.9); stack(126, 0, 2, 2, 58); });
  },
  // sofa-and-the-stairs
  () => {
    shot(0, 1, () => { indoor(); pane(300); sofa(640, 0, 2.1); me(1060, 0, 1.9, { dir: -1, arm: 'push' }); question(1060); star(700 + 260 * ((T() * 0.5) % 1), -170, 20, W); });
    function question(x) { if (on(0.5, 0.6)) ask(x, -230, 0.9); }
    const stuck = (y = 0, turn = 0) => at(800, -190 + y, 1, () => sofa(-150, 40, 1.7), -0.62 + turn);
    const steps = () => { stair(420, 9, 84, 46); box(330, -460, 24, 460, P, 0.7); };
    shot(1, 2, well(() => { steps(); const u = on(1, 1.5); stuck((1 - u) * 130 + bob(8, 10) * (u > 0.9 ? 1 : 0), 0.05 * Math.sin(T() * 9) * u); mover(560 - (1 - u) * 130, -50 + (1 - u) * 50, 1.5, { arm: 'up' }); mover(1120 - (1 - u) * 100, -330 + (1 - u) * 90, 1.2, { arm: 'push', dir: -1 }); line([280, -60 + bob(20, 6), 280, -190 + bob(20, 6)], A, 14); way(`M254 ${-180 + bob(20, 6)}L280 ${-226 + bob(20, 6)}L306 ${-180 + bob(20, 6)}Z`, A); }));
    shot(2, 3, well(() => { steps(); stuck(); const t = lin(2, 2.9); man(mix(520, 1060, t), -230 - Math.sin(t * 3.14) * 76, 1.3, { c: A, step: 9, arm: 'up' }); me(300, 0, 1.8, { arm: 'hold' }); at(372, -88, 1, () => { box(-22, -36, 40, 36, C, 1, 6); ring(20, -18, 12, C, 7); smoke(0, -40, 0.5, W, 0); }); }));
    shot(3, 4, () => { facade(140, 300, 4); facade(1080, 320, 4); road(0); sofa(go(3, 3.6, 360, 700), 20, 1.9); if (on(3.6, 3.65)) { star(760, -160, 20); rain(50); } mover(go(3, 3.9, 300, 1240), 20, 1.6, walk); me(620, 20, 1.7, { arm: on(3.6, 3.7) ? 'up' : 'push' }); });
    ending(() => { sofa(0, 0, 1.2); line([0, -116, 190, -116], A, 8); [0, 48, 96, 144, 190].forEach((x) => line([x, -126, x, -106], A, 7)); });
  },
  // van-that-never-came
  () => {
    const scene = (o = 0.3) => { street(o); facade(160, 330, 4); stack(560, 20, 4, 3); };
    shot(0, 1, () => { scene(); me(500, 20, 1.7, { arm: 'down' }); man(880, 20, 1.7, { c: P, dir: -1 }); clock(1220, -220, 110, 8); });
    shot(1, 2, () => { scene(); me(500, 20, 1.7); man(880, 20, 1.7, { c: P, dir: -1 }); clock(1220, -220, 110, mix(8, 11, lin(1, 1.9))); const x = ((T() * 300) % 1900) - 100; many(6, (i) => dot(x + i * 30, 50 + bob(5, 3, i), 6, A, 0.6)); });
    shot(2, 3, () => { scene(); phone(1180, -60, 2, true); me(470, 20, 1.7, { arm: 'hold' }); man(880, 20, 1.7, { c: P, arm: on(2.5, 2.6) ? 'up' : 'push' }); });
    shot(3, 4, () => { scene(); me(500, 20, 1.7, { arm: 'up' }); man(880, 20, 1.7, { c: P, arm: 'push' }); [0, 1, 2].forEach((i) => man(go(3, 3.7, 1700, 1080) + i * 130, 20, 1.6, { c: [A, C, W][i], dir: -1, arm: 'push', ...go1(3, 3.7) })); [0, 1, 2].forEach((i) => carton(go(3, 3.7, 1700, 1080) + i * 130 - 100, -54, 74, 60, [C, W, P][i])); });
    ending(() => { at(0, 0, 1, goods); page(226, -96, '8', 0.5); });
  },
  // van-too-small
  () => {
    const small = (x, load, u = 0) => shut(x, 0.56, load, u, x, 28);
    shot(0, 1, () => { street(); facade(100, 420, 3); small(go(0, 0.6, 1700, 1010)); sofa(560, 20, 1.1); wardrobe(820, 20, 0.9); stack(900, 20, 1, 2, 70); me(480, 20, 1.6, { arm: on(0.6, 0.7) ? 'up' : 'wave' }); });
    shot(1, 2, () => { street(); small(880 + bob(6, 9), () => { stack(0, 0, 4, 3, 60); sofa(20, -148, 0.9); }); [0, 1].forEach((i) => mover(760 - i * 90 + bob(16, 9), 20, 1.7, { arm: 'push' })); wardrobe(480, 20, 0.9); me(360, 20, 1.6); });
    shot(2, 3, () => { street(); small(go(2.4, 3, 900, 1500), null, on(2, 2.3)); wardrobe(480, 20, 0.95); sofa(560, 20, 1.2); stack(800, 20, 1, 3, 70); lamp(430, 20, 0.9); me(330, 20, 1.6, { arm: on(2.4, 2.5) ? 'up' : 'down' }); });
    shot(3, 4, () => { hills(0.3, T() * 30, 110); road(T() * 60); const t = lin(3, 4) * 2, x = t < 1 ? mix(-320, 1700, t) : mix(-320, 1100, t - 1); small(x, () => { if (t > 1) { wardrobe(70, 0, 0.9); sofa(120, 0, 0.8); } else stack(0, 0, 4, 3, 60); }); num(t < 1 ? '1×' : '2×', 420, -230, 150); if (t > 1) coins(620, -130, 4, 30); look(x + 100); });
    ending(() => { wardrobe(56, 0, 0.9); sofa(112, 0, 0.84); });
  },
  // box-number-seven
  () => {
    shot(0, 1, () => { street(); van(860, 32, 1.05, () => many(Math.ceil(lin(0, 0.95) * 12), (i) => carton(4 + (i % 4) * 64, -Math.floor(i / 4) * 56, 60, 52, A))); [0, 1, 2].forEach((i) => lift(((T() * 130 + i * 260) % 780) + 40, 20, 1.5)); });
    shot(1, 2, () => { street(); facade(1080, 320, 4); van(160, 32, 1, null); const n = Math.min(19, Math.floor(lin(1, 1.9) * 20)); many(n, (i) => carton(680 + (i % 5) * 70, 20 - Math.floor(i / 5) * 58, 64, 52, A)); num(String(n), 620, -240, 130, W); });
    shot(2, 3, () => { indoor(); stack(500, 0, 10, 4, 62, () => A); me(430, 0, 1.9, { arm: 'push' }); man(1240, 0, 1.9, { c: P, dir: -1, arm: on(2.5, 2.6) ? 'up' : 'push' }); [620, 820, 1020].forEach((x, i) => at(0, bob(8, 2, i), 1, () => ask(x, -270, 0.8))); });
    shot(3, 4, () => { home(1180, 0, 1.6, { roof: W }); [240, 380].forEach((x) => fir(x, 0, 1.5, W)); ground(0.55, W); snow(130, 30); const x = go(3, 3.8, 560, 820); me(x, 0, 2, go1(3, 3.8)); [-14, 20].forEach((d) => way(`M${x + d - 14} -6H${x + d + 20}V4H${x + d - 14}Z`, C)); if (on(3.5, 3.6)) at(x + 120, -230, 1, () => { way('M-40 30V-50H-6V0L44 14V30Z', A); box(-44, 30, 92, 12, C); }); });
    ending(() => many(6, (i) => { const x = 8 + (i % 3) * 84, y = -Math.floor(i / 3) * 62; box(x, y - 58, 78, 56, i % 2 ? P : A, 1, 4); num(String(i + 4), x + 39, y - 14, 50, '#8f4fd0'); }));
  },
  // bed-without-screws
  () => {
    shot(0, 1, () => { indoor(); pane(300); const u = on(0.3, 0.8); if (u < 0.05) bed(800, 0, 1.9); else { box(540, -246, 34, 246, A, 1, 3); at(800, -20, 1, () => box(-200, -38, 400, 36, A, 1, 3), 0); box(1040, -150, 30, 150, A, 1, 3); mattress(800, -60, 1.7); } mover(430, 0, 1.9, { arm: 'push' }); mover(1180, 0, 1.9, { arm: 'push', dir: -1 }); clock(1380, -240, 70, 10 + lin(0, 1) / 6); });
    const screw = (x, y, a = 0, k = 1) => at(x, y, k, () => { dot(0, -18, 15, W); box(-5, -14, 10, 44, W); line([-8, 2, 8, 8], P, 5); line([-8, 14, 8, 20], P, 5); }, a);
    shot(1, 2, () => { indoor(); man(900, 0, 3.4, { c: C, hat: 'cap' }); box(860, -150, 74, 58, A, 1, 6); many(6, (i) => { const t = on(1.1 + i * 0.11, 1.45 + i * 0.11); if (t < 1) screw(mix(560 + i * 20, 896, t), mix(-60, -160, t) - Math.sin(t * 3.14) * 130, t * 6, 1.3); }); });
    shot(2, 3, () => { street(); moon(1250, -300, 42); facade(120, 320, 4); home(1240, 0, 1.4); const x = go(2, 2.9, 480, 1120); mover(x, 20, 2, walk); box(x - 10, -66, 40, 30, A, 1, 5); many(3, (i) => dot(x + bob(3, 9), -76, 4, W)); look(x); });
    shot(3, 4, () => { indoor(); pane(300, -290, N); moon(300, -240, 30); mattress(800, 0, 2); at(700, -84, 1, () => { box(0, 0, 200, 42, P, 1, 20); dot(-12, 8, 30, A); }); [1120, 1170].forEach((x, i) => box(x, -230, 26, 230, A, 1, 3)); [0, 1, 2].forEach((i) => num('z', 640 - i * 46, -150 - i * 44 + bob(5, 2, i), 54 + i * 4, W)); [1290, 1340].forEach((x) => screw(x, -30, 1.57, 1.2)); });
    ending(() => { bed(126, 0, 0.92); box(196, -120, 46, 46, W, 1, 6); dot(212, -100, 6, C); dot(226, -92, 6, C); });
  },
  // boxes-that-multiplied
  () => {
    shot(0, 1, () => { indoor(); stack(620, 0, 10, 3, 62, () => A); me(460, 0, 1.9, { arm: 'push' }); man(1400, 0, 1.9, { c: P, dir: -1, arm: 'push' }); num('30', 800 + go(0.5, 0.6, 0, 120), -240, 140); if (on(0.5, 0.6)) tick(1100, -280, 0.9, W); });
    shot(1, 2, () => { street(); van(1020, 32, 0.95, null); mover(880, 20, 1.8, { dir: -1, arm: 'push' }); paper(700, -60, 1.9, 2); num(String(Math.round(mix(30, 44, on(1.2, 1.7)))), 700, -130, 110, C); me(430, 20, 1.8, { arm: on(1.7, 1.75) ? 'up' : 'down' }); });
    shot(2, 3, () => { street(); van(980, 32, 0.95, null); const a = Math.floor(lin(2, 3) * 4) % 2 ? 1 : -1; mover(860, 20, 1.8, { dir: a }); mover(1540, 20, 1.6, { dir: -a }); me(460, 20, 1.8, { dir: -a, arm: 'wave' }); [300, 660, 1260].forEach((x, i) => at(0, bob(9, 2, i), 1, () => ask(x, -250, 1))); [200, 640].forEach((x, i) => { box(x, -40, 80, 60, N, 1, 3); line([x, -40, x + 80, -40, x + 80, 20, x, 20, x, -40], A, 6, 0.5 + 0.5 * Math.sin(T() * 4 + i)); }); });
    shot(3, 4, () => { indoor(); const n = Math.round(30 * on(3, 3.6)); many(30, (i) => carton(620 + (i % 10) * 66, -Math.floor(i / 10) * 54, 62, 50, i < n ? C : A)); me(470, 0, 1.9, { arm: 'push' }); mover(1400, 0, 1.9, { dir: -1, arm: 'push' }); num(String(n), 900, -230, 150); if (n === 30) tick(1110, -280, 1, W); });
    ending(() => { stack(6, 0, 3, 2, 62); paper(226, 0, 0.62); });
  },
  // between-eight-and-six
  () => {
    const wait = () => { indoor(); pane(300); doorway(1260, 1.3); sofa(560, 0, 1.7); man(660, -50, 1.5, { c: W, arm: 'hold' }); };
    shot(0, 1, () => { wait(); dog(960, 0, 1.6, { c: P, step: 3 }); clock(900, -260, 80, 8); });
    shot(1, 2, () => { wait(); dog(960 + bob(30, 5), 0, 1.6, { c: P, step: 8 }); clock(900, -260, 80, mix(8, 13, lin(1, 2))); cross(470, -250, 1); at(470, -250, 1, () => { box(-60, -60, 24, 40, W, 1, 3); }); many(3, (i) => dot(450 + i * 16, -310 + ((T() * 60 + i * 20) % 50), 6, W)); });
    shot(2, 3, () => { wait(); clock(900, -260, 80, 18); at(960, 0, 1, () => dog(0, 0, 1.6, { c: P }), 0); at(1000, -14, 1, () => { [0, 1].forEach((i) => num('z', 40 + i * 40, -110 - i * 40 + bob(5, 2, i), 60, W)); }); });
    shot(3, 4, () => { box(-100, -400, 1800, 400, N, 1, 0); ground(0.3); pane(300, -290, P); doorway(1260, 1.3); sofa(560, 0, 1.7); man(660, -50, 1.5, { c: W }); clock(900, -260, 80, 21.17); const s = on(3.3, 3.35); [0, 1, 2].forEach((i) => num('z', 560 - i * 40, -200 - i * 40 + bob(5, 2, i), 60, W, 1 - s)); if (s) { many(3, (i) => ring(1160, -150, 26 + ((T() * 60 + i * 30) % 90), A, 7, 0.8)); dot(1160, -150, 16, A); dog(980, -Math.abs(Math.sin(T() * 9)) * 30, 1.6, { c: P }); } });
    ending(() => { at(0, 0, 1, goods); clock(214, -124, 34, 9); });
  },
  // van-three-streets-away
  () => {
    const row = (s = 0) => many(8, (i) => car(((i * 262 - s) % 2100 + 2100) % 2100 - 230, 30, 0.95, [C, P, A, W][i % 4]));
    shot(0, 1, () => { houses(0, 22, 9, 0.3); facade(640, 320, 4); road(0); row(); van(go(0, 1, -560, 1000), 76, 1, () => {}); ask(go(0, 1, -320, 1240), -240, 0.9); look(go(0, 1, 400, 1000)); });
    shot(1, 2, () => { [0, 1, 2].forEach((i) => houses(20 + i * 540, 6, 20 + i, 0.42, 0.9, 0.5)); road(0); many(3, (i) => { num(String(i + 1), 220 + i * 540, -250, 120, W, on(1.1 + i * 0.25, 1.2 + i * 0.25)); }); van(go(1, 1.85, -300, 1180), 40, 0.85, null); look(go(1, 1.85, 300, 1200)); });
    shot(2, 3, () => { houses(-60 - (T() * 40) % 60, 24, 31, 0.34); road(T() * 60); [0, 1, 2].forEach((i) => lift(((T() * 90 + i * 330) % 1900) - 140, 16, 1.5, { phase: i }, [A, W, P][i])); const x = ((T() * 90 + 1000) % 1900) - 140; mover(x - 70, 20, 1.6, { arm: 'push', step: 8 }); fridge(x + 50, 0, 1.2); mover(x + 190, 20, 1.6, { arm: 'up', step: 8 }); line([x - 20, -4, x + 130, -4], A, 10); });
    shot(3, 4, () => { houses(0, 22, 9, 0.2, 1, 0.1); facade(640, 320, 4, { lit: 0.1 }); road(0); moon(320, -310, 42); many(7, (i) => line([80 + i * 230, 14, 80 + i * 230, 52], W, 9)); clock(1240, -230, 84, 0); man(560, 20, 1.5, { c: W, arm: 'up' }); cat(1080, 20, 1); });
    ending(() => { fridge(44, 0, 1.15); stack(100, 0, 2, 2, 66); });
  },
  // elevator-day-off
  () => {
    const shaft = (open = 0, note = 0) => { box(960, -300, 220, 300, P, 0.8, 4); box(980, -280, 180, 280, N, 1, 2); [0, 1].forEach((i) => box(980 + i * 90 + (i ? 1 : -1) * open * 70, -280, 88, 280, W, 0.9, 1)); box(1204, -170, 30, 60, A, 1, 4); if (note) { box(1020, -220, 100, 120, A, 1, 3); cross(1070, -160, 0.9, C); } };
    shot(0, 1, () => { indoor(); shaft(0); stack(560, 0, 5, 3, 70); num('6', 1340, -150, 130, W); me(470, 0, 1.9, { arm: on(0.5, 0.6) ? 'up' : 'push' }); });
    shot(1, 2, () => { indoor(); shaft(0, on(1.2, 1.3)); stack(480, 0, 4, 3, 70); me(go(1, 1.4, 700, 860), 0, 1.9, { arm: on(1.5, 1.6) ? 'up' : 'push' }); });
    shot(2, 3, () => { box(-100, -400, 1800, 400, P, 0.1, 0); ground(0.3); const s = (T() * 60) % 84; at(-s, s * 0.52, 1, () => { stair(0, 20, 84, 44, 130); }); [0, 1, 2].forEach((i) => lift(520 + i * 250, -130 - i * 131 + 20, 1.15, { phase: i })); num(String(Math.round(112 * on(2, 2.9))), 330, -230, 150); });
    shot(3, 4, () => { indoor(); shaft(on(3.45, 3.7), 1 - on(3.3, 3.35)); if (on(3.35, 3.4)) { shine(1070, -330 + 60, 60); dot(1219, -140, 10, C); } at(660, 0, 1, () => man(0, 0, 1.9, { c: W }), -1.45); man(430, 0, 1.9, { c: P, arm: on(3.5, 3.55) ? 'up' : 'down' }); carton(300, 0, 76, 62); });
    ending(() => { stack(6, 0, 4, 3, 60); });
  },
  // another-name-on-the-van
  () => {
    const logo = (x, k, c, f) => at(x, 32, k, () => { box(20, -230, 290, 190, C, 1, 3); box(50, -200, 230, 130, c, 1, 8); f(); });
    shot(0, 1, () => { indoor(); me(430, 0, 2, { arm: 'hold' }); phone(510, -100, 0.5); bubble(860, -210, 1.25, () => { five(-60, -14, 44, C); five(50, -14, 44, C); }); man(1230, 0, 2, { c: A, hat: 'top', dir: -1, arm: 'hold' }); phone(1150, -100, 0.5); });
    shot(1, 2, () => { street(); facade(80, 300, 4); const x = go(1, 1.6, 1700, 800); van(x, 32, 1.1, null); logo(x, 1.1, W, () => { ring(165, -135, 40, P, 16); }); me(540, 20, 1.8, { arm: on(1.6, 1.7) ? 'up' : 'down' }); if (on(1.6, 1.7)) { five(330, -290, 46, C); line([390, -300, 440, -300], W, 9); line([390, -276, 440, -276], W, 9); line([400, -262, 432, -314], C, 9); ask(540, -210, 0.8); } });
    shot(2, 3, () => { street(); van(960, 32, 1, null); logo(960, 1, W, () => ring(165, -135, 40, P, 16)); mover(820, 20, 1.9, { dir: -1, arm: 'up' }); mover(700, 20, 1.9, { dir: -1, arm: 'up' }); me(400, 20, 1.9, { arm: 'push' }); paper(500, -50, 0.8); ask(700, -230, 0.9); ask(840, -230, 0.9); });
    shot(3, 4, () => { indoor(); man(520, 0, 2, { c: A, hat: 'top', arm: 'push' }); box(600, -110, 300, 20, P); line([630, -90, 630, 0], P, 12); line([870, -90, 870, 0], P, 12); many(4, (i) => { const t = (T() * 0.45 + i / 4) % 1; paper(mix(640, 1300, t), -120 - Math.sin(t * 3.14) * 120, 0.55, 3); }); [1160, 1290, 1420].forEach((x) => { at(x - 100, 0, 0.34, () => { line([20, -14, 20, -250, 330, -250, 330, -14], P, 14, 0.9); line([342, -14, 342, -196, 430, -196, 490, -100, 490, -14, 20, -14], P, 14, 0.9); }); }); phone(700, -112, 0.6); });
    ending(() => { at(0, 0, 1, goods); five(214, -140, 30, A); });
  },
  // mirror-and-one-curve
  () => {
    shot(0, 1, () => { indoor(); mirror(800, 0, 1.6, 0, 0.06); shine(800, -150, 150, W); lift(go(0, 1, 60, 560), 0, 1.7); mover(go(0, 1, 1060, 1480), 0, 1.7, walk); });
    shot(1, 2, () => { street(); van(780, 32, 1.15, () => { at(0, 0, 0.9, () => bike(60, 0, 1, { rider: false })); mirror(go(1.1, 1.6, -240, 146), 0, 0.9); at(216, 0, 1, () => { way('M-34 -60A34 30 0 0 0 34 -60Z', P); line([-18, -34, -26, 0], P, 7); line([18, -34, 26, 0], P, 7); box(-36, -68, 72, 9, A); }); }); mover(600, 20, 1.8, { arm: 'push' }); });
    shot(2, 3, () => { hills(0.3, T() * 120, 120); ground(0.36); const a = 0.13 * Math.sin(lin(2, 3) * 9.4); line(`M-100 60Q400 ${20 + a * 300} 800 50T1700 40`, A, 8, 0.8); at(540, 20, 1.1, () => van(0, 0, 1, () => { mirror(130, 0, 0.9, on(2.5, 2.52) ? 1 : 0, a * 2.4); }, T() * 300), a); const u = on(2.5, 2.52); if (u) { const t = lin(2.5, 2.8); swarm(720, -120, t, 220); line([940, -330, 900, -270, 950, -280, 910, -210], W, 14, 1 - t); } });
    shot(3, 4, () => { indoor(); many(9, (i) => mirror(360 + i * 110, -((i * 37) % 60) * (1 - on(3, 3.3)) - 2, 0.34 + rnd(i) * 0.3, 0, (rnd(i, 2) - 0.5) * 0.9)); man(1400, 0, 1.9, { c: A, skirt: true, hat: 'bun', dir: -1, arm: 'up' }); mover(220, 0, 1.9, { arm: 'down' }); });
    ending(() => { mirror(60, 0, 0.86); [20, 100].forEach((x) => box(x - 8, -150, 16, 146, P, 0.9, 2)); sofa(122, 0, 0.78); });
  },
  // three-weeks-one-spoon
  () => {
    const spoon = (x, y, k, face = 0) => at(x, y, k, () => { oval(0, -150, 30, 42, W); line([0, -110, 0, 0], W, 13); if (face) { dot(-10, -158, 5, N); dot(10, -158, 5, N); line('M-12 -140Q0 -126 12 -140', N, 5); } });
    const empty = () => { indoor(); pane(300); };
    shot(0, 1, () => { empty(); me(540, 0, 1.9, { arm: 'wave' }); page(900, -110, '1', 2); tick(1120, -210, 1.1); });
    shot(1, 2, () => { empty(); me(430, 0, 1.9, { arm: 'down' }); page(900, -110, String(1 + Math.floor(lin(1, 1.95) * 7)), 2); pane(1240, -290, P); });
    shot(2, 3, () => { empty(); at(700, 0, 1, () => { [0, 1, 2, 3].forEach((i) => box(-180 + i * 92, -52 - 6 * Math.sin(T() * 2), 88, 52, C, 1, 22)); }); spoon(1010, 0, 1); chair(1240, 0, 1.7); me(430, 0, 1.9, { arm: 'hold' }); });
    shot(3, 4, () => { empty(); doorway(1260, 1.25, A, on(3.4, 3.7)); if (on(3.5, 3.6)) mover(1290, 0, 1.7, { dir: -1, arm: 'push' }); at(700, 0, 1, () => [0, 1, 2, 3].forEach((i) => box(-180 + i * 92, -38, 88, 38, C, 1, 18))); me(520, 0, 1.9, { arm: 'push' }); spoon(620, -40, 1.1, 1); page(960, -150, '21', 1.3); });
    ending(() => { bed(120, 0, 0.84); spoon(244, 0, 0.7, 1); });
  },
  // longest-hour
  () => {
    const day = (h) => { street(); facade(1060, 340, 4); van(120, 32, 1, () => stack(0, 0, 4, 2, 60)); clock(800, -270, 82, h); };
    shot(0, 1, () => { day(9); mover(720, 20, 1.8, { arm: 'hold' }); mover(880, 20, 1.8, { dir: -1, arm: 'hold' }); coins(980, 20, 1 + lin(0, 1) * 2, 30); });
    shot(1, 2, () => { day(mix(9, 12, lin(1, 2))); const q = (lin(1, 2) * 2) % 1; if (q < 0.55) lift(mix(640, 980, q / 0.55), 20, 1.7); else { box(760, -50, 90, 70, A, 1, 4); mover(800, -36, 1.5, { arm: 'hold' }); smoke(850, -110, 0.5, W, 1); } coins(1010, 20, 3 + lin(1, 2) * 3, 30); });
    shot(2, 3, () => { day(mix(12, 16, lin(2, 3))); lift(go(2, 3, 700, 860), 10, 1.7, { step: 2 }); snail(go(2, 3, 520, 1180), 70, 1.5); coins(1030, 20, 7, 30); });
    shot(3, 4, () => { street(0.2); facade(1060, 340, 4, { lit: 0.8 }); moon(420, -310, 40); van(120, 32, 1, () => stack(0, 0, 3, 1, 60)); at(800, -210, 1.3, () => { clock(0, 0, 82, 21); dot(90, -40, 11, W); dot(106, 6 + ((T() * 40) % 40), 9, W); }); mover(660, 20, 1.7, { arm: 'down' }); mover(960, 20, 1.7, { dir: -1 }); coins(1030, 20, 10, 28); });
    ending(() => { at(0, 0, 1, goods); snail(200, -126, 0.7); });
  },
  // as-far-as-the-front-door
  () => {
    const entry = () => { houses(0, 8, 9, 0.3); facade(860, 420, 4); road(0); };
    shot(0, 1, () => { entry(); van(go(0, 0.5, -500, 200), 32, 1, () => { washer(56, 0, 1); stack(130, 0, 2, 2, 60); }); me(960, 20, 1.6, { arm: 'up', dir: -1 }); if (on(0.5, 0.6)) tick(760, -260, 1.1); });
    shot(1, 2, () => { entry(); washer(820, 20, 1); stack(640, 20, 2, 2, 60); sofa(430, 20, 1); van(go(1.4, 2, 200, 1500), 60, 1, null); me(960, 20, 1.6, { dir: 1, arm: on(1.5, 1.6) ? 'wave' : 'down' }); });
    shot(2, 3, () => { entry(); washer(820, 20, 1); stack(640, 20, 2, 2, 60); sofa(430, 20, 1); me(980, 20, 1.6, { arm: 'up' }); const u = bob(14, 3); line([1390, -60 + u, 1390, -260 + u], A, 16); way(`M1358 ${-250 + u}L1390 ${-306 + u}L1422 ${-250 + u}Z`, A); ask(980, -190, 0.8); });
    shot(3, 4, () => { box(-100, -400, 1800, 400, P, 0.1, 0); stair(520, 12, 84, 44); ground(0.36); const i = Math.min(3, Math.floor(lin(3, 4) * 4)), x = 660 + i * 84 + bob(4, 12), y = -88 - i * 44; washer(x + 90, y - 44, 1.15, 0.08 * Math.sin(T() * 9)); me(x - 20, y + 44, 1.6, { arm: 'push' }); many(3, (j) => dot(x - 60 - j * 16, y - 130 + ((T() * 60 + j * 18) % 50), 7, W)); num(String(i + 1), 360, -220, 150); });
    ending(() => { washer(54, 0, 1.2); sofa(118, 0, 0.82); });
  },
  // number-that-disappeared
  () => {
    shot(0, 1, () => { indoor(); me(430, 0, 2, { arm: 'push' }); phone(860, -30, 2.2); coins(860, -110, 1.2, 34); [1060, 1180, 1300].forEach((x, i) => coins(x, 0, 4 + i, 36)); shine(860, -130, 110); });
    shot(1, 2, () => { indoor(); me(430, 0, 2, { arm: 'hold' }); phone(860, -30, 2.2); many(5, (i) => { const t = lin(1 + i * 0.08, 1.35 + i * 0.08); if (t > 0 && t < 1) coin(mix(520, 860, t), -130 - Math.sin(t * 3.14) * 120, 28); }); const u = on(1.55, 1.75); if (u) at(860, -180, u, () => { dot(0, 0, 44, A); dot(-15, -10, 6, N); dot(15, -10, 6, N); line('M-20 12Q0 32 20 12', N, 7); }); });
    shot(2, 3, () => { street(); stack(500, 20, 4, 3); me(430, 20, 1.8, { arm: 'hold' }); phone(980, -40, 2.1, on(2.5, 2.52) < 1); if (on(2.5, 2.6)) { box(930, -210, 100, 120, N, 1, 2); cross(980, -160, 1.1); } });
    shot(3, 4, () => { street(0.2); stack(620, 20, 4, 3); man(520, 20, 1.8, { c: W }); const u = on(3.1, 3.6); at(1120, -60, 1, () => { box(-170, -210, 340, 210, W, 1 - u, 10); box(-170, -210, 340, 40, C, 1 - u, 10); five(0, -84, 54, A); many(26, (i) => box(-160 + (i * 53) % 320 + u * (rnd(i) - 0.3) * 260, -190 + (i * 31) % 180 - u * 190 * rnd(i, 2), 16, 16, [W, C, A][i % 3], u * (1 - on(3.6, 3.95)), 1)); if (u) box(-60, -140, 120, 120, N, u, 2); }); });
    ending(() => { at(0, 0, 1, goods); coins(222, -106, 3, 22); });
  },
  // line-on-the-new-floor
  () => {
    const wood = (o = 1) => { box(-100, -400, 1800, 400, P, 0.12, 0); doorway(200, 1.3, A, 1); pane(1390, -290); box(-100, 0, 1800, 200, A, 0.75 * o, 0); many(4, (i) => line([-100, 16 + i * 20, 1700, 16 + i * 20], N, 3, 0.5)); };
    shot(0, 1, () => { wood(); me(560, 0, 1.9, { arm: 'up' }); [700, 920, 1140].forEach((x, i) => star(x, 30 + (i % 2) * 24, 20 * Math.abs(Math.sin(T() * 2 + i)), W)); });
    shot(1, 2, () => { wood(); const x = go(1, 2, 260, 1180); wardrobe(x, 10, 1.4, { turn: 0.07 }); mover(x + 190, 20, 1.8, { arm: 'push', dir: -1, step: 6 }); mover(x - 160, 20, 1.8, { arm: 'push', step: 6 }); line([250, 40, x, 40], C, 12); many(3, (i) => dot(x - 90 + i * 12, 34 - ((T() * 90 + i * 20) % 50), 5, W)); });
    shot(2, 3, () => { wood(); line([250, 40, 1390, 40], C, 14); wardrobe(1250, 0, 1.4); me(760, 0, 1.9, { arm: 'up' }); mover(960, 0, 1.8, { dir: 1, arm: 'down' }); });
    shot(3, 4, () => { wood(); line([250, 40, 1390, 40], C, 14); wardrobe(1250, 0, 1.4); const u = go(3.1, 3.8, 250, 1390); box(240, 30, u - 240, 26, W, 1, 3); many(Math.floor((u - 260) / 60), (i) => box(262 + i * 60, 30, 16, 26, P, 1, 0)); dot(u, 34, 26, W); dot(u, 34, 13, P); me(u - 100, 0, 1.8, { arm: 'push', ...go1(3, 3.8) }); });
    ending(() => { wardrobe(64, 0, 0.9); box(0, -14, 250, 12, W, 1, 4); at(190, -14, 1, () => { box(-50, -46, 100, 46, W, 1, 18); line([-44, -30, 44, -30], C, 7); line([-44, -16, 44, -16], C, 7); }); });
  },
  // cupboard-back-to-front
  () => {
    shot(0, 1, () => { indoor(); const u = on(0.2, 0.7), w = on(0.7, 0.95); if (u < 1 && !w) { at(800, 0, 1.5, () => { box(-62 - u * 90, -196, 18, 196, P); box(44 + u * 90, -196, 18, 196, P); box(-62, -196 - u * 30, 124, 18, P); many(3, (i) => box(-44, -140 + i * 46 + u * i * 8, 88, 12, W)); at(u * 190, 0, 1, () => box(50, -190, 54, 186, A, 1, 3), u * 0.2); }); } else many(6, (i) => box(620, -20 - i * 22, 380, 18, [P, W, A][i % 3], 1, 2)); mover(430, 0, 1.8, { arm: 'push' }); mover(1230, 0, 1.8, { arm: 'push', dir: -1 }); });
    shot(1, 2, () => { indoor(); wardrobe(760, 0, 1.6, { back: 1 }); mover(540, 0, 1.8, { arm: 'up' }); [0, 1].forEach((i) => box(1000, -24 - i * 26, 190, 18, W, 1, 2)); at(1300, 0, 1, () => { box(-44, -230, 88, 230, A, 1, 3); dot(28, -116, 8, N); }, 0.07); me(1130, -50, 1.6, { arm: on(1.4, 1.5) ? 'up' : 'down', dir: -1 }); ask(1130, -250, 0.8); });
    shot(2, 3, () => { indoor(); box(560, -400, 16, 400, P, 0.5); const u = 0.5 + 0.5 * Math.sin(T() * 2.4); wardrobe(800, 0, 1.6, { back: 1, door: u }); me(1100, 0, 1.8, { dir: -1, arm: 'push' }); [0, 1, 2].forEach((i) => at(930 + i * 30, -190, 1, () => way('M-16 0L0 -14L16 0L10 50H-10Z', [C, A, W][i]), 0)); });
    shot(3, 4, () => { indoor(); wardrobe(800, 0, 1.6, { back: 1 }); [480, 1120, 1260].forEach((x, i) => man(x, 0, 1.8, { c: [P, A, W][i], dir: x > 800 ? -1 : 1, arm: 'hold', skirt: i === 1 })); [560, 1040].forEach((x) => { way(`M${x - 14} -124H${x + 14}L${x} -100Z`, W); line([x, -100, x, -76], W, 5); }); shine(800, -330 + 30, 30, A); page(1400, -190, String(1 + Math.floor(lin(3, 4) * 12)), 1); });
    ending(() => { wardrobe(60, 0, 0.88, { back: 1 }); at(174, 0, 1, () => { box(-34, -60, 90, 58, W, 1, 8); dot(10, -30, 20, N); dot(10, -30, 11, P); box(-22, -72, 30, 14, W, 1, 3); }); });
  },
  // box-nobody-could-lift
  () => {
    const big = (x, y, empty = 0) => { carton(x - 130, y, 260, 190); if (empty) box(x - 120, y - 30, 240, 34, N, 1, 0); };
    const book = (x, y, a = 0, c = C, k = 1) => at(x, y, k, () => { box(-30, -12, 60, 22, c, 1, 2); box(-26, -3, 56, 8, W, 1, 0); }, a);
    shot(0, 1, () => { indoor(); shelf(420, 0, 1.5); carton(800, 0, 260, 190); many(8, (i) => { const t = (T() * 0.5 + i / 8) % 1; book(mix(480, 930, t), -150 - Math.sin(t * 3.14) * 130, t * 5, [C, P, W][i % 3]); }); me(620, 0, 1.9, { arm: 'up' }); });
    shot(1, 2, () => { indoor(); const n = 1 + Math.floor(lin(1, 1.99) * 3); big(800 + bob(4, 14), 0); [[600, 1], [1000, -1], [690, 1]].slice(0, n).forEach(([x, d], i) => man(x, i === 2 ? 30 : 0, 1.9, { c: [W, P, C][i], dir: d, arm: 'push' })); num(String(n), 800, -250, 130, W); many(4, (i) => dot(640 + i * 110, -200 + ((T() * 50 + i * 14) % 50), 6, W)); });
    shot(2, 3, () => { indoor(); const u = on(2.2, 2.6); big(800, -u * 130, u); if (u) many(14, (i) => book(700 + (i % 5) * 50, -14 - Math.floor(i / 5) * 26, (rnd(i) - 0.5) * 0.6, [C, P, W, A][i % 4])); [[600, 1], [1000, -1]].forEach(([x, d], i) => man(x, 0, 1.9, { c: i ? P : W, dir: d, arm: u > 0.5 ? 'up' : 'push' })); });
    shot(3, 4, () => { box(-100, -400, 1800, 400, P, 0.1, 0); stair(700, 10, 84, 44); ground(0.36); many(12, (i) => { const t = Math.max(0, lin(3, 4) * 1.7 - i * 0.06); if (t < 1) { const s = Math.floor(t * 9), f = (t * 9) % 1; book(1440 - (s + f) * 84, -400 + (s + f) * 44 - Math.sin(f * 3.14) * 44, t * 14, [C, P, W, A][i % 4], 1.1); } else book(500 + (i * 47) % 200, -12 - (i % 3) * 20, (rnd(i) - 0.5), [C, P, W, A][i % 4], 1.1); }); man(330, 0, 1.9, { c: W, arm: 'up' }); });
    ending(() => { stack(4, 0, 3, 3, 48); carton(166, 0, 92, 110, P); });
  },
  // washing-machine-that-danced
  () => {
    shot(0, 1, () => { street(); van(840, 32, 1.1, () => { const u = on(0.3, 0.8); if (u >= 1) washer(70, 0, 1.3); carton(160, 0, 90, 74); }); const u = on(0.3, 0.8); if (u < 1) washer(mix(600, 930, u), mix(10, -20, u), 1.4); mover(480 + u * 240, 20, 1.8, { arm: 'push', ...walk }); });
    shot(1, 2, () => { hills(0.3, T() * 200, 120); road(T() * 420); const j = Math.abs(Math.sin(T() * 9)) * 30; van(560, 32 - j * 0.15, 1.25, () => { washer(120 + Math.sin(T() * 7) * 66, -j, 1.3, 0.2 * Math.sin(T() * 9)); }, T() * 420); [0, 1, 2].forEach((i) => num('♪', 1260 + i * 70, -240 - (i % 2) * 50 + bob(12, 4, i), 104, A)); });
    shot(2, 3, () => { indoor(); doorway(420, 1.3, W, 1); const x = go(2, 2.9, 420, 1040), j = Math.abs(Math.sin(T() * 9)) * 40; line([420, -60, x - 60, -60 - j * 0.5], P, 9); washer(x, -j, 1.5, 0.22 * Math.sin(T() * 9)); me(1280, 0, 1.9, { dir: -1, arm: 'up' }); splash(x, 0, (T() * 1.2) % 1); });
    shot(3, 4, () => { indoor(); washer(900, 0, 1.6, 0.05 * Math.sin(T() * 20)); const s = Math.sin(T() * 6); at(640, 0, 1, () => man(0, -Math.abs(s) * 16, 2, { c: P, hat: 'helmet', arm: s > 0 ? 'up' : 'wave', dir: s > 0 ? 1 : -1 })); box(450, -60, 110, 60, C, 1, 6); line([480, -60, 480, -80, 530, -80, 530, -60], W, 8); me(1180, 0, 1.8, { dir: -1, arm: 'down' }); [0, 1].forEach((i) => num('♪', 760 + i * 300, -260 + bob(14, 4, i), 110)); });
    ending(() => { washer(66, 0, 1.3); [34, 98].forEach((x) => dot(x, -130, 8, A)); sofa(134, 0, 0.76); });
  },
  // key-in-the-last-box
  () => {
    const key = (x, y, k = 1, a = 0) => at(x, y, k, () => { ring(0, 0, 20, A, 11); line([20, 0, 84, 0], A, 11); line([62, 0, 62, 20], A, 9); line([80, 0, 80, 24], A, 9); }, a);
    shot(0, 1, () => { indoor(); stack(620, 0, 6, 3, 74); me(480, 0, 1.9, { arm: 'push' }); const u = on(0.4, 0.75); if (u < 1) key(mix(560, 790, u), mix(-170, -190, u) - Math.sin(u * 3.14) * 90, 1.1, u * 5); else tick(800, -280, 1); });
    shot(1, 2, () => { houses(0, 8, 9, 0.3); facade(700, 420, 4); road(0); van(120, 32, 1, () => stack(0, 0, 4, 3, 60)); me(810, 20, 1.7, { arm: 'push' }); ask(700, -250, 1); at(912, -46, 1, () => { dot(0, 0, 8, A); }); shine(912, -44, 20, C); });
    shot(2, 3, () => { street(); van(360, 60, 1.75, () => { stack(0, 0, 4, 3, 60); const u = 0.5 + 0.5 * Math.sin(T() * 5); line([2, -2, 2, -54, 60, -54, 60, -2, 2, -2], C, 9, u); key(16, -24, 0.34); }); me(1330, 20, 1.8, { dir: -1, arm: 'up' }); });
    shot(3, 4, () => { street(0.2); moon(300, -310, 42); facade(1180, 320, 4, { lit: 0.1 }); van(60, 32, 0.9, null); const n = Math.ceil(lin(3, 3.8) * 24); many(n, (i) => carton(600 + (i % 8) * 70, 26 - Math.floor(i / 8) * 58, 64, 54, [A, P, W][i % 3])); lift(((T() * 200) % 200) + 420, 26, 1.5); if (on(3.8, 3.9)) { me(1140, 26, 1.7, { arm: 'up' }); key(1090, -190, 0.9); shine(1120, -190, 60, W); } });
    ending(() => { stack(4, 0, 4, 3, 56); });
  },
  // cat-in-the-box
  () => {
    const open = (x, c, k = 1.3) => at(x, 0, k, () => { box(-60, -80, 120, 80, A, 1, 4); way('M-60 -80L-96 -104L-84 -112L-50 -84Z', A); way('M60 -80L96 -104L84 -112L50 -84Z', A); });
    shot(0, 1, () => { indoor(); pane(300); stack(1060, 0, 4, 3, 70); open(560); open(860); const q = (T() * 0.7) % 2, t = Math.min(1, q % 1 * 1.4), d = q < 1; cat(mix(d ? 560 : 860, d ? 860 : 560, t), -90 - Math.sin(t * 3.14) * 130, 1.3, { dir: d ? 1 : -1 }); });
    shot(1, 2, () => { street(); facade(140, 300, 4); van(860, 32, 1.1, () => stack(0, 0, 4, 3, 60)); me(560, 20, 1.8, { arm: 'up' }); man(720, 20, 1.8, { c: P, dir: -1, arm: 'push' }); bubble(430, -250, 0.9, () => { at(0, 48, 0.9, () => cat(0, 0, 1, { c: C })); ask(74, 34, 0.5, '#8f4fd0'); }); });
    shot(2, 3, () => { if (on(2.5, 2.51) < 1) { indoor(); [360, 800, 1240].forEach((x, i) => { doorway(x, 1.2, A, 1); ask(x, -60, 0.8); }); me(go(2, 2.5, 300, 1200), 20, 1.8, walk); } else { street(); van(420, 60, 1.5, () => { stack(0, 0, 4, 3, 60); carton(130 + bob(4, 16), -128, 60, 48, C); dot(150, -148, 4, W); dot(170, -148, 4, W); }); bubble(1060, -270, 0.8, () => many(3, (i) => line([-60 + i * 46, -30, -40 + i * 46, 10, -20 + i * 46, -30], C, 10))); me(1240, 20, 1.8, { dir: -1, arm: 'up' }); } });
    shot(3, 4, () => { street(); van(80, 32, 1, null); many(16, (i) => carton(600 + (i % 8) * 70, 26 - Math.floor(i / 8) * 58, 64, 54, [A, P, W][i % 3])); cat(870, -90, 1.5, { yawn: Math.max(0, Math.sin(T() * 1.8)) }); me(1260, 26, 1.8, { dir: -1, arm: 'down' }); man(520, 26, 1.8, { c: P, arm: 'down' }); });
    ending(() => { stack(4, 0, 4, 2, 58); cat(140, -102, 0.8); });
  },
  // eight-friends-one-pizza
  () => {
    const pizza = (x, y, k = 1, cold = 0) => at(x, y, k, () => { oval(0, 0, 90, 24, A); oval(0, -4, 76, 18, C); many(5, (i) => dot(-46 + i * 23, -6 + (i % 2) * 7, 7, W)); if (!cold) smoke(0, -20, 0.8, W, 0); });
    shot(0, 1, () => { street(); many(8, (i) => man(360 + i * 125, 20, 1.6, { c: [W, P, A, C][i % 4], arm: 'up', phase: i, skirt: i % 3 === 1 })); num('8', 800, -260, 130, W); });
    shot(1, 2, () => { street(); facade(1100, 320, 5); sofa(700, 20, 1.5); man(560, 20, 1.8, { c: W, arm: 'push' }); at(1020, 20, 1, () => man(0, 0, 1.7, { c: P, arm: 'down' }), 0.5); star(1000, -90, 26 * Math.abs(Math.sin(T() * 6)), C); many(6, (i) => { const x = 180 + i * 62; fade(0.28, () => man(x, 20, 1.4, { c: P })); }); num('2', 420, -250, 130, W); });
    shot(2, 3, well(() => { stair(560, 12, 84, 44); const t = lin(2, 3) * 0.7, x = mix(640, 1060, t), y = -60 - (x - 620) * 0.524; at(x, y - 10, 1, () => sofa(-120, 0, 1.3), -0.46); man(x - 170, y + 96, 1.5, { c: W, arm: 'push', step: 3 }); man(x + 170, y - 70, 1.5, { c: P, arm: 'push', dir: -1, step: 3 }); clock(300, -260, 80, mix(18, 24, lin(2, 2.9))); pizza(300, -20, 1, on(2.4, 2.5)); }));
    shot(3, 4, () => { indoor(); pane(800, -310, N); sofa(560, 0, 2); man(360, 0, 1.9, { c: W, dir: -1 }); man(1250, 0, 1.9, { c: P, dir: 1 }); pizza(1000, -10, 0.9, 1); line([800, -240, 776, -190, 824, -160, 790, -110], C, 14); });
    ending(() => { sofa(0, 0, 0.84); plant(196, 0, 0.9); });
  },
  // bridge-too-low
  () => {
    const bridge = (x) => { box(x - 120, -250, 460, 70, P, 1, 3); box(x - 120, -180, 50, 200, P); box(x + 290, -180, 50, 200, P); many(7, (i) => line([x - 110 + i * 66, -250, x - 110 + i * 66, -284], P, 8)); line([x - 120, -284, x + 340, -284], P, 8); };
    const sign = (x, y, s, c = W) => { dot(x, y, 50, C); dot(x, y, 38, c); num(s, x, y + 20, 58, '#8f4fd0'); };
    shot(0, 1, () => { city(1000, 0.7, 0.3); hills(0.24, T() * 80, 60); road(T() * 320); const x = go(0, 1, 160, 700); van(x, 32, 1.15, () => { sofa(8, 0, 1); carton(190, 0, 66, 60); }, T() * 320); man(x + 484, -56, 0.9, { c: W, arm: 'wave' }); look(x + 300); });
    shot(1, 2, () => { road(0); bridge(900); sign(1010, -214, '3.2'); van(go(1, 2, -300, 260), 32, 1.12, () => sofa(8, 0, 1)); look(go(1, 1.6, 500, 900)); });
    shot(2, 3, () => { road(0); bridge(1000); sign(1110, -214, '3.2'); const x = go(2, 2.9, 200, 420); van(x, 32, 1.12, () => sofa(8, 0, 1)); sign(x + 185, -300, '3.5', A); look(900); });
    shot(3, 4, () => { road(0); bridge(560); const x = go(3, 3.3, 400, 980); van(x, 32, 1.12, () => sofa(8, 0, 1)); if (x > 560) { at(x, 32, 1.12, () => { box(-4, -262, 340, 50, N, 1, 0); many(6, (i) => way(`M${i * 54} -204L${i * 54 + 14} ${-226 - (i % 2) * 14}L${i * 54 + 30} -204Z`, C)); }); at(560 + 90, -290, 1, () => box(-150, 0, 300, 18, C, 1, 4), -0.2); [0, 1, 2].forEach((i) => line(`M${x - 40 + i * 120} ${-270 - i * 10}q30 -20 60 0t60 0`, W, 7, 0.8)); } swarm(700, -200, lin(3.1, 3.4), 160); look(x + 100); });
    ending(() => { sofa(0, 0, 1); line([236, -170, 236, -6], A, 8); [-170, -6].forEach((y) => line([222, y, 250, y], A, 8)); });
  },
  // chair-from-someone-else
  () => {
    shot(0, 1, () => { street(); van(560, 32, 1.3, () => { stack(0, 0, 4, 2, 60, () => A); [20, 100, 180].forEach((x) => chair(x, -104, 0.7, W)); }); [300, 400].forEach((x, i) => man(x, 20, 1.7, { c: [W, P][i], arm: 'wave' })); man(1290, 20, 1.7, { c: A, dir: -1, arm: 'wave' }); });
    shot(1, 2, () => { indoor(); stack(420, 0, 11, 4, 62, () => A); [560, 800, 1040].forEach((x, i) => at(0, bob(10, 2, i), 1, () => ask(x, -270, 0.9, W))); });
    shot(2, 3, () => { box(-100, -400, 860, 400, P, 0.16, 0); ground(0.36); box(790, -400, 20, 400, P, 0.8); man(200, 0, 1.9, { c: A, arm: 'up' }); [350, 500, 650].forEach((x) => chair(x, 0, 1.6, W)); table(1130, 0, 1.5); man(1010, 0, 1.5, { c: P, arm: 'hold' }); ask(1330, -130, 1); });
    shot(3, 4, () => { indoor(); table(800, 0, 2); chair(480, 0, 1.5, W); chair(1120, 0, 1.5, W, 0); man(480, -40, 1.7, { c: A, arm: 'hold' }); man(1120, -40, 1.7, { c: P, arm: 'hold', dir: -1 }); man(800, -6, 1.8, { c: W, arm: 'up' }); at(800, -136, 1, () => { box(-70, -50, 140, 50, W, 1, 6); box(-70, -34, 140, 12, C); [-40, 0, 40].forEach((x) => { line([x, -50, x, -74], A, 7); dot(x, -82 + bob(2, 9, x), 6, C); }); }); });
    ending(() => { many(6, (i) => { const x = 4 + (i % 3) * 86, y = -Math.floor(i / 3) * 62; carton(x, y, 80, 58, P); box(x, y - 34, 80, 12, tape(i % 3), 1, 0); }); });
  },
  // trash-can-that-moved
  () => {
    shot(0, 1, () => { indoor(); [0, 1, 2].forEach((i) => lift(((T() * 420 + i * 560) % 1900) - 140, 0, 1.7, { step: 15, phase: i }, [A, P, W][i])); many(3, (i) => line([((T() * 420 + i * 560) % 1900) - 300, -60 - i * 40, ((T() * 420 + i * 560) % 1900) - 220, -60 - i * 40], W, 7, 0.6)); trash(1240, 0, 1.3); });
    shot(1, 2, () => { indoor(); const x = go(1.3, 2, 900, 1300); trash(x + 90, on(1.2, 1.3) * -50, 1.5); mover(go(1, 1.25, 300, 880) + (x - 900), 0, 1.9, { arm: 'push', step: 9 }); me(420, 0, 1.8, { arm: 'up' }); });
    shot(2, 3, () => { sun(1290, -240, 74); shine(1290, -240, 100); hills(0.3, T() * 120, 90, A); road(T() * 260); van(520, 32, 1.2, () => { trash(70, 0, 1.1); sofa(130, 0, 0.8); }, T() * 260); page(260, -200, String(1 + Math.floor(lin(2, 2.99) * 2)), 1.1); });
    shot(3, 4, () => { indoor(); pane(360); trash(800, 0, 1.7); many(6, (i) => line(`M${640 + i * 66} -190q${30 * Math.sin(T() * 2 + i)} -40 0 -80t0 -70`, A, 9, 0.8)); me(480, 0, 1.9, { arm: 'push', dir: -1 }); man(1130, 0, 1.9, { c: P, arm: 'push' }); [[480, -1], [1130, 1]].forEach(([x, d]) => dot(x + d * 20, -166, 9, C)); });
    ending(() => { at(0, 0, 1, goods); at(214, -126, 1, () => { box(-30, -36, 60, 36, W, 1, 4); tick(0, -18, 0.5, C); }); });
  },
  // friday-five-oclock
  () => {
    const jam = (v, y = 30, k = 0.9, n = 8, red = 0) => many(n, (i) => car(((i * 270 + T() * v) % (n * 270)) - 260, y, k, red && i % 3 === 0 ? C : [P, W, A][i % 3]));
    shot(0, 1, () => { city(0, 0.9, 0.5); city(700, 1, 0.45); clock(1330, -240, 84, 17); road(0); van(go(0, 1, 100, 560), 40, 0.85, () => { stack(0, 0, 4, 2, 60); }); many(4, (i) => car(go(0, 1, 800, 1160) + i * 250, 40, 0.9, [P, A, W, C][i])); });
    shot(1, 2, () => { hills(0.24, 0, 90); road(0); jam(0, 0, 0.8); van(420 + on(1.5, 1.7) * 40, 74, 0.95, () => stack(0, 0, 4, 2, 60)); [-20, 860, 1130, 1400].forEach((x, i) => car(x + 60, 78, 0.95, [A, P, W, C][i])); num('1 m', 800, -230, 130, A, on(1.5, 1.6)); });
    shot(2, 3, () => { hills(0.24, 0, 90); moon(1350, -310, 36); road(0); jam(6, 0, 0.8, 8, 1); van(420, 74, 1, () => { [50, 130, 210].forEach((x, i) => { man(x, 0, 1, { c: [W, A, P][i], arm: 'push' }); }); }); [860 + 120, 1290].forEach((x, i) => car(x, 78, 0.95, i ? P : C)); num(String(Math.floor(lin(2, 3) * 19)), 640, -250, 130, C); });
    shot(3, 4, () => { houses(0, 22, 9, 0.24, 1, 0.05); facade(900, 380, 4, { lit: on(3.4, 3.8) }); road(0); moon(300, -310, 40); clock(640, -250, 84, 3); van(go(3, 3.3, -300, 300), 36, 1, () => stack(0, 0, 4, 2, 60)); if (on(3.4, 3.5)) { [960, 1090, 1200].forEach((x, i) => man(x, -96 - (i % 2) * 84, 0.6, { c: W, arm: 'up' })); many(3, (i) => ring(560, -40, 30 + ((T() * 70 + i * 30) % 90), A, 7, 0.7)); } });
    ending(() => { at(0, 0, 1, goods); clock(216, -124, 34, 6); });
  },
  // bed-on-vacation
  () => {
    const two = (f, g2) => { van(160, 32, 1, f); van(900, 32, 1, g2); };
    shot(0, 1, () => { street(); two(null, null); at(300, -270, 1, () => { at(0, 26, 0.34, () => castle(0, 0, 1)); }); at(1060, -270, 1, () => { palm(0, 60, 0.7); oval(30, 60, 90, 12, P); }); bed(780, 20, 0.7); });
    shot(1, 2, () => { street(); const u = on(1.2, 1.7); two(() => stack(100, 0, 2, 2, 60), () => { if (u >= 1) bed(126, 0, 0.86); }); if (u < 1) bed(mix(690, 1000, u), mix(20, -10, u), 0.95); mover(mix(560, 850, u), 24, 1.7, { arm: 'push', ...walk }); at(1060, -270, 1, () => { palm(0, 60, 0.7); }); cross(1230, -260, 1, C); });
    shot(2, 3, () => { box(-100, -400, 880, 600, P, 0.1, 0); sun(560, -240, 50); palm(150, 20, 1.5); ground(0.36, A); bed(440, 10, 1.3); [0, 1].forEach((i) => line(`M${60 + i * 300} 62q50 -16 100 0t100 0`, W, 8)); box(790, -400, 20, 620, W, 0.9); box(810, 0, 900, 200, P, 0.36, 0); pane(960, -290, P); man(1230, 0, 1.9, { c: W, skirt: true, arm: on(2.4, 2.5) ? 'up' : 'down' }); line([1010, -6, 1420, -6], A, 7, 0.6 + 0.4 * Math.sin(T() * 4)); });
    shot(3, 4, () => { indoor(); pane(300); const x = go(3, 3.5, 1500, 800); bed(x, 0, 1.6); many(22, (i) => { const t = (T() * 0.8 + rnd(i)) % 1; dot(x - 150 + rnd(i, 2) * 320, -60 + t * 64, 6, A); }); many(9, (i) => dot(x - 140 + i * 34, 6, 8, A)); oval(x + 60, -176, 26, 14, W); mover(x + 260, 0, 1.8, { dir: -1, arm: 'push', ...go1(3, 3.5) }); me(430, 0, 1.9, { skirt: true, arm: 'up' }); page(1400, -210, '7', 1); });
    ending(() => { bed(126, 0, 0.92); box(190, -78, 58, 34, W, 1, 4); line([200, -66, 238, -66], C, 6); line([200, -54, 228, -54], C, 6); });
  },
  // fridge-that-cried
  () => {
    const ice = (x, y, k = 1, melt = 0) => at(x, y, k, () => { way('M-24 -40L0 20L24 -40Z', A); dot(0, -54 + melt * 30, 27 * (1 - melt * 0.5), W); dot(10, -84 + melt * 40, 18 * (1 - melt), C); });
    shot(0, 1, () => { indoor(); fridge(800, 0, 2.3); ice(1010, -140, 1.3); line([880, -6, 1120, -6, 1120, -60], W, 8); me(560, 0, 1.9, { arm: 'push' }); [740, 860].forEach((x, i) => star(x, -240 + i * 60, 14, W)); });
    shot(1, 2, () => { sun(1290, -250, 70); shine(1290, -250, 96); hills(0.3, T() * 120, 100); road(T() * 260); van(520, 32, 1.25, () => { fridge(60, 0, 1.3); stack(110, 0, 2, 2, 66); many(4, (i) => dot(40 + i * 14, -((60 - T() * 50 - i * 16) % 60 + 60) % 60, 6, W)); }, T() * 260); clock(260, -240, 76, mix(12, 17, lin(1, 2))); });
    shot(2, 3, () => { street(); van(300, 70, 1.9, () => { const h = go(2, 2.8, 6, 60); stack(96, -h * 0.7 + bob(4, 3), 2, 1, 66); carton(20, -h * 0.5 + bob(5, 3, 1), 60, 52, P); box(0, -h, 262, h + 6, P, 0.75, 0); many(4, (i) => line(`M${i * 66} ${-h + 10 + bob(3, 3, i)}q16 -8 32 0t32 0`, W, 5)); }); me(1380, 20, 1.8, { dir: -1, arm: 'up' }); many(5, (i) => dot(360 + i * 16, 60 + ((T() * 60 + i * 9) % 26), 6, P)); });
    shot(3, 4, () => { indoor(); fridge(800, 0, 2.3); [-20, 24].forEach((d, i) => { dot(800 + d, -190, 7, N); dot(800 + d, -176 + ((T() * 70 + i * 40) % 110), 8, P); }); line('M780 -140Q802 -156 824 -140', N, 7); oval(1010, 4, 130, 14, W); ice(1010, -20, 1.3, go(3, 3.5, 0.5, 1)); oval(700, 8, 190, 12, P); me(520, 0, 1.9, { arm: 'down' }); });
    ending(() => { fridge(54, 0, 1.3); sofa(108, 0, 0.84); });
  },
  // landlord-was-on-time
  () => {
    const flat = (n) => { indoor(); doorway(260, 1.3, A, 1); stack(560, 0, 5, n, 70); piano(1120, 0, 1.4); };
    const lord = (x, o = {}) => man(x, 0, 1.9, { c: P, hat: 'top', ...o });
    shot(0, 1, () => { indoor(); doorway(260, 1.3, A, 1); bubble(880, -210, 1.25, () => { at(-16, -20, 1.2, () => { ring(-50, 0, 22, C, 12); line([-28, 0, 60, 0], C, 12); line([36, 0, 36, 24], C, 10); line([58, 0, 58, 28], C, 10); }); }); lord(560, { arm: 'push' }); clock(1330, -250, 84, 12); });
    shot(1, 2, () => { flat(3); clock(960, -290, 66, 11.5); me(470, 0, 1.8, { arm: 'up' }); ask(470, -230, 0.8); });
    shot(2, 3, () => { flat(3); clock(960, -290, 66, 12); lord(go(2, 2.3, 120, 420), { arm: 'push', ...go1(2, 2.3) }); me(1400, 0, 1.8, { dir: -1, arm: 'up' }); });
    shot(3, 4, () => { indoor(); stack(480, 0, 3, 1, 90); stack(980, 0, 3, 1, 90); lord(620, { arm: 'hold' }); me(1060, -40, 1.8, { dir: -1, arm: 'hold' }); [700, 980].forEach((x) => { box(x - 20, -130, 36, 32, C, 1, 5); smoke(x, -136, 0.5, W, 0); }); page(840, -130, String(13 + Math.floor(lin(3, 3.99) * 5)), 1.3); piano(1380, 0, 1.2); });
    ending(() => { piano(96, 0, 0.92); stack(194, 0, 1, 2, 58); });
  },
  // five-stars-in-one-day
  () => {
    shot(0, 1, () => { indoor(); me(430, 0, 2, { arm: on(0.5, 0.6) ? 'up' : 'push' }); [0, 1, 2, 3, 4].forEach((i) => { const t = on(0.08 + i * 0.1, 0.2 + i * 0.1); if (t) five(640 + i * 160, -190, 66 * t + bob(3, 3, i), A); }); });
    shot(1, 2, () => { indoor(); many(50, (i) => { const t = on(1 + i * 0.012, 1.1 + i * 0.012), x = 420 + (i % 10) * 84, y = -330 + Math.floor(i / 10) * 64; if (t) { five(x, y + 20, 26 * t, i % 7 ? A : W); } }); page(1400, -120, '2', 1.5); me(290, 0, 1.9, { arm: 'down' }); });
    shot(2, 3, () => { street(); facade(80, 300, 4); sofa(480, 20, 1.6); wardrobe(420, 20, 1); me(760, 20, 1.8, { arm: on(2.5, 2.6) ? 'up' : 'down' }); const x = go(2, 2.5, 1800, 1180); car(x, 34, 0.8, P); man(x - 20, -40, 0.5, { c: C }); man(x + 22, -40, 0.5, { c: C }); });
    shot(3, 4, () => { street(); car(1180, 34, 0.8, P); sofa(560, 20, 2.2); dot(690, -90, 10, N); dot(790, -90, 10, N); line('M700 -50Q740 -76 780 -50', N, 9); [0, 1, 2, 3, 4].forEach((i) => { const x = 420 + i * 160, a = on(3.1, 3.5); fade(0.9, () => five(x, -250 + a * 0, 50, i < 5 * (1 - a) ? A : P)); }); });
    ending(() => { sofa(0, 0, 0.94); five(216, -90, 40, A); });
  },
  // cash-only
  () => {
    const atm = (x) => { box(x - 70, -230, 140, 230, W, 1, 8); box(x - 50, -200, 100, 66, N, 1, 4); many(9, (i) => box(x - 36 + (i % 3) * 26, -118 + Math.floor(i / 3) * 20, 18, 12, P, 1, 2)); box(x - 44, -50, 88, 12, N); coin(x, -166, 22); };
    shot(0, 1, () => { street(); van(820, 32, 1.1, () => { sofa(4, 0, 0.9); stack(186, 0, 1, 2, 64); }); mover(680, 20, 1.9, { arm: 'down', dir: -1 }); me(420, 20, 1.8, { arm: 'wave' }); smoke(800, 0, 0.9 * (1 - on(0.4, 0.7)), P); });
    shot(1, 2, () => { street(); shut(900, 1, null, 1); mover(760, 20, 2, { dir: -1, arm: 'push' }); me(360, 20, 1.8, { arm: on(1.5, 1.6) ? 'up' : 'push' }); at(560, -210, 1, () => { box(-90, -50, 180, 96, W, 1, 8); coin(0, 0, 36); }); [420].forEach((x) => { box(x + 20, -122, 62, 40, P, 1, 4); box(x + 20, -112, 62, 9, N); cross(x + 51, -102, 0.9); }); });
    shot(2, 3, () => { houses(-((T() * 90) % 60), 26, 9, 0.3); road(T() * 200); const t = lin(2, 2.9); me(mix(300, 1120, t), 20, 1.8, { step: 13 }); atm(1320); clock(800, -270, 76, mix(3, 5, lin(2, 3))); look(mix(500, 1100, t)); });
    shot(3, 4, () => { street(); const x = go(3.3, 4, 900, 1800); shut(x, 1, null, 1); many(5, (i) => dot(x - 30 - i * 30, 10 + bob(6, 9, i), 15 - i * 2, P, on(3.3, 3.4))); me(620, 20, 1.8, { arm: 'up' }); sofa(200, 20, 1.3); stack(480, 20, 1, 2, 64); at(880, -200, 1, () => { paper(0, 60, 1.1, 0); ask(0, 40, 0.9, C); }); });
    ending(() => { sofa(0, 0, 0.84); paper(208, 0, 0.86); });
  },
  // insured-but-not-for-this
  () => {
    shot(0, 1, well(() => { stair(520, 12, 84, 44); const q = lin(0, 0.92) * 8, s = Math.floor(q), f = q % 1, x = 1300 - (s + f) * 100, y = -440 + (s + f) * 52.4 - Math.sin(f * 3.14) * 60 + 20; tv(Math.max(430, x), Math.min(0, y), 1.1, { turn: q * 0.9, crack: q > 2 }); mover(1480, -420 + 50, 1.2, { dir: -1, arm: 'up' }); me(250, 0, 1.9, { arm: 'up' }); }));
    const boss = (x, o = {}) => man(x, 0, 2.1, { c: A, hat: 'top', ...o });
    shot(1, 2, () => { indoor(); tv(380, 0, 1.3, { crack: 1, turn: 0.12 }); me(620, 0, 1.9, { arm: 'down' }); boss(1180, { dir: -1, arm: 'up' }); at(900, -170, 1.5, () => { way('M0 -70L56 -48V8Q48 58 0 80Q-48 58 -56 8V-48Z', C); tick(0, 0, 0.7, W); }); });
    shot(2, 3, () => { indoor(); boss(420, { arm: 'push' }); at(860, 0, 1, () => { box(-180, -350, 400, 350, W, 1, 6); const n = on(2.45, 2.55) ? 16 : 8, g = 320 / n; many(n, (i) => box(-150, -330 + i * g, 340 - (i % 3) * 50, g * 0.38, P, 1, 0)); }); const gx = 820 + bob(120, 1.4), gy = -190 + bob(90, 2); dot(gx, gy, 62, A, 0.5); ring(gx, gy, 62, C, 12); line([gx - 46, gy + 46, gx - 130, gy + 130], C, 16); });
    shot(3, 4, () => { indoor(); tv(430, 0, 1.3, { crack: 1, turn: 0.12 }); carton(560, 0, 170, 130); cross(645, -220, 1.3); me(860, 0, 1.9, { arm: 'up' }); boss(1180, { dir: -1, arm: 'up' }); });
    ending(() => { tv(96, 0, 0.94); at(214, -66, 0.8, () => { way('M0 -70L56 -48V8Q48 58 0 80Q-48 58 -56 8V-48Z', C); tick(0, 0, 0.7, W); }); });
  },
  // scratch-was-already-there
  () => {
    const top = (x, k = 1, scratch = 0) => at(x, 0, k, () => { table(0, 0, 1.6); if (scratch) line([-64, -124, -20, -134, 30, -120, 76, -132], N, 9); });
    shot(0, 1, () => { indoor(); pane(300); top(800, 1.5); shine(800, -210, 60, W); me(430, 0, 1.9, { skirt: true, arm: 'wave' }); [660, 940].forEach((x, i) => star(x, -230, 18 * Math.abs(Math.sin(T() * 2 + i)), W)); });
    shot(1, 2, () => { street(); van(120, 32, 1, null); const x = go(1, 1.5, 560, 900); top(x, 1.3, 1); mover(x - 190, 20, 1.8, { arm: 'push', ...go1(1, 1.5) }); me(1280, 20, 1.8, { skirt: true, dir: -1, arm: on(1.5, 1.6) ? 'up' : 'down' }); ring(x + 10, -166, 70, C, 12, on(1.5, 1.7)); });
    shot(2, 3, () => { indoor(); top(800, 1.3, 1); const s = Math.floor(lin(2, 3) * 6) % 2; mover(470, 0, 2, { arm: s ? 'push' : 'down' }); me(1130, 0, 2, { skirt: true, dir: -1, arm: s ? 'down' : 'push' }); if (s) bubble(590, -270, 0.8, () => tick(0, -14, 1, C)); else at(1010, -270, [-0.8, 0.8], () => { bubble(0, 0, 1, () => cross(0, -14, 1, C)); }); });
    shot(3, 4, () => { indoor(); top(800, 1.1, 1); at(800, -270, 1, () => { box(-110, -70, 220, 150, W, 1, 6); box(-94, -56, 188, 104, N, 1, 2); ask(0, 40, 0.7); }); mover(460, 0, 2); me(1140, 0, 2, { skirt: true, dir: -1 }); });
    ending(() => { table(110, 0, 1.1); at(214, 0, 1, () => { box(-40, -60, 84, 58, W, 1, 8); dot(2, -30, 20, N); dot(2, -30, 11, P); box(-26, -72, 30, 14, W, 1, 3); }); });
  },
  // everybody-moves-on-the-first
  () => {
    const row = () => [20, 330, 640, 950, 1260].forEach((x, i) => facade(x, 290, 4 - (i % 2), { c: i % 2 ? C : P }));
    shot(0, 1, () => { row(); road(0); page(800, -40, '1', 1.7); [150, 460, 1120, 1420].forEach((x, i) => lift(x + bob(30, 2, i), 24, 1.3, { phase: i, dir: i > 1 ? -1 : 1 }, [A, W, P, C][i])); });
    shot(1, 2, () => { row(); road(0); [-60, 420, 900, 1380].forEach((x, i) => van(x + bob(5, 8, i), 24, 0.8, () => stack(0, 0, 4, 2, 60))); [180, 680, 1180].forEach((x, i) => van(x + bob(5, 8, i + 4), 90, 0.8, () => sofa(10, 0, 1.1))); });
    shot(2, 3, well(() => { stair(460, 13, 84, 44); const t = on(2, 2.5); at(mix(560, 760, t), mix(-90, -196, t), 1, () => sofa(-130, 0, 1.4), -0.48); at(mix(1240, 1040, t), mix(-450, -344, t) + 24, 1, () => sofa(-130, 0, 1.4, A), -0.48); mover(mix(380, 560, t), mix(0, -60, t), 1.5, { arm: 'push', step: 5 }); if (on(2.5, 2.55)) swarm(900, -280, (T() * 0.8) % 1, 90); }));
    shot(3, 4, () => { row(); road(0); van(go(3, 4, -400, 1500), 40, 1, () => {}); page(800, -180, '15', 1.3); cat(560, 20, 1.1); tree(960, 20, 0.9); look(go(3, 4, 500, 1000)); });
    ending(() => { sofa(0, 0, 0.94); page(216, -6, '15', 0.72); });
  },
  // van-full-of-air
  () => {
    const few = (s = 0) => { box(6 + s, -52, 80, 20, A); line([14 + s, -36, 14 + s, 0], A, 7); line([78 + s, -36, 78 + s, 0], A, 7); many(2, (i) => carton(110 + s + i * 44, 0, 40, 34)); };
    shot(0, 1, () => { street(); facade(60, 300, 4); van(700, 40, 1.45, () => {}); bed(470, 20, 0.7); many(6, (i) => carton(1420 + (i % 2) * 50 - 30, 20 - Math.floor(i / 2) * 40, 46, 36)); me(600, 20, 1.5, { arm: 'up' }); });
    shot(1, 2, () => { hills(0.3, T() * 140, 110); road(T() * 300); const s = bob(40, 3); van(480, 32, 1.35, () => few(s + 20), T() * 300); [0, 1, 2].forEach((i) => line(`M${600 + i * 90} ${-210 + bob(8, 2, i)}q20 -14 40 0t40 0`, W, 7, 0.8)); });
    shot(2, 3, () => { hills(0.3, T() * 140, 110); road(T() * 300); van(200 + bob(10, 1), 32, 1.1, () => few(20), T() * 300); van(880 + bob(10, 1, 2), 32, 1.1, () => { chair(40, 0, 0.9, W); carton(120, 0, 70, 56, P); }, T() * 300); });
    shot(3, 4, () => { street(); van(120, 32, 0.9, () => few(20)); van(1020, 32, 0.9, () => { chair(40, 0, 0.9, W); carton(120, 0, 70, 56, P); }); me(660, 20, 1.7, { arm: 'push', dir: -1 }); man(900, 20, 1.7, { c: P, arm: 'push' }); [350, 1260].forEach((x) => coins(x, -230, Math.ceil(5 * lin(3, 3.6)), 30)); });
    ending(() => { bed(64, 0, 0.48); stack(128, 0, 2, 1, 40); chair(224, 0, 0.8, W); stack(4, -74, 3, 2, 44, (i) => [P, W][i % 2]); carton(150, -40, 90, 62, C); });
  },
  // lamp-without-a-hat
  () => {
    shot(0, 1, () => { indoor(); lamp(800, 0, 1.6, { lit: 1 }); carton(960, 0, 110, 90); carton(1100, 0, 150, 120, P); me(560, 0, 1.9, { arm: on(0.5, 0.6) ? 'up' : 'push' }); });
    const ride = (f) => { hills(0.3, T() * 140, 110); road(T() * 300); van(480, 40, 1.5, f, T() * 300); };
    shot(1, 2, () => { const a = 0.34 * Math.sin(T() * 2.2); ride(() => { lamp(80, 0, 0.84, { turn: a * 0.7 }); shelf(200, 0, 0.9); }); [0, 1].forEach((i) => line(`M${1290 + i * 60} ${-250 + i * 40}q40 20 20 70`, W, 9, 0.7)); });
    shot(2, 3, () => { const u = on(2.3, 2.6); ride(() => { lamp(80 - u * 6, 0, 0.84, { turn: -u * 0.5, shade: u < 0.7 }); at(222, 0, 1, () => shelf(0, 0, 0.9), -u * 1.0); if (u > 0.7) at(40, -10, 1, () => oval(0, -6, 44, 9, C)); }); swarm(620, -60, lin(2.5, 2.75), 120); });
    shot(3, 4, () => { indoor(); pane(300, -290, N); lamp(800, 0, 1.6, { shade: 0, lit: 1 }); shine(800, -296, 60, W); me(540, 0, 1.9, { arm: 'push' }); at(620, -116, 1, () => oval(0, 0, 60, 12, C)); });
    ending(() => { lamp(48, 0, 0.76, { shade: 0 }); carton(90, 0, 76, 62, P); way('M112 -72L120 -100H142L150 -72Z', C); sofa(172, 0, 0.5); });
  },
  // drawers-that-flew-open
  () => {
    const sock = (x, y, a, c = C) => at(x, y, 1, () => way('M-12 -30H10V0L30 12V26H-12Z', c), a), fork = (x, y, a) => at(x, y, 1, () => { line([0, 30, 0, -6], W, 8); [-9, 0, 9].forEach((d) => line([d, -6, d, -28], W, 5)); }, a), heart = (x, y, a) => at(x, y, 1, () => { box(-30, -20, 60, 40, W, 1, 3); way('M0 12L-14 -2A8 8 0 0 1 0 -10A8 8 0 0 1 14 -2Z', C); }, a);
    shot(0, 1, () => { indoor(); dresser(800, 0, 1.9); mover(540, 0, 1.9, { arm: 'push' }); mover(1060, 0, 1.9, { dir: -1, arm: 'push' }); sock(700, -260, 0.2); fork(800, -262, 0.3); heart(900, -262, -0.1); });
    const steps = () => stair(620, 11, 84, 44);
    shot(1, 2, well(() => { steps(); const u = on(1.3, 1.8); dresser(1060, -250, 1.3, { turn: -0.2 - u * 0.45, out: 0 }); mover(1240, -310, 1.5, { dir: -1, arm: 'push' }); mover(840, -120, 1.5, { arm: 'up' }); }));
    shot(2, 3, well(() => { steps(); dresser(1060, -250, 1.3, { turn: -0.65, out: -on(2, 2.2) }); mover(1240, -310, 1.5, { dir: -1, arm: 'up' }); mover(840, -120, 1.5, { arm: 'up' }); many(18, (i) => { const t = lin(2.1 + i * 0.03, 2.65 + i * 0.03); if (t <= 0) return; const x = mix(960, 180 + (i * 67) % 480, t), y = mix(-300, 0, t * t) - Math.sin(t * 3.14) * 60; [sock, fork, heart][i % 3](x, y, t * 7, [C, A, P][i % 3]); }); }));
    shot(3, 4, well(() => { steps(); dresser(1100, -250, 1.3, { turn: -0.1, out: 0 }); many(14, (i) => [sock, fork, heart][i % 3](200 + (i * 67) % 560, 20 - (i % 2) * 8, i, [C, A, P][i % 3])); man(260, 0, 1.9, { c: A, skirt: true, arm: 'hold' }); heart(350, -130, 0.1); man(560, 0, 1.9, { c: P, dir: -1, arm: 'up' }); many(3, (i) => dot(430 + i * 26, -250 + bob(6, 3, i), 8, W)); }));
    ending(() => { dresser(70, 0, 0.94); line([-4, -66, 144, -66], W, 11); stack(162, 0, 1, 2, 78); });
  },
  // and-then-the-cellar
  () => {
    shot(0, 1, () => { street(); van(560, 32, 1.35, () => { stack(0, 0, 4, 3, 61); }); mover(420, 20, 1.9, { arm: 'up' }); mover(1320, 20, 1.9, { dir: -1, arm: 'up' }); });
    shot(1, 2, () => { box(-100, -400, 1800, 400, P, 0.1, 0); ground(0.36); doorway(800, 1.45, C, on(1.2, 1.7)); if (on(1.4, 1.5)) { fade(0.5, () => way('M730 0L640 90H960L880 0Z', A)); dot(770, -70, 6, W); dot(790, -70, 6, W); } man(560, 0, 1.9, { c: W, arm: 'push' }); mover(1120, 0, 1.9, { dir: -1, arm: on(1.6, 1.7) ? 'up' : 'down' }); });
    const stuff = (x, y) => { [0, 1].forEach((i) => line([x + i * 24, y, x + i * 24 + 20, y - 230, x + i * 24 + 34, y - 250], i ? C : A, 11)); [0, 1].forEach((i) => many(2, (j) => { dot(x + 150 + i * 96, y - 46 - j * 2, 46, P); dot(x + 150 + i * 96, y - 46, 20, N); })); [0, 1].forEach((i) => { dot(x + 200, y - 130, 44, P); dot(x + 200, y - 130, 19, N); }); [0, 1, 2].forEach((i) => { box(x + 320 + i * 62, y - 62, 54, 62, W, 1, 4); box(x + 320 + i * 62, y - 62, 54, 20, [C, A, P][i], 1, 3); }); at(x + 590, y, 1, () => { box(-60, -100, 120, 90, C, 1, 4); oval(0, -100, 60, 14, W); oval(0, -10, 60, 12, A); [-36, 0, 36].forEach((a) => line([a - 14, -92, a + 14, -18], A, 6)); }); };
    shot(2, 3, () => { indoor(); stuff(400, 0); man(300, 0, 1.9, { c: W, arm: 'up' }); mover(1260, 0, 1.9, { dir: -1, arm: 'down' }); });
    shot(3, 4, () => { street(); van(1000, 32, 1.05, () => stack(0, 0, 4, 3, 61)); stuff(60, 24); [760, 870].forEach((x) => mover(x, 24, 1.8, { dir: on(3.5, 3.55) ? -1 : 1 })); many(3, (i) => dot(780 + i * 34, -240, 9, W, on(3.3 + i * 0.15, 3.4 + i * 0.15))); });
    ending(() => { [0, 1].forEach((i) => line([14 + i * 18, 0, 26 + i * 18, -150], i ? C : A, 9)); [84, 84].forEach((x, i) => { dot(x + 10, -36 - i * 70, 34, P); dot(x + 10, -36 - i * 70, 14, N); }); sofa(138, 0, 0.72); });
  },
  // first-night-without-a-fork
  () => {
    const pile = (n = 4) => stack(560, 0, 11, n, 60, () => A);
    shot(0, 1, () => { indoor(); pane(300, -290, N); moon(300, -220, 26); pile(3); me(430, 0, 1.9, { arm: 'up' }); lift(go(0, 0.5, 1560, 1330), 0, 1.7, { dir: -1, ...go1(0, 0.5) }); });
    const kettle = (x, y, k = 1, c = C) => at(x, y, k, () => { way('M-40 0L-32 -66H32L40 0Z', c); line('M-26 -66Q0 -110 26 -66', c, 9); line([36, -30, 66, -58], c, 12); });
    shot(1, 2, () => { indoor(); pile(3); me(430, 0, 1.9, { arm: 'up' }); bubble(900, -270, 0.95, () => { kettle(-20, 40, 1); smoke(50, -20, 0.5, P, 1); }); ask(1180, -250, 1); man(1370, 0, 1.9, { c: P, dir: -1, arm: 'push' }); });
    shot(2, 3, () => { indoor(); pile(4); many(33, (i) => line([574 + (i % 11) * 64, -18 - Math.floor(i / 11) * 52, 606 + (i % 11) * 64, -18 - Math.floor(i / 11) * 52], N, 6)); const x = bob(300, 0.9) + 880; ring(x, -110, 76, W, 18); line([x + 54, -56, x + 128, 18], W, 22); me(420, 0, 1.9, { arm: 'up' }); });
    shot(3, 4, () => { indoor(); pane(300, -290, N); carton(660, 0, 280, 100, A); [[560, 1, W], [1040, -1, P]].forEach(([x, d, c]) => man(x, 0, 1.9, { c, dir: d, arm: 'push' })); at(800, -100, 1, () => { way('M-60 -40H60L40 0H-60Z', W); many(6, (i) => line(`M${-46 + i * 17} -42q6 -14 0 -26`, C, 6)); }); at(700, -170 + bob(14, 3), 1, () => box(-14, -70, 28, 130, W, 1, 2), 0.4); at(910, -170 + bob(14, 3, 2), 1, () => { oval(0, 40, 17, 28, C); line([0, 20, 0, -60], C, 11); }, -0.4); stack(1160, 0, 4, 3, 60, () => A); });
    ending(() => { stack(4, 0, 3, 2, 56, () => P); kettle(214, 0, 0.9, A); });
  },
  // bike-that-came-out-flat
  () => {
    shot(0, 1, () => { street(); van(760, 32, 1.3, () => { if (on(0.7, 0.75)) bike(70, 0, 1, { rider: false }); }); const u = on(0.15, 0.7); if (u < 1) bike(mix(360, 840, u), mix(20, -20, u), 1.25, { rider: false }); mover(mix(200, 640, u), 24, 1.8, { arm: 'push', ...walk }); });
    shot(1, 2, () => { street(); const t = lin(1, 1.9) * 3; van(560, 32, 1.45, () => { at(20, 0, [1 - Math.min(0.75, t * 0.26), 1], () => bike(40, 0, 1, { rider: false })); if (t > 0.4) at(58 + Math.max(0, 1 - t) * 260, 0, 1, () => sofa(0, 0, 0.7)); if (t > 1.3) fridge(180, 0, 1.1); if (t > 2) stack(208, 0, 1, 3, 50); if (t > 2.3) stack(60, -62, 2, 2, 46); }); mover(1340, 24, 1.8, { dir: -1, arm: 'push' }); });
    shot(2, 3, () => { street(); van(140, 32, 1.1, null); at(go(2, 2.5, 420, 900), 10, [1.5, 1.5], () => at(0, 0, [0.16, 1], () => bike(0, 0, 1, { rider: false }))); me(1130, 20, 1.9, { dir: -1, arm: on(2.5, 2.6) ? 'up' : 'push' }); mover(700, 20, 1.8, { arm: 'down' }); });
    shot(3, 4, () => { street(); const a = T() * 1.6; oval(800, 30, 300, 22, A, 0.4); at(800 + Math.cos(a) * 260, 10 + Math.sin(a) * 26, [Math.sin(a) > 0 ? -1 : 1, 1], () => bike(0, 0, 1.3, { c: W })); me(330, 20, 1.7, { arm: 'hold' }); many(3, (i) => dot(800 + (i - 1) * 50, -240 + bob(6, 2, i), 8, W)); });
    ending(() => { stack(0, 0, 2, 2, 48); at(178, 0, 1, () => bike(0, 0, 0.94, { rider: false })); line([126, -46, 236, -46], W, 7); });
  },
  // mattress-in-the-rain
  () => {
    shot(0, 1, () => { rain(90, 60); street(); facade(160, 320, 4); mattress(820, -60, 1.5, { turn: -0.08 }); mover(640, 20, 1.8, { arm: 'up' }); mover(1000, 20, 1.8, { arm: 'up', dir: -1 }); });
    shot(1, 2, () => { rain(110, 60); street(); facade(160, 320, 4); at(800, 20, 1, () => mattress(0, 0, 1.5, { turn: 1.5 })); mover(go(1.2, 1.9, 660, 340), 20, 1.8, { dir: -1, arm: 'wave', ...walk }); clock(1180, -240, 76, 2); });
    shot(2, 3, () => { rain(130, 60); street(); mattress(760, 20, 2, { wet: go(2, 2.9, 0.1, 1) }); oval(760, 30, 260, 12, P); clock(1180, -240, 76, mix(2, 2.5, lin(2, 2.9))); splash(560, 10, (T() * 0.9) % 1, P); splash(960, 10, (T() * 0.9 + 0.5) % 1, P); });
    shot(3, 4, () => { sun(1290, -250, 54); hills(0.24, 0, 70); ground(); [380, 1180].forEach((x) => line([x, 0, x, -290], P, 14)); line([380, -280, 1180, -280], W, 7); at(780, -270, 1, () => { mattress(0, 220 * 0.35, 1.9, { wet: 1 - on(3, 3.9) * 0.6, turn: 0.04 * Math.sin(T() * 1.5) }); }); [620, 940].forEach((x) => box(x - 7, -296, 14, 40, C)); many(5, (i) => dot(640 + i * 70, -180 + ((T() * 90 + i * 30) % 170), 7, P)); page(1330, -60, String(1 + Math.floor(lin(3, 3.99) * 4)), 1); man(260, 0, 1.8, { c: W, arm: 'hold' }); });
    ending(() => { at(34, 0, 1, () => { box(-26, -166, 54, 164, W, 1, 12); line([-26, -120, 28, -120], C, 8); line([-26, -50, 28, -50], C, 8); }); sofa(76, 0, 1); });
  },
  // two-towns-one-name
  () => {
    const sign = (x, k = 1) => at(x, 0, k, () => { line([-60, 0, -60, -120], P, 12); line([60, 0, 60, -120], P, 12); box(-120, -200, 240, 90, A, 1, 8); many(3, (i) => dot(-60 + i * 60, -155, 16, '#8f4fd0')); });
    shot(0, 1, () => { hills(0.3, 0, 130); ground(); [140, 300].forEach((x) => home(x, 0, 1.1)); church(440, 0, 0.7); sign(640, 1); sign(1010, 1, 1); palm(1180, 0, 1.2); home(1330, 0, 1.3, { roof: A }); home(1480, 0, 1); });
    shot(1, 2, () => { indoor(); box(360, -360, 880, 330, W, 0.95, 10); line('M420 -90Q620 -300 800 -180T1180 -300', P, 12); dot(560, -214, 26, C); dot(1130, -290, 26, C); const u = on(1.3, 1.6); ring(560, -214, 50, C, 12, u); mover(260, 20, 1.9, { arm: 'push' }); ask(1130, -130, 0.8, C); });
    shot(2, 3, () => { houses(0, 8, 9, 0.3); facade(820, 340, 3); sign(1380, 0.9); road(0); van(go(2, 2.4, -500, 160), 32, 1.05, () => sofa(10, 0, 1.1)); tick(1000, -270, 0.9, A); num('12', 920, -116 + 30, 104, W); });
    shot(3, 4, () => { indoor(); doorway(500, 1.45, A, 1); mover(440, 10, 1.7, { arm: 'push' }); sofa(660, 0, 1.9); man(1160, -Math.abs(Math.sin(T() * 7)) * 30, 2, { c: A, arm: 'up', dir: -1 }); party(1160, -250, W); at(900, -230, 1, () => way('M0 30L-40 -8A22 22 0 0 1 0 -32A22 22 0 0 1 40 -8Z', C)); });
    ending(() => { sofa(0, 0, 0.94); at(216, 0, 1, () => { box(-36, -62, 72, 60, W, 1, 4); num('50', 0, -18, 46, '#8f4fd0'); }); });
  },
  // just-a-few-steps
  () => {
    const tower = (x) => facade(x, 320, 5);
    shot(0, 1, () => { indoor(); me(420, 0, 2, { arm: 'hold' }); phone(500, -100, 0.5); bubble(900, -200, 1.25, () => { [0, 1, 2].forEach((i) => box(-70 + i * 46, 30 - (i + 1) * 26, 48, (i + 1) * 26, C, 1, 0)); }); mover(1250, 0, 2, { dir: -1, arm: 'hold' }); });
    shot(1, 2, () => { houses(0, 8, 9, 0.3); tower(820); road(0); van(60, 32, 0.95, () => piano(110, 0, 1)); [600, 700].forEach((x) => mover(x, 20, 1.8, { arm: 'up' })); const y = go(1.2, 1.9, -60, -380); way(`M1210 ${y + 40}L1240 ${y}L1270 ${y + 40}Z`, A); line([1240, -30, 1240, y + 30], A, 14); });
    const steps = () => stair(420, 15, 84, 44);
    shot(2, 3, well(() => { steps(); const t = lin(2, 3), x = mix(560, 800, t), y = -74 - (x - 540) * 0.524; piano(x, y - 20 + bob(4, 9), 1.3, -0.35); mover(x - 190, y + 90, 1.5, { arm: 'push', step: 4 }); mover(x + 190, y - 110, 1.5, { dir: -1, arm: 'push', step: 4 }); num('5', 300, -220, 150); }));
    shot(3, 4, well(() => { steps(); piano(900, -260 + 30, 1.4); man(740, -190, 1.5, { c: C, hat: 'cap', arm: 'push' }); at(1100, -350 + 40, 1, () => man(0, 0, 1.4, { c: P, dir: -1 })); [0, 1, 2].forEach((i) => num('♪', 560 - i * 110, -240 - (i % 2) * 40 + bob(12, 2, i), 110)); man(260, 0, 1.8, { c: W, arm: 'down' }); }));
    ending(() => { piano(130, 0, 1.2); });
  },
  // van-that-took-a-nap
  () => {
    const old = (x, y = 32, k = 1.1, load = null, roll = x) => { van(x, y, k, load, roll); at(x, y, k, () => { box(364, -174, 30, 8, W); line([30, -30, 70, -60, 110, -34], N, 9, 0.6); line([250, -244, 300, -236], N, 9, 0.6); dot(488, -44, 10, A); }); };
    shot(0, 1, () => { street(); old(go(0, 0.7, 1700, 800) + bob(3, 20)); smoke(780, -10, 0.9, P); me(480, 20, 1.8, { arm: 'up' }); coins(620, 20, 2, 34); });
    shot(1, 2, () => { hills(0.34, 0, 140); road(0); const x = go(1, 1.6, -400, 480); old(x, 32, 1.1, () => sofa(10, 0, 1.1)); if (on(1.55, 1.6)) { smoke(x + 540, -150, 2.2, W, 0.4); [0, 1, 2].forEach((i) => num('z', x + 420 + i * 70, -260 - i * 24 + bob(5, 2, i), 60, W, on(1.8, 1.9))); } fir(1330, 0, 1.3); look(x + 300); });
    shot(2, 3, () => { sun(1120, go(2, 3, -160, -90), 64); hills(0.36, 0, 110); road(0); old(40, 32, 1, null); sofa(760, 10, 1.7); man(830, -46, 1.4, { c: W, arm: 'hold' }); man(960, -46, 1.4, { c: P, arm: 'hold' }); fir(1350, 0, 1.4); });
    shot(3, 4, () => { hills(0.3, T() * 30, 120); road(0); const x = go(3, 4, 60, 700); at(x, 0, 1, () => { old(0, -40, 0.85, () => sofa(10, 0, 1.1)); box(-20, -10, 480, 18, A); [20, 90, 360].forEach((w) => { dot(w, 20, 27, N); dot(w, 20, 20, A); }); way('M470 20V-130H560L600 -60V20Z', P); way('M488 -60V-112H548L570 -60Z', N); dot(540, 22, 26, N); dot(540, 22, 19, A); line([470, -130, 420, -220, 400, -100], A, 10); dot(514, -140, 13, C, 0.5 + 0.5 * Math.sin(T() * 6)); }); me(x - 120, 20, 1.6, { step: 7 }); look(x + 200); });
    ending(() => { sofa(0, 0, 0.94); five(188, -40, 24, A); coins(230, 0, 3, 20); });
  },
  // seventeen-black-cables
  () => {
    const tangle = (x, y, k = 1, n = 17) => at(x, y, k, () => many(n, (i) => { const a = rnd(i) * 200 - 100, b = rnd(i, 2) * 200 - 100; line(`M${a} 0Q${b} ${-60 - rnd(i, 3) * 90} ${-a * 0.8} ${-10 - rnd(i, 4) * 60}T${b} -6`, [P, W, P][i % 3], 7); box(b - 9, -18, 18, 14, A, 1, 2); }));
    shot(0, 1, () => { indoor(); tv(800, -110, 2, { lit: 0 }); box(600, -112, 400, 20, A); line([620, -92, 620, 0], A, 12); line([980, -92, 980, 0], A, 12); const u = on(0.4, 0.9); many(17, (i) => line(`M${660 + i * 17} -150Q${640 + i * 20} ${-60 + (i % 3) * 20} ${(1 - u) * (650 + i * 18) + u * (500 + i * 4)} ${-4 - u * 90}`, [P, W][i % 2], 6)); me(430, 0, 1.9, { arm: 'push' }); num(String(Math.round(17 * on(0.3, 0.9))), 1200, -220, 140); });
    shot(1, 2, () => { indoor(); const u = on(1.1, 1.7); way('M680 0L650 -190H950L920 0Z', W); only(660, -400, 280, 400 - 60, () => tangle(800, mix(-250, -130, u), 1.1)); way('M680 0L654 -160H946L920 0Z', W, 0.9); line('M720 -190Q800 -270 880 -190', W, 10); me(480, 0, 1.9, { arm: 'push' }); man(1120, 0, 1.9, { c: P, dir: -1, arm: 'push' }); });
    shot(2, 3, () => { indoor(); tangle(800, 0, 2.2); me(430, 0, 1.9, { arm: 'up' }); [600, 800, 1000].forEach((x, i) => at(0, bob(8, 2, i), 1, () => ask(x, -290, 0.8))); });
    shot(3, 4, () => { indoor(); tv(800, -20, 1.9, { lit: on(3.4, 3.5) }); tangle(620, 0, 0.9, 8); const r = on(3.4, 3.5); at(1200, 0, 1.3, () => { box(-70, -80, 140, 78, C, 1, 8); dot(-30, -40, 24, N); dot(-30, -40, 12, A); box(10, -62, 44, 10, W); dot(20, -28, 7, W); dot(42, -28, 7, W); line([40, -80, 74, -130], W, 6); }); if (r) [0, 1].forEach((i) => num('♪', 1290 + i * 80, -220 - i * 30 + bob(12, 4, i), 104)); me(430, 0, 1.9, { arm: r ? 'up' : 'push' }); page(560, -240, String(Math.min(3, 1 + Math.floor(lin(3, 3.4) * 3))), 0.9); });
    ending(() => { tv(94, 0, 0.94); many(3, (i) => { line(`M${196} ${-20 - i * 34}q30 -16 50 0`, W, 7); box(206, -46 - i * 34 + 20, 24, 15, [C, A, P][i], 1, 2); }); });
  },
  // one-man-one-cupboard
  () => {
    const hero = (x, y, k, o = {}) => man(x, y, k, { c: A, ...o });
    shot(0, 1, () => { indoor(); wardrobe(900, 0, 1.6); hero(600, 0, 2, { arm: 'up' }); [1180, 1320].forEach((x, i) => man(x, 0, 1.8, { c: [W, P][i], dir: -1, arm: i ? 'hold' : 'down' })); num('1', 400, -220, 130, W); });
    shot(1, 2, () => { indoor(); const u = on(1.1, 1.5), bad = on(1.6, 1.62); wardrobe(890, -u * 34 * (1 - bad), 1.6, { turn: -0.12 * u }); at(690, 0, 1, () => hero(0, 0, 2, { arm: 'push' }), bad * 0.5); if (bad) { line([560, -290, 610, -230, 570, -224, 630, -150], C, 15); shine(700, -130, 50, C); } });
    shot(2, 3, () => { box(-100, -400, 1800, 400, P, 0.1, 0); ground(0.36); const x = go(2, 3, 480, 760); sofa(x - 10, -70, 1.7); at(x + 30, -130, 1, () => { box(0, -26, 170, 30, A, 1, 14); dot(-10, -24, 24, P); }); man(x - 90, 10, 1.9, { c: W, arm: 'push', step: 5 }); man(x + 330, 10, 1.9, { c: P, dir: -1, arm: 'push', step: 5 }); at(x + 560, 0, 1, () => { wardrobe(0, -20, 1.2, { turn: 0.1 }); man(-130, 10, 1.8, { c: C, hat: 'cap', arm: 'push', step: 5 }); man(140, 10, 1.8, { c: C, hat: 'cap', dir: -1, arm: 'push', step: 5 }); }); });
    shot(3, 4, () => { indoor(); sofa(460, 0, 1.8); at(510, -66, 1, () => { box(0, -28, 190, 34, A, 1, 14); dot(-10, -28, 26, P); line([120, -20, 170, -100 + bob(10, 5)], A, 13); }); bubble(760, -270, 0.95, () => { at(0, 50, 0.6, () => { wardrobe(-60, 0, 0.9); line([20, -60, 90, -60], C, 14); way('M84 -84L120 -60L84 -36Z', C); }); }); [1030, 1290].forEach((x, i) => man(x, 0, 1.8, { c: [W, P][i], dir: i ? -1 : 1, arm: 'push' })); wardrobe(1160, 0, 1.2); });
    ending(() => { wardrobe(70, 0, 0.9); at(190, 0, 1, () => { line([-20, 0, 24, 0, 46, -150], A, 10); dot(20, -10, 15, N); dot(20, -10, 11, C); carton(-36, -4, 56, 46, W); }); });
  },
  // van-with-eleven-stops
  () => {
    const pins = Array.from({ length: 11 }, (_, i) => [220 + rnd(i, 4) * 1160, -310 + ((i * 5) % 11) * 33]);
    const map = (o = 1) => { box(120, -366, 1360, 420, P, 0.16 * o, 20); };
    shot(0, 1, () => { map(); pins.forEach(([x, y], i) => { const t = on(0.05 + i * 0.06, 0.15 + i * 0.06); if (t) { dot(x, y, 17 * t, C); dot(x, y, 7 * t, W); } }); num(String(Math.round(11 * lin(0.05, 0.75))), 800, 60 + 10, 120, W); });
    shot(1, 2, () => { map(); const q = lin(1, 2) * 10, i = Math.min(9, Math.floor(q)), f = q - i; pins.slice(0, i + 1).forEach(([x, y], j) => { if (j < i) line([x, y, pins[j + 1][0], pins[j + 1][1]], A, 7); }); const [a, b] = pins[i], [c, d] = pins[i + 1]; const x = mix(a, c, f), y = mix(b, d, f); line([a, b, x, y], A, 7); pins.forEach(([u, v]) => dot(u, v, 15, C)); at(x - 90, y + 30, [0.42, 0.42], () => van(0, 0, 1, () => wardrobe(120, 0, 0.9))); look(x); });
    shot(2, 3, () => { hills(0.3, 0, 90); ground(); home(330, 0, 1.3); home(1230, 0, 1.3, { roof: A }); line([450, 20, mix(450, 1120, on(2.1, 2.6)), 20], A, 14); clock(800, -220, 84, mix(1, 2, lin(2.1, 2.9))); });
    shot(3, 4, () => { houses(0, 7, 9, 0.3); home(1240, 0, 1.8); road(0); const x = go(3, 3.5, -500, 300); van(x, 32, 1.1, () => { wardrobe(110, 0, 0.9); [60, 150, 210].forEach((a, i) => box(a, -150 + i * 30, 34, 22, [W, A, C][i], 1, 2)); }); page(900, -200, '9', 1.2); me(1090, 20, 1.8, { dir: -1, arm: 'up' }); });
    ending(() => { at(0, 0, 1, goods); [[190, -130], [222, -110], [206, -150]].forEach(([x, y]) => { dot(x, y, 11, A); }); });
  },
  // plates-at-the-bottom
  () => {
    const bell = (x, y, k = 1) => at(x, y, k, () => { line([-40, 0, 40, 0], W, 11); [-46, 46].forEach((a) => box(a - 12, -28, 24, 56, P, 1, 5)); });
    const two = (x, y, k = 1, see = 0, broken = 0) => at(x, y, k, () => { carton(-70, 0, 140, 96); if (see) { box(-58, -84, 116, 74, N, 1, 2); if (broken) many(9, (i) => at(-44 + (i * 11), -18 - (i % 3) * 16, 1, () => way('M-10 6L0 -10L12 4Z', i % 2 ? P : W), i)); else plates(0, -20, 6, 1.1); } });
    shot(0, 1, () => { indoor(); two(800, 0, 1.9, 1); me(530, 0, 1.9, { arm: 'push' }); star(900, -230, 20, W); });
    shot(1, 2, () => { indoor(); two(800, 0, 1.6, 1); const y = go(1.1, 1.6, -360, -154); at(800, y, 1.6, () => { carton(-70, 0, 140, 84, C); bell(-4, -40, 0.9); }); mover(530, 0, 1.9, { arm: 'up' }); mover(1070, 0, 1.9, { dir: -1, arm: 'up' }); });
    shot(2, 3, () => { hills(0.3, T() * 160, 110); const j = Math.abs(Math.sin(T() * 5)) ** 6 * 26; road(T() * 320); many(4, (i) => oval(((i * 480 - T() * 320) % 1920 + 1920) % 1920 - 100, 46, 50, 12, N)); van(460, 32 - j, 1.45, () => { two(80, 0, 0.8, 1, on(2.5, 2.6)); at(80, -77 - j * 0.3, 0.8, () => { carton(-70, 0, 140, 84, C); bell(-4, -40, 0.9); }); sofa(160, 0, 0.6); }, T() * 320); if (j > 12) [0, 1, 2].forEach((i) => line([1240 + i * 46, -250 - i * 8, 1270 + i * 46, -300 - i * 8], A, 12)); });
    shot(3, 4, () => { indoor(); many(22, (i) => at(520 + (i % 11) * 56, -12 - Math.floor(i / 11) * 40, 2.3, () => way('M-14 8L0 -12L16 6Z', i % 2 ? P : W), i * 1.3)); me(400, 0, 1.9, { arm: 'up' }); man(1260, 0, 1.9, { c: P, dir: -1, arm: 'push' }); num('×2', 800, -190, 150); });
    ending(() => { bell(70, -26, 1); stack(4, -58, 2, 1, 62, () => A); plates(40, -116, 5, 0.9); sofa(150, 0, 0.66); });
  },
  // tree-on-the-tram
  () => {
    const xmas = (x, y, k = 1, lit = 1) => at(x, y, k, () => { fir(0, 0, 1.2, P); many(7, (i) => dot([-20, 16, -32, 4, 30, -44, 42][i], [-130, -116, -84, -72, -66, -34, -30][i], 7, [A, C, W][i % 3], lit ? 0.5 + 0.5 * Math.abs(Math.sin(T() * 2 + i)) : 1)); five(0, -184, 18, A); });
    shot(0, 1, () => { indoor(); pane(300, -300, P); only(240, -300, 120, 130, () => snow(160)); xmas(1220, 0, 1.5); page(800, -90, '31', 1.9); stack(900, 0, 3, 2, 62); me(540, 0, 1.9, { arm: 'push' }); });
    shot(1, 2, () => { indoor(); xmas(1300, 0, 1.3); me(460, 0, 1.9, { arm: 'hold' }); phone(820, -30, 2, true); at(1060, -170, 1, () => { palm(0, 90, 0.9); sun(50, -70, 20); }); });
    shot(2, 3, () => { city(0, 0.9, 0.45); city(760, 1, 0.4); ground(0.5, W); snow(100, 40); line([-100, -330, 1700, -330], P, 6); const x = go(2, 3, 260, 620); at(x, 20, 1.3, () => { box(-60, -210, 620, 180, A, 1, 22); many(4, (i) => box(-34 + i * 150, -184, 126, 90, N, 1, 8)); line([250, -210, 290, -268, 230, -268], P, 8); [30, 120, 400, 490].forEach((w) => { dot(w, -22, 22, N); dot(w, -22, 15, P); }); man(30, -94, 0.78, { c: W, arm: 'up' }); stack(104, -94, 2, 2, 46); only(260, -184, 126, 90, () => xmas(326, -60, 0.6)); man(470, -94, 0.78, { c: P, arm: 'up' }); }); box(-100, 16, 1800, 8, N); look(x + 300); });
    shot(3, 4, () => { indoor(); pane(420, -310, N); only(350, -320, 150, 150, () => party(420, -260)); pane(1180, -310, N); only(1110, -320, 150, 150, () => party(1180, -260, W)); carton(690, 0, 220, 90); [[750, 1, W], [860, -1, P]].forEach(([x, d, c]) => man(x, -62, 1.5, { c, dir: d, arm: 'up' })); xmas(1010, 0, 1.3); clock(800, -310 + 10, 48, 0); });
    ending(() => { xmas(54, 0, 0.86); sofa(104, 0, 0.84); });
  },
  // move-that-went-well
  () => {
    const marked = (x, y, c, r, s = 66) => many(c * r, (i) => { const a = x + (i % c) * (s + 4), b = y - Math.floor(i / c) * (s * 0.8 + 4); carton(a, b, s, s * 0.8, A); box(a, b - s * 0.46, s, 11, C, 1, 0); });
    shot(0, 1, () => { indoor(); pane(300); marked(880, 0, 5, 3); paper(700, 0, 1.9, 6); [0, 1, 2, 3].forEach((i) => { if (on(0.2 + i * 0.15, 0.28 + i * 0.15)) tick(770, -226 + i * 46, 0.34, C); }); me(460, 0, 1.9, { arm: 'push' }); });
    shot(1, 2, () => { indoor(); [0, 1, 2].forEach((i) => { const t = on(1.05 + i * 0.2, 1.3 + i * 0.2); if (t) at(mix(1700, 700 + i * 230, t), -30, 1.5, () => { paper(0, 0, 1, 3); coins(0, -24, [4, 2, 3][i], 17); }); }); me(430, 0, 1.9, { arm: 'up' }); if (on(1.7, 1.8)) tick(930, -300, 0.9); });
    shot(2, 3, () => { houses(0, 8, 9, 0.3); facade(1040, 340, 4); road(0); const x = go(2, 2.35, -500, 120); van(x, 32, 1.05, () => marked(0, 0, 4, 2, 60)); clock(860, -260, 76, 8); const s = go(2.4, 2.95, 640, 1080); if (on(2.4, 2.45)) { at(s, 20, 1, () => { mover(0, 0, 1.6, { arm: 'push', step: 7 }); sofa(40, -50, 0.9); mover(230, 0, 1.6, { dir: -1, arm: 'push', step: 7 }); }); } me(960, 20, 1.6, { dir: -1, arm: 'up' }); });
    shot(3, 4, () => { indoor(); pane(300, -290, N); sofa(980, 0, 1.6); carton(640, 0, 220, 80); at(750, -84, 1, () => { oval(0, 0, 90, 22, A); oval(0, -4, 76, 16, C); many(5, (i) => dot(-46 + i * 23, -6 + (i % 2) * 6, 7, W)); smoke(0, -16, 0.7, W, 0); }); [[520, 1, W], [610, 1, P], [900, -1, C], [1000, -1, A]].forEach(([x, d, c], i) => man(x, i % 2 ? 0 : 20, 1.8, { c, dir: d, arm: i === 3 ? 'up' : 'push' })); lamp(1330, 0, 1.3, { lit: 1 }); plant(360, 0, 1.3); party(800, -300); });
    ending(() => { marked(0, 0, 2, 2, 56); sofa(122, 0, 0.78); });
  },
];
