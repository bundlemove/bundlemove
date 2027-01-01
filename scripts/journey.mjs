// npm run journey: draws the 14 pictures of the blog (site/journey-art.mjs) as dots, 1200 by 630, into docs/images/journey-*.png.
// It uses the same code as the page, site/journey.js, in an installed Chrome.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { launch } from './chrome.mjs';
import { SCENES, svg } from '../site/journey-art.mjs';
const root = path.resolve(import.meta.dirname, '..');
const page = `<!doctype html><html data-base="/"><body style="margin:0"><canvas width="1200" height="630"></canvas><script type="module">import { picture } from '/journey.js'; window.make = async (i) => { const g = document.querySelector('canvas').getContext('2d'); g.fillStyle = '#24103c'; g.fillRect(0, 0, 1200, 630); await picture(g, i); return true; }</script></body></html>`;
const server = http.createServer((req, res) => { const m = /^\/journey\/(\d+)\.svg$/.exec(req.url); if (m) return res.writeHead(200, { 'content-type': 'image/svg+xml' }).end(svg(m[1] - 1)); if (req.url === '/journey.js') return res.writeHead(200, { 'content-type': 'text/javascript' }).end(fs.readFileSync(path.join(root, 'site/journey.js'))); res.writeHead(req.url === '/' ? 200 : 404, { 'content-type': 'text/html' }).end(req.url === '/' ? page : ''); });
await new Promise((r) => server.listen(0, '127.0.0.1', r)); const browser = await launch();
try { const p = await browser.page(); await p.size(1200, 630, 1); await p.goto(`http://127.0.0.1:${server.address().port}/`); await p.until('window.make'); for (let i = 0; i < SCENES.length; i++) { await p.run(`window.make(${i})`); await p.shot(path.join(root, `docs/images/journey-${i + 1}.png`)); } console.log(`${SCENES.length} pictures in docs/images`); } finally { await browser.close(); server.close(); }
