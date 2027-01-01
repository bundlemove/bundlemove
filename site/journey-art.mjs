// The pictures of the day. Each is a plain drawing, 1600 by 700, on nothing: site/journey.js turns it into dots.
// The colour is the colour of the dots, the opacity their size. What matters stands between x 500 and x 1100, because phones cut off the sides.
const C = '#ff8552', A = '#fbbd23', P = '#cdb4ee', W = '#ffffff';
const box = (x, y, w, h, c = P, o = 0.9, r = 6) => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${c}" opacity="${o}"/>`;
const dot = (x, y, r, c = P, o = 0.9) => `<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" opacity="${o}"/>`;
const way = (d, c = P, o = 0.9) => `<path d="${d}" fill="${c}" opacity="${o}"/>`;
const line = (d, c = P, w = 16, o = 0.9) => `<path d="${d}" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" opacity="${o}"/>`;
const at = (x, y, k, s) => `<g transform="translate(${x} ${y}) scale(${k})">${s}</g>`;
const land = (o = 0.28) => way('M0 612C200 580 380 606 560 600S980 590 1160 604S1480 584 1600 606V700H0Z', P, o);
const road = `${way('M0 622H1600V700H0Z', P, 0.3)}${line('M20 660H1600', A, 9, 0.9).replace('opacity', 'stroke-dasharray="70 60" opacity')}`;
/** Berlin: the TV Tower, 560 high, standing on 0,0. */
const tower = (c = P, o = 0.85) => way('M-20 0L-9 -330H9L20 0Z', c, o) + dot(0, -355, 42, c, 1) + way('M-7 -390L-3 -560H3L7 -390Z', c, o) + box(-46, -362, 92, 12, A, 1, 4);
/** Berlin houses on both sides of the tower. */
const houses = [[-250, 120], [-180, 165], [-110, 100], [50, 130], [115, 180], [190, 110]].map(([x, h]) => box(x, -h, 62, h, P, 0.35, 3)).join('');
/** Cologne: the cathedral, 470 high, standing on 0,0. */
const spire = (x, c, o) => way(`M${x - 46} 0V-230L${x - 34} -270L${x} -470L${x + 34} -270L${x + 46} -230V0Z`, c, o);
const dom = (c = P, o = 0.85) => spire(-56, c, o) + spire(56, c, o) + way('M-20 0V-250L0 -300L20 -250V0Z', c, o) + way('M104 0V-190L150 -230H330V0Z', c, o * 0.75) + way('M200 -230L216 -330L232 -230Z', c, o) + dot(0, -190, 17, A, 1);
const bridge = [0, 1, 2].map((i) => line(`M${i * 260} 0A130 104 0 0 1 ${i * 260 + 260} 0`, P, 15, 0.7)).join('') + box(-10, 0, 800, 14, P, 0.7);
const sofa = (c = C) => box(0, -150, 340, 110, c, 1, 28) + box(-34, -106, 66, 92, c, 1, 22) + box(308, -106, 66, 92, c, 1, 22) + box(30, -72, 280, 52, W, 0.75, 12) + box(-6, -14, 22, 20, P) + box(326, -14, 22, 20, P);
const carton = (w, h, c = A) => box(0, -h, w, h, c, 0.95, 6) + box(w / 2 - 9, -h, 18, h * 0.42, W, 0.9, 0);
/** A van with an open side, 470 long; what is in it stands on 0,0. */
const van = (load) => box(0, -250, 330, 236, C, 1, 18) + box(20, -230, 290, 190, '#24103c', 1, 8) + at(34, -44, 1, load) + way('M342 -14V-196H420Q440 -196 450 -178L486 -104Q490 -96 490 -86V-14Z', C, 1) + way('M364 -174H412Q420 -174 424 -166L450 -110H364Z', '#24103c', 1) + [90, 410].map((x) => dot(x, -6, 38, '#24103c', 1) + dot(x, -6, 28, A, 1)).join('');
const load = at(0, 0, 0.5, sofa(W)) + at(200, 0, 1, carton(62, 56)) + at(206, -58, 1, carton(48, 42, P)) + at(40, -78, 1, carton(66, 44, P));
const man = (c, turn = 1) => at(0, 0, 1, `<g transform="scale(${turn} 1)">${dot(0, -268, 34, c, 1)}${line('M0 -210V-110', c, 52, 1)}${line('M0 -96L-26 0M0 -96L34 -46L30 0', c, 26, 1)}${line('M6 -200L70 -150L112 -160', c, 20, 1)}</g>`);
const stars = (o = 0.5) => [[90, 90], [240, 190], [370, 70], [520, 150], [1130, 90], [1250, 210], [1390, 110], [1510, 230]].map(([x, y]) => dot(x, y, 9, W, o)).join('');

