// npm run pictures: draws one picture for every guide into docs/images/guide-<id>.png. No words in them, so all languages share them.
import path from 'node:path';
import { launch } from './chrome.mjs';
const C = { deep: '#401966', land: '#5b2f88', soft: '#8b5cbc', coral: '#ff8552', amber: '#fbbd23', white: '#fff', ink: '#24103c', pale: '#e7dcf4', blue: '#1f5fbf', red: '#d8262c' };
const at = (x, y, s, body) => `<g transform="translate(${x} ${y}) scale(${s})">${body}</g>`;
const box = (x, y, w, h, fill, r = 6, more = '') => `<rect x="${x}" y="${y}" width="${w}" height="${h}" rx="${r}" fill="${fill}" ${more}/>`;
const line = (d, stroke, w = 6, more = '') => `<path d="${d}" fill="none" stroke="${stroke}" stroke-width="${w}" stroke-linecap="round" stroke-linejoin="round" ${more}/>`;
const wheel = (x, y) => `<circle cx="${x}" cy="${y}" r="27" fill="${C.amber}" stroke="${C.ink}" stroke-width="12"/>`;
/** All things stand on y = 0. The van is 330 wide; load is drawn into its open side. */
const van = (load = '') => `${box(0, -190, 220, 160, C.coral, 14)}${load ? box(14, -176, 192, 132, C.ink, 8) : ''}${load}<path d="M228 -152h56q12 0 19 10l30 48v50q0 14-14 14h-91z" fill="${C.coral}"/><path d="M246 -134h34l24 40h-58z" fill="${C.deep}"/>${wheel(68, -28)}${wheel(270, -28)}`;
/** An upright piano, 200 wide. */
const piano = (c = C.coral) => `${box(0, -170, 200, 160, c, 8)}${box(-8, -178, 216, 16, C.amber, 5)}${box(-14, -92, 228, 22, C.ink, 4)}${box(-10, -88, 220, 14, C.white, 2)}${Array.from({ length: 13 }, (_, i) => box(4 + i * 16, -88, 7, 8, C.ink, 0)).join('')}${box(-6, -72, 16, 62, C.ink, 3)}${box(190, -72, 16, 62, C.ink, 3)}${box(56, -152, 88, 40, C.pale, 4)}`;
const carton = (w = 70, h = 56, c = C.amber) => `${box(0, -h, w, h, c, 4)}${box(w / 2 - 6, -h, 12, h * 0.45, C.white, 1, 'opacity=".75"')}`;
const sofa = (c = C.pale) => `${box(12, -92, 196, 60, c, 16)}${box(0, -66, 34, 58, c, 12)}${box(186, -66, 34, 58, c, 12)}${box(30, -48, 160, 36, C.white, 8)}${line('M110 -46v32', c, 4)}${box(20, -10, 12, 10, C.ink, 2)}${box(188, -10, 12, 10, C.ink, 2)}`;
const washer = () => `${box(0, -150, 130, 150, C.white, 10)}${box(0, -150, 130, 30, C.pale, 10)}<circle cx="108" cy="-135" r="7" fill="${C.coral}"/><circle cx="65" cy="-62" r="42" fill="${C.pale}"/><circle cx="65" cy="-62" r="30" fill="${C.land}"/>${line('M42 -58q12 -12 23 0t23 0', C.pale, 6)}`;
const fridge = () => `${box(0, -230, 120, 230, C.white, 12)}${line('M0 -150h120', C.pale, 6)}${line('M98 -212v36M98 -130v56', C.soft, 8)}`;
const lamp = () => `${line('M30 0v-130', C.amber, 7)}<path d="M0 -130l14-46h32l14 46z" fill="${C.amber}"/>${line('M10 0h40', C.amber, 8)}`;
const house = (c = C.land, w = 170, h = 230) => `<path d="M-14 ${-h}L${w / 2} ${-h - 80}L${w + 14} ${-h}z" fill="${C.soft}"/>${box(0, -h, w, h, c, 0)}${[0, 1].flatMap((i) => [0, 1].map((k) => box(24 + k * (w - 90), -h + 26 + i * 74, 42, 48, (i + k) % 2 ? C.amber : C.pale, 4))).join('')}${box(w / 2 - 20, -62, 40, 62, C.coral, 4)}`;
const pin = (c = C.coral) => `<path d="M0 0C-40 -52-46 -74-46 -94a46 46 0 0 1 92 0C46 -74 40 -52 0 0z" fill="${c}"/><circle cy="-94" r="18" fill="${C.deep}"/>`;
/** German sign 283, no stopping. */
const sign = () => `${box(-7, -330, 14, 330, C.pale, 3)}<circle cy="-300" r="82" fill="${C.white}"/><circle cy="-300" r="68" fill="${C.blue}" stroke="${C.red}" stroke-width="16"/>${line('M-43 -343L43 -257M43 -343L-43 -257', C.red, 15, 'stroke-linecap="butt"')}`;
const coin = (r = 34) => `<circle r="${r}" fill="${C.amber}" stroke="${C.white}" stroke-width="5"/><text y="${r * 0.38}" text-anchor="middle" font-family="Arial" font-weight="700" font-size="${r * 1.1}" fill="${C.deep}">€</text>`;
const paper = (w, h, body) => `${box(0, 0, w, h, C.white, 14)}${body}`;
const tick = (x, y, on = true) => `${box(x, y, 40, 40, on ? C.coral : C.pale, 8)}${on ? line(`M${x + 10} ${y + 21}l8 9 13-18`, C.white, 6) : ''}`;
const ground = `${box(0, 540, 1200, 90, C.ink, 0)}<path d="M40 586h1120" stroke="${C.soft}" stroke-width="6" stroke-dasharray="46 34"/>`;
const hills = `<circle cx="1010" cy="140" r="58" fill="${C.amber}" opacity=".9"/><path d="M0 540V400q190-120 420-20t430-40 350 10v190z" fill="${C.land}" opacity=".6"/>`;
const inside = `${at(24, -46, 0.62, sofa())}${at(160, -46, 0.62, carton(66, 60))}${at(160, -86, 0.62, carton(52, 46, C.coral))}${at(30, -104, 0.62, carton(60, 50, C.white))}`;

