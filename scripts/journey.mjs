// npm run journey: draws the pictures of the 52 stories (docs/images/story-*.webp) and the pictures of the blog posts for previews (docs/images/post-*.png, stories.png).
// It uses the same code as the page, site/film.js, in an installed Chrome.
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { launch } from './chrome.mjs';
import { stories } from '../site/stories.mjs';
import { posts } from '../site/posts.mjs';
const root = path.resolve(import.meta.dirname, '..'), at = (id) => stories.findIndex((s) => s.id === id);
const jobs = [...stories.map((s, n) => [`story-${s.id}.webp`, n, s.rest, 1200, 344, 0.72]), ...posts.map((p) => [`post-${p.id}.png`, at(p.cover[0]), p.cover[1], 1200, 630]), ['stories.png', at('and-then-the-cellar'), 5.65, 1200, 630]];
const page = `<!doctype html><script type="module">import { frame } from '/film.js'; window.make = (n, beat, w, h, type, q) => { const c = Object.assign(document.createElement('canvas'), { width: w, height: h }), g = c.getContext('2d'); frame(g, n, beat, { w, h, day: n, month: 0, still: true, zoom: h > 400 ? 1060 : 0 }); g.globalCompositeOperation = 'destination-over'; g.fillStyle = '#24103c'; g.fillRect(0, 0, w, h); return c.toDataURL(type, q).split(',')[1]; }</script>`;
const server = http.createServer((req, res) => { const f = /^\/(film[\w-]*\.js)/.exec(req.url)?.[1]; if (f) return res.writeHead(200, { 'content-type': 'text/javascript' }).end(fs.readFileSync(path.join(root, 'site', f))); res.writeHead(req.url === '/' ? 200 : 404, { 'content-type': 'text/html' }).end(req.url === '/' ? page : ''); });
await new Promise((r) => server.listen(0, '127.0.0.1', r)); const browser = await launch();
try { const p = await browser.page(); await p.goto(`http://127.0.0.1:${server.address().port}/`); await p.until('window.make'); for (const [file, n, beat, w, h, q] of jobs) fs.writeFileSync(path.join(root, 'docs/images', file), Buffer.from(await p.run(`window.make(${n},${beat},${w},${h},'image/${file.split('.')[1]}',${q})`), 'base64')); console.log(`${jobs.length} pictures in docs/images`); } finally { await browser.close(); server.close(); }