/** In the order of LINES in site/posts.mjs. */
export const SCENES = [
  at(430, 612, 1, houses + tower()) + at(1130, 612, 1, dom()) + land() + road + at(545, 640, 1, van(load)),
  land() + road + box(-60, 330, 640, 250, P, 0.55, 40) + [0, 1, 2, 3].map((i) => box(30 + i * 130, 380, 92, 80, A, 0.85, 12)).join('') + line('M-20 610H1600', P, 10, 0.5) + at(700, 612, 1.15, sofa()),
  land() + at(560, 620, 1, carton(190, 150)) + at(765, 620, 1, carton(170, 130, C)) + at(950, 620, 1, carton(140, 160, P)) + at(600, 466, 1, carton(160, 130, C)) + at(775, 486, 1, carton(190, 120)) + at(650, 332, 1, carton(130, 110, P)) + at(790, 362, 1, carton(150, 120, C)) + at(730, 218, 1, carton(120, 100)) + at(300, 620, 1, carton(120, 90, P)) + at(1240, 620, 1, carton(130, 100, P)),
  stars(0.35) + land() + road + at(440, 640, 1.5, van(at(0, 0, 1, carton(54, 48)) + at(60, 0, 1, carton(46, 36, P)))),
  land() + way('M0 700L760 380H840L1600 700Z', P, 0.25) + dot(1130, 190, 74, A, 0.9) + at(800, 610, 1.25, line('M-150 -70L-60 -200H80L10 -70ZM-60 -200L10 -70M80 -200L150 -70M-76 -232H-36M80 -200L68 -250H112', C, 16, 1) + `<circle cx="-150" cy="-70" r="72" fill="none" stroke="${W}" stroke-width="14" opacity=".9"/><circle cx="150" cy="-70" r="72" fill="none" stroke="${W}" stroke-width="14" opacity=".9"/>`),
  land() + road + at(640, 590, 1, `<g transform="rotate(9)">${box(0, -330, 260, 320, W, 0.9, 20)}${dot(130, -150, 88, C, 1)}${dot(130, -150, 58, '#24103c', 1)}${box(24, -306, 90, 26, P, 1, 6)}${dot(214, -292, 14, A, 1)}</g>`) + line('M560 622H870M905 622L990 250L1030 236', A, 20, 1) + dot(900, 628, 32, C, 1),
  stars(0.8) + dot(1120, 150, 66, A, 1) + at(800, 626, 1.02, houses + tower(C, 1)) + at(400, 626, 0.9, houses) + at(1210, 626, 0.9, houses) + land(0.35),
  land(0.2) + at(-90, 560, 1, bridge) + at(770, 560, 1.1, dom(C, 1)) + [0, 1, 2, 3].map((i) => line(`M${40 + i * 60} ${600 + i * 26}q90 -18 180 0t180 0t180 0t180 0t180 0t180 0t180 0t180 0`, P, 9, 0.6)).join(''),
  box(580, 120, 440, 470, P, 0.35, 30) + box(580, 120, 440, 96, C, 1, 30) + [690, 910].map((x) => box(x - 9, 84, 18, 74, W, 1, 9)).join('') + [0, 1, 2, 3].flatMap((r) => [0, 1, 2, 3, 4].map((c) => (r === 2 && c === 3 ? dot(636 + c * 82, 270 + r * 84, 42, A, 1) : box(616 + c * 82, 250 + r * 84, 42, 42, W, 0.55, 8)))).join('') + land(0.2),
  land() + road + at(600, 628, 1.15, man(C)) + at(1000, 628, 1.15, man(A, -1)) + at(690, 520, 1, carton(220, 150, W)),
  land() + line('M640 610V250', W, 16, 1) + way('M560 260L600 130H680L720 260Z', A, 1) + box(580, 600, 120, 18, W, 1, 9) + way('M500 610L590 262H690L780 610Z', A, 0.18) + way('M890 610L906 480H1034L1050 610Z', C, 1) + line('M970 480V250M970 420H890V330M970 380H1046V300', P, 52, 0.95) + line('M970 470V256', W, 7, 0.9) + dot(970, 214, 20, C, 1),
  `<circle cx="800" cy="350" r="210" fill="none" stroke="${C}" stroke-width="44"/>` + line('M596 320H740M860 320H1004M800 420V552', P, 40, 0.95) + dot(800, 350, 76, W, 0.9) + dot(800, 350, 34, A, 1) + land(0.15),
  at(776, 325, 1, way('M0 -230A230 230 0 0 0 0 230Z', A, 1) + line('M-4 -112A112 112 0 0 0 -4 112M-168 -36H-4M-168 36H-4', '#24103c', 36, 1)) + at(828, 375, 1, way('M0 -230A230 230 0 0 1 0 230Z', C, 1) + line('M4 -112Q56 -108 88 -70M4 112Q56 108 88 70M4 -36H50M4 36H50', '#24103c', 36, 1)) + land(0.15),
  stars(0.9) + way('M1190 70A110 110 0 1 0 1290 230A90 90 0 0 1 1190 70Z', A, 1) + land() + at(480, 606, 1, box(0, -260, 40, 260, W, 0.9, 12) + box(600, -170, 40, 170, W, 0.9, 12) + box(30, -110, 580, 66, C, 1, 10) + box(30, -160, 580, 60, W, 0.55, 24) + box(56, -206, 150, 62, P, 1, 26) + box(220, -176, 390, 86, C, 1, 26)),
];
export const svg = (i) => `<svg xmlns="http://www.w3.org/2000/svg" width="1600" height="700" viewBox="0 0 1600 700">${SCENES[i]}</svg>`;
