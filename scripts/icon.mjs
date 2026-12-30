// Draws site/icon.png and site/favicon.ico from web/logo.svg. Run it after a change to the logo; it needs Chrome or Edge.
// Google shows only square icons in formats such as PNG and ICO: https://developers.google.com/search/docs/appearance/favicon-in-search
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { launch } from './chrome.mjs';
const ROOT = path.join(path.dirname(fileURLToPath(import.meta.url)), '..'), logo = fs.readFileSync(path.join(ROOT, 'web/logo.svg')).toString('base64');
const chrome = await launch();
try {
  const page = await chrome.page();
  const draw = async (px) => {
    await page.size(px, px, 1);
    await page.run(`document.documentElement.innerHTML='<body style="margin:0;width:100vw;height:100vh;background:#401966;display:grid;place-items:center"><img style="width:78%" src="data:image/svg+xml;base64,${logo}"></body>';document.images[0].decode()`);
    return page.shot(null, { x: 0, y: 0, width: px, height: px });
  };
  fs.writeFileSync(path.join(ROOT, 'site/icon.png'), await draw(192));
  // An ICO file is a short list of contents followed by the pictures, which may be PNG.
  const sizes = [48, 96], pics = []; for (const n of sizes) pics.push(await draw(n));
  const head = Buffer.alloc(6 + 16 * sizes.length); head.writeUInt16LE(1, 2); head.writeUInt16LE(sizes.length, 4);
  let at = head.length;
  sizes.forEach((n, i) => { const o = 6 + 16 * i; head[o] = n; head[o + 1] = n; head.writeUInt16LE(1, o + 4); head.writeUInt16LE(32, o + 6); head.writeUInt32LE(pics[i].length, o + 8); head.writeUInt32LE(at, o + 12); at += pics[i].length; });
  fs.writeFileSync(path.join(ROOT, 'site/favicon.ico'), Buffer.concat([head, ...pics]));
} finally { await chrome.close(); }
