// npm run site:view: builds the website and shows it at http://localhost:5260. Only this computer can open it.
// This computer's own address has no country, so the map follows the time zone. VISITOR_IP=8.8.8.8 plays a visitor.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import { countryOf } from './ip-country.mjs';
process.env.SITE ||= 'http://localhost:5260/';
await import('./build-site.mjs');
const DIR = path.resolve(import.meta.dirname, '../_site');
/** The same forwarding as on the web server, read from its own rules. */
const MOVED = [...fs.readFileSync(path.join(DIR, '.htaccess'), 'utf8').matchAll(/^RewriteRule (\^\S+) https:\/\/[^/]+(\/\S*) \[R=301,L\]$/gm)].filter((m) => m[1] !== '^').map((m) => [new RegExp(m[1]), m[2]]);
const TYPES = { pdf: 'application/pdf', html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', png: 'image/png', woff2: 'font/woff2', txt: 'text/plain; charset=utf-8', xml: 'application/xml' };
http.createServer((req, res) => {
  if (req.url === '/country.php') return res.writeHead(200, { 'content-type': 'application/json' }).end(JSON.stringify({ country: countryOf(process.env.VISITOR_IP || '') }));
  const old = decodeURIComponent(req.url.slice(1).split('?')[0]), rule = MOVED.find(([re]) => re.test(old)); if (rule) return res.writeHead(301, { location: old.replace(...rule) }).end();
  let f = path.join(DIR, decodeURIComponent(new URL(req.url, 'http://x').pathname)), code = 200;
  if (f.endsWith(path.sep)) f = path.join(f, 'index.html');
  if (!f.startsWith(DIR) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) { const l = /^\/(de|ar|es|fr)\//.exec(req.url)?.[1]; f = path.join(DIR, l || '', '404.html'); code = 404; }
  res.writeHead(code, { 'content-type': TYPES[path.extname(f).slice(1)] || 'application/octet-stream', 'cache-control': 'no-store' }).end(fs.readFileSync(f));
}).listen(5260, '127.0.0.1', () => console.log('Website: http://localhost:5260'));
