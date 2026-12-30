// npm run indexnow -- --yes: tells Bing and the other search engines of indexnow.org which public pages changed.
// Run it after an upload. It sends the addresses from the live sitemap and nothing else. Google does not take part.
import { pathToFileURL } from 'node:url';
import { site } from '../site/config.mjs';
/** Not a secret: the same text is in a public file on the website. */
export const INDEXNOW = '7c1e0b5a94d24f3e8a6db2f0c9e37185';

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const xml = await (await fetch(`${site.url}sitemap.xml`)).text(), urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
  console.log(`${urlList.length} pages in ${site.url}sitemap.xml`);
  if (!process.argv.includes('--yes')) console.log('Nothing sent. Add --yes to send the list.');
  else {
    const r = await fetch('https://api.indexnow.org/indexnow', { method: 'POST', headers: { 'content-type': 'application/json; charset=utf-8' }, body: JSON.stringify({ host: new URL(site.url).host, key: INDEXNOW, keyLocation: `${site.url}${INDEXNOW}.txt`, urlList }) });
    console.log(`Answer: ${r.status} ${r.status === 200 || r.status === 202 ? 'accepted' : await r.text()}`); if (r.status > 202) process.exitCode = 1;
  }
}
