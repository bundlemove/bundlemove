// The start page as visitors in different places see it, in a real Chrome. Skipped where no Chrome is installed.
import { ROOT, tmp } from './setup.mjs';
import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import http from 'node:http';
import { spawnSync } from 'node:child_process';
import { launch } from '../scripts/chrome.mjs';

const chrome = await launch().catch(() => null), OUT = path.join(tmp(), 'city');
const TYPES = { html: 'text/html; charset=utf-8', css: 'text/css', js: 'text/javascript', json: 'application/json', svg: 'image/svg+xml', woff2: 'font/woff2' };
const COLOGNE = [50.933, 6.95], BERLIN = [52.524, 13.411], TUNIS = [36.819, 10.166];
test('the start page opens with the visitor\'s own town', { skip: !chrome && 'no Chrome', timeout: 180_000 }, async () => {
  assert.equal(spawnSync(process.execPath, [path.join(ROOT, 'scripts/build-site.mjs')], { env: { ...process.env, OUT, SITE: '', REPO: '', NO_CITY: '1' } }).status, 0);
  let answer = {}, late = 0; const asked = [];
  const server = http.createServer((q, r) => {
    asked.push(q.url);
    if (q.url === '/country.php') return answer ? r.end(JSON.stringify(answer)) : r.writeHead(403).end();
    let f = path.join(OUT, q.url.split('?')[0]); if (f.endsWith(path.sep)) f += 'index.html'; if (!fs.existsSync(f)) return r.writeHead(404).end();
    setTimeout(() => r.writeHead(200, { 'content-type': TYPES[path.extname(f).slice(1)] || 'application/octet-stream' }).end(fs.readFileSync(f)), f.endsWith('.woff2') ? late : /places.it\.json$/.test(f) ? 900 : 0);
  }); await new Promise((r) => server.listen(0, '127.0.0.1', r)); const base = `http://127.0.0.1:${server.address().port}`;
  const visit = async (url, zone, says, size = [1300, 900]) => { answer = says; const p = await chrome.page(); await p.size(...size, 1); await p.cdp('Emulation.setTimezoneOverride', { timezoneId: zone }); await p.goto(base + url); await p.until("document.documentElement.dataset.town!==undefined"); return p; };
  const text = (p, s) => p.run(`document.querySelector(${JSON.stringify(s)}).innerText`), town = (p, n) => p.until(`document.documentElement.dataset.town===${JSON.stringify(n)}&&document.querySelector('#city-in').children.length`);
  const names = (p) => p.run("[...document.querySelectorAll('#board tr')].map((r)=>r.querySelector('th').innerText.replaceAll('\\n',' '))");
  try {
    // The invitation to share the van: people in Berlin see it, people elsewhere don't. Every day has its own picture, by the clock in Berlin.
    let p = await visit('/de/', 'Europe/Berlin', { country: 'DE', at: BERLIN }); await town(p, 'Berlin'); await p.until("!document.querySelector('.journey').hidden&&document.querySelector('.journey').dataset.ready"); assert.match(await text(p, '.journey .btn'), /Kommen Sie mit/); assert.deepEqual(p.errors, []);
    assert.deepEqual(await p.run("import('/journey.js').then((m)=>['2027-01-01T12:00:00Z','2027-01-01T23:30:00Z','2027-01-15T12:00:00Z','2027-04-01T22:30:00Z'].map((d)=>m.dayOf(new Date(d))))"), [0, 1, 14, 91]);
    // Cologne, on the German page: headline, map, list, prices, the city's own fee and the calculator.
    p = await visit('/de/', 'Europe/Berlin', { country: 'DE', at: COLOGNE }); await town(p, 'Cologne'); assert.equal(await p.run("document.querySelector('.journey').hidden"), true);
    assert.match(await text(p, 'h1'), /in Köln\?/); assert.equal(await text(p, '#near h2'), 'Umzugsunternehmen in Köln finden'); assert.equal(await p.run("document.querySelector('#land').value"), 'DE');
    await p.until("document.querySelector('#c-from').value==='Köln'"); await p.until("document.querySelector('.place.home text')?.textContent==='Köln'");
    const list = await names(p); assert.equal(list.length, 7); assert.ok(list.filter((x) => x.includes('Köln')).length > 3, list.join('; ')); // the others share a van that passes through
    const part = await text(p, '#city'); assert.match(part, /Umzug in Köln/); assert.match(part, /Köln nach Berlin/); assert.match(part, /36\s€ für den ersten Tag/); assert.equal(await p.run("document.querySelector('#city .btn').getAttribute('href')"), '/de/umzug/koeln/');
    assert.match(await text(p, '#board-note'), /simuliert/); assert.equal(await p.run("document.querySelectorAll('#town,#play,.status').length"), 0, 'no line about the town, no notice and no pause button'); assert.equal(await p.run('document.documentElement.scrollWidth<=innerWidth'), true);
    // A country chosen below the map brings the general page of that country back.
    await p.run("(()=>{const s=document.querySelector('#land');s.value='FR';s.dispatchEvent(new Event('change'))})()"); await p.until("!document.documentElement.dataset.town"); assert.match(await text(p, 'h1'), /Kleiner Umzug\?/); assert.equal(await text(p, '#near h2'), 'Umzugsunternehmen in der Nähe finden'); assert.equal(await p.run("document.querySelector('#city').hidden"), true); assert.deepEqual(p.errors, []);

    p = await visit('/', 'Europe/Berlin', { country: 'DE', at: BERLIN }); await town(p, 'Berlin'); assert.match(await text(p, 'h1'), /Small move in Berlin\?/); assert.match(await text(p, '#city'), /from €21/);
    // The address says Berlin, the person is in Cologne. After a no the guess stays, after a yes the device decides, without a click.
    const allow = (setting) => p.cdp('Browser.setPermission', { permission: { name: 'geolocation' }, setting, origin: base });
    await allow('denied'); p = await visit('/de/', 'Europe/Berlin', { country: 'DE', at: BERLIN }); await town(p, 'Berlin'); await new Promise((r) => setTimeout(r, 400)); assert.equal(await p.run('document.documentElement.dataset.town'), 'Berlin'); assert.equal(await p.run("document.querySelectorAll('.ticker button').length"), 0, 'no button');
    await allow('granted'); await p.cdp('Emulation.setGeolocationOverride', { latitude: COLOGNE[0], longitude: COLOGNE[1], accuracy: 50 });
    await p.run("document.querySelector('[data-ck=yes]').click()"); await p.goto(base + '/de/'); await town(p, 'Cologne'); assert.match(await text(p, 'h1'), /in Köln\?/); await p.until("document.querySelector('#c-from').value==='Köln'");
    assert.doesNotMatch(await p.run('JSON.stringify(localStorage)'), /50\.9|6\.95|Cologne/, 'the place is not kept');
    // An exact spot gets its district, a rough one only the town, a remote one only the country. The spot itself is sent nowhere.
    const at = async (latitude, longitude, accuracy, url = '/de/') => { await p.cdp('Emulation.setGeolocationOverride', { latitude, longitude, accuracy }); await p.goto('about:blank'); await p.goto(base + url); }, quarter = (n) => p.until(`document.querySelector('#city').dataset.part===${JSON.stringify(n)}`);
    await at(52.499, 13.403, 30); await quarter('Kreuzberg'); assert.match(await text(p, 'h1'), /in Berlin-Kreuzberg\?/); assert.match(await text(p, '#city h2'), /Berlin-Kreuzberg/); assert.equal(await p.run('document.documentElement.scrollWidth<=innerWidth'), true);
    await at(52.499, 13.403, 30, '/'); await quarter('Kreuzberg'); assert.match(await text(p, 'h1'), /in Kreuzberg, Berlin\?/); await at(52.499, 13.403, 6000, '/'); await town(p, 'Berlin'); assert.match(await text(p, 'h1'), /in Berlin\?/);
    answer = { country: 'AU', at: [-33.87, 151.21] }; await p.cdp('Emulation.setTimezoneOverride', { timezoneId: 'Australia/Sydney' }); await at(-33.89, 151.274, 20, '/'); await quarter('Bondi Beach'); assert.match(await text(p, 'h1'), /in Bondi Beach, Sydney\?/); assert.match(await text(p, '#city'), /AUD|A?\$/);
    await p.cdp('Page.addScriptToEvaluateOnNewDocument', { source: "document.addEventListener('town',(e)=>{window.how=e.detail.how})" }); await at(-25.3, 131, 20, '/'); await p.until("window.how==='device'"); assert.equal(await p.run('document.documentElement.dataset.town'), ''); assert.doesNotMatch(await text(p, 'h1'), / in /); assert.equal(await p.run("document.querySelector('#land').value"), 'AU');
    assert.ok(!asked.some((u) => /52\.4|13\.40|-33\.8|151\.2|-25\.3/.test(u)), 'the spot leaves the page'); await p.cdp('Emulation.setTimezoneOverride', { timezoneId: 'Europe/Berlin' }); answer = { country: 'DE', at: BERLIN }; await at(...COLOGNE, 50); await town(p, 'Cologne');
    // A town typed into the calculator counts too, and the calculator keeps the rest of what was entered.
    await p.run("(()=>{const e=document.querySelector('#c-to');e.value='Hamburg';e.dispatchEvent(new Event('input',{bubbles:true}))})()"); await p.run("(()=>{const e=document.querySelector('#c-from');e.focus();e.value='Bonn';e.dispatchEvent(new Event('input',{bubbles:true}))})()"); await p.until("document.querySelector('#c-from-list button')"); await p.run("document.querySelector('#c-from').blur()");
    await town(p, 'Bonn'); assert.match(await text(p, 'h1'), /in Bonn\?/); assert.deepEqual(await p.run("[document.querySelector('#c-from').value,document.querySelector('#c-to').value]"), ['Bonn', 'Hamburg']);
    // Another country below the map forgets the town.
    await p.run("(()=>{const s=document.querySelector('#land');s.value='FR';s.dispatchEvent(new Event('change'))})()"); await p.until("!document.documentElement.dataset.town"); assert.doesNotMatch(await p.run('JSON.stringify(localStorage)'), /Bonn/); assert.deepEqual(p.errors, []); await p.run('localStorage.clear()'); await allow('denied');

    // An American address with a German clock: Germany, and no American town.
    p = await visit('/de/', 'Europe/Berlin', { country: 'US', at: [37.4, -122.1] }); await p.until("document.querySelector('#land').value==='DE'"); await new Promise((r) => setTimeout(r, 500)); assert.equal(await p.run('document.documentElement.dataset.town'), ''); assert.match(await text(p, 'h1'), /Kleiner Umzug\?/);
    // Another country and right to left; then a phone.
    p = await visit('/ar/', 'Africa/Tunis', { country: 'TN', at: TUNIS }, [375, 800]); await town(p, 'Tunis'); assert.match(await text(p, 'h1'), /تونس/); assert.doesNotMatch(await text(p, '#city'), /Halteverbot|موقف/); assert.equal(await p.run('document.documentElement.scrollWidth<=innerWidth'), true, 'nothing sticks out on a phone');
    p = await visit('/fr/', 'Europe/Paris', { country: 'FR', at: [48.0, 0.197] }); await town(p, 'Le Mans'); assert.match(await text(p, 'h1'), /déménagement au Mans/); assert.deepEqual(p.errors, []);
    // Singapore has a map of its own, Monaco shows none instead of another country's, and Taiwan has no price instead of an invented one. Windows in Doha may say Riyadh.
    p = await visit('/', 'Asia/Singapore', { country: 'SG', at: [1.29, 103.85] }); await town(p, 'Singapore'); await p.until("document.querySelector('.place.home text')?.textContent==='Singapore'"); assert.equal(await p.run("document.querySelector('#land').value"), 'SG'); assert.doesNotMatch((await names(p)).join(), /London|Glasgow/);
    p = await visit('/', 'Europe/Monaco', { country: 'MC', at: [43.74, 7.42] }); await town(p, 'Monaco'); await p.until("document.documentElement.classList.contains('no-map')"); assert.equal(await p.run("getComputedStyle(document.querySelector('#map svg')).display+getComputedStyle(document.querySelector('.board')).display"), 'nonenone'); assert.deepEqual(p.errors, []);
    p = await visit('/', 'Asia/Taipei', { country: 'TW', at: [25.03, 121.56] }); await town(p, 'Taipei'); assert.match(await text(p, '#city'), /Moving in Taipei[\s\S]*no reliable figures/); assert.equal(await p.run("document.querySelectorAll('#city td').length"), 0);
    p = await visit('/', 'Asia/Riyadh', { country: 'QA', at: [25.28, 51.53] }); await town(p, 'Doha'); assert.match(await text(p, '#city'), /QAR/);
    // The town and the fonts arrive late and nothing jumps. Google calls a page good below 0.1.
    late = 500;
    p = await visit('/de/', 'Europe/Berlin', { country: 'DE', at: BERLIN }, [412, 823]); await town(p, 'Berlin'); await new Promise((r) => setTimeout(r, 700));
    const moved = await p.run("new Promise((r)=>{let s=0;new PerformanceObserver((l)=>{for(const e of l.getEntries())s+=e.value}).observe({type:'layout-shift',buffered:true});setTimeout(()=>r(s),300)})"); assert.ok(moved < 0.1, `moved ${moved}`); late = 0;
    // Whoever types before their towns have arrived keeps what they typed.
    p = await visit('/', 'Europe/Rome', { country: 'IT', at: [41.9, 12.5] }); await p.until("document.querySelector('#c-from')?.value==='London'"); await p.run("(()=>{const e=document.querySelector('#c-from');e.value='Leeds';e.dispatchEvent(new Event('input',{bubbles:true}))})()");
    await p.until("document.querySelector('#c-from-list button')"); await town(p, 'Rome'); await new Promise((r) => setTimeout(r, 400)); assert.deepEqual(await p.run("[document.querySelector('#c-from').value,document.querySelector('#c-from-land').value]"), ['Leeds', 'GB']);
    // Crawlers may not ask for the town and read the general page.
    p = await visit('/de/', 'Europe/Berlin', null); await new Promise((r) => setTimeout(r, 500)); assert.match(await text(p, 'h1'), /Kleiner Umzug\?/);
    // Google reads every page with the clock of California and in American English. Each language keeps its own example country, map and money.
    for (const [url, cc, money] of [['/de/', 'DE', '€'], ['/fr/', 'FR', '€'], ['/', 'GB', '£']]) { p = await visit(url, 'America/Los_Angeles', null); await new Promise((r) => setTimeout(r, 500)); assert.equal(await p.run("document.querySelector('#land').value"), cc, url); const sum = await text(p, '.big strong'); assert.ok(sum.includes(money), `${url} ${sum}`); assert.deepEqual(p.errors.filter((x) => !/403/.test(x)), []); }
  } finally { server.close(); server.closeAllConnections(); await chrome.close(); }
});