export const PICTURES = {
  teilen: `${hills}${at(70, 540, 1, house())}${at(960, 540, 1, house(C.soft))}${ground}${at(400, 552, 1.3, van(inside))}${at(300, 540, 0.9, carton())}${at(262, 130, 0.75, pin(C.amber))}${at(610, 100, 0.75, pin())}${at(880, 170, 0.75, pin(C.white))}${line('M262 138Q440 60 610 108T880 178', C.white, 6, 'stroke-dasharray="4 18"')}`,
  guenstig: `${hills}${ground}${at(120, 540, 1.5, sofa(C.coral))}${at(480, 540, 1.1, lamp())}${at(620, 552, 1.2, van(inside))}${at(180, 230, 1, coin(46))}${at(300, 180, 1, coin(38))}${at(400, 250, 1, coin(30))}`,
  zoll: `${hills}${ground}${at(110, 552, 1.25, van(inside))}${box(640, 330, 150, 210, C.pale, 8)}${box(664, 360, 102, 70, C.land, 6)}${box(620, 306, 190, 32, C.coral, 6)}${box(820, 420, 28, 120, C.white, 4)}${at(834, 440, 1, `<g transform="rotate(-24)">${[0, 1, 2, 3, 4].map((i) => box(i * 60, -12, 60, 24, i % 2 ? C.white : C.red, 0)).join('')}</g>`)}${at(900, 70, 1, paper(190, 230, `${[0, 1, 2, 3].map((i) => line(`M28 ${40 + i * 34}h${i % 2 ? 90 : 134}`, C.pale, 10)).join('')}<circle cx="136" cy="180" r="30" fill="none" stroke="${C.coral}" stroke-width="9"/>`))}`,
  beiladung: `${hills}${ground}${at(330, 552, 1.75, van(inside))}${at(110, 540, 1, washer())}${at(960, 540, 1, carton(90, 74))}${at(985, 466, 0.8, carton(76, 60, C.coral))}`,
  moebeltransport: `${hills}${ground}${[[150, 150, C.amber], [470, 250, C.coral], [790, 350, C.white]].map(([x, h, c]) => box(x, 480 - h, 200, h, c, 10)).join('')}${at(160, 326, 0.55, van(inside))}${at(490, 226, 0.75, sofa())}${at(825, 126, 0.8, `${carton(80, 66)}${at(86, 0, 1, carton(80, 80, C.coral))}`)}${box(120, 480, 900, 12, C.pale, 4)}`,
  umzugskosten: `${hills}${ground}${at(110, 540, 1.25, house())}${at(400, 552, 1.15, van(inside))}${at(850, 120, 1, paper(230, 330, `${box(26, 26, 178, 60, C.land, 8)}${[0, 1, 2].flatMap((r) => [0, 1, 2].map((c) => box(26 + c * 64, 112 + r * 66, 50, 50, r === 2 && c === 2 ? C.coral : C.pale, 8))).join('')}`))}${at(560, 190, 1, coin(48))}${at(690, 250, 1, coin(34))}`,
  checkliste: `${hills}${ground}${at(370, 60, 1, paper(330, 440, `${box(110, -22, 110, 44, C.amber, 10)}${[0, 1, 2, 3, 4].map((i) => `${tick(34, 56 + i * 74, i < 3)}${line(`M100 ${76 + i * 74}h${[180, 140, 190, 120, 160][i]}`, C.pale, 14)}`).join('')}`))}${at(800, 540, 1.4, carton(120, 96))}${at(820, 406, 1.2, carton(110, 80, C.coral))}${at(130, 540, 1.1, lamp())}`,
  halteverbot: `${hills}${at(60, 540, 1, house())}${ground}${at(330, 540, 1.1, sign())}${at(1010, 540, 1.1, sign())}${at(450, 552, 1.35, van(inside))}${line('M330 596H1010', C.white, 8, 'stroke-dasharray="22 22"')}`,
  waschmaschine: `${hills}${ground}${at(420, 520, 1.7, washer())}${line('M390 540h300M660 540L760 250', C.coral, 18)}<circle cx="440" cy="552" r="24" fill="${C.amber}" stroke="${C.ink}" stroke-width="10"/><circle cx="640" cy="552" r="24" fill="${C.amber}" stroke="${C.ink}" stroke-width="10"/>${at(840, 540, 1, carton(110, 90))}${at(150, 540, 1, house(C.land, 170, 200))}`,
  kuehlschrank: `${hills}${ground}${at(500, 540, 1.6, fridge())}${line('M440 540V230M418 262l22-34 22 34', C.amber, 14)}${at(800, 552, 1.05, van())}${line('M180 300v120M128 330l104 60M232 330l-104 60', C.pale, 14)}`,
  ummelden: `${hills}${ground}${at(130, 540, 1.35, house())}${at(620, 110, 1, paper(260, 340, `<circle cx="70" cy="82" r="34" fill="${C.land}"/>${box(28, 124, 84, 40, C.land, 18)}${line('M136 66h90M136 100h64M34 206h190M34 244h150', C.pale, 13)}${line('M150 300q20 -34 34 -6t44 -10', C.coral, 8)}`))}${at(480, 260, 1, pin())}${at(960, 540, 1.2, carton(110, 90))}`,
  pauschale: `${hills}${ground}${at(90, 540, 1.15, house())}${at(330, 552, 0.95, van(inside))}${at(760, 90, 1, paper(330, 430, `${box(30, 32, 150, 26, C.land, 8)}${[0, 1, 2, 3].map((i) => `${line(`M36 ${108 + i * 56}h${[130, 100, 140, 90][i]}`, C.pale, 14)}${box(222, 90 + i * 56, 76, 34, i === 3 ? C.coral : C.pale, 6)}`).join('')}${line('M30 326h270', C.land, 5)}${box(186, 348, 112, 48, C.amber, 8)}`))}${at(700, 190, 1, coin(54))}${at(1120, 470, 1, coin(40))}`,
  klavier: `${hills}${[0, 1, 2, 3, 4].map((i) => box(760 + i * 88, 540 - (i + 1) * 58, 440, (i + 1) * 58, i % 2 ? C.land : C.soft, 0)).join('')}${ground}${at(420, 526, 1.45, piano())}${box(380, 512, 370, 14, C.amber, 5)}<circle cx="440" cy="540" r="17" fill="${C.ink}"/><circle cx="690" cy="540" r="17" fill="${C.ink}"/>${line('M470 512V252M650 512V252', C.white, 9)}${at(60, 552, 0.9, van())}`,
  vergleich: `${hills}${ground}${[[130, C.coral, 3], [460, C.amber, 2], [790, C.pale, 4]].map(([x, c, n]) => at(x, 120, 1, paper(270, 340, `${box(0, 0, 270, 96, c, 14)}${at(74, 88, 0.38, van(inside))}${[0, 1, 2, 3].map((i) => `${at(28, 122 + i * 52, 0.75, tick(0, 0, i < n))}${line(`M80 ${137 + i * 52}h${[150, 110, 140, 90][i]}`, C.pale, 12)}`).join('')}`))).join('')}`,
};
const svg = (body) => `<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="630" viewBox="0 0 1200 630">${box(0, 0, 1200, 630, C.deep, 0)}${body}</svg>`;
if (process.argv[1]?.endsWith('pictures.mjs')) {
  const out = path.resolve(import.meta.dirname, '../docs/images'), browser = await launch();
  try { const p = await browser.page(); await p.size(1200, 630, 1); for (const [id, body] of Object.entries(PICTURES)) { await p.goto(`data:text/html;charset=utf-8,${encodeURIComponent(`<body style="margin:0">${svg(body)}`)}`); await p.shot(path.join(out, `guide-${id}.png`)); } } finally { await browser.close(); }
  console.log(`${Object.keys(PICTURES).length} pictures in docs/images`);
}
