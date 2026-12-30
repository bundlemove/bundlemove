// npm run site:view: builds the website and shows it at http://localhost:5260. Only this computer can open it.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
process.env.SITE ||= 'http://localhost:5260/';
await import('./build-site.mjs');
const DIR = path.resolve(import.meta.dirname, '../_site');
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8', xml: 'application/xml' };
http.createServer((req, res) => {
  let f = path.join(DIR, decodeURIComponent(new URL(req.url, 'http://x').pathname)), code = 200;
  if (f.endsWith(path.sep)) f = path.join(f, 'index.html');
  if (!f.startsWith(DIR) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { f = path.join(DIR, '404.html'); code = 404; }
  res.writeHead(code, { 'content-type': TYPES[path.extname(f).slice(1)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(fs.readFileSync(f));
}).listen(5260, '127.0.0.1', () => console.log('Website: http://localhost:5260'));
