// Clicks through the whole thing in a real Chrome, the way a person would. Skipped where no Chrome is installed.
import { instance, aMove, onDisk, soon, tmp, ROOT } from './setup.mjs';
import fs from 'node:fs';
import path from 'node:path';
import { spawn, spawnSync } from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';
import { launch } from '../scripts/chrome.mjs';

const tongue = (l) => `(()=>{const s=document.querySelector('#lang');s.value='${l}';s.dispatchEvent(new Event('change'))})()`;
const chrome = await launch().catch(() => null);
test('fill in, check, send, bundle, accept, hand over', { skip: !chrome && 'no Chrome', timeout: 180_000 }, async () => {
  const [me, hub] = await Promise.all([instance(5471), instance(5472)]);
  try {
    await hub.own(); hub.set({ accept_briefs: true }); me.set({ hub_url: hub.base });
    const p = await chrome.page(); await p.size(1240, 900, 1);
    const click = (s) => p.run(`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)throw Error('no ${s.replace(/['"]/g, '')}');e.click()})()`);
    const type = (s, v) => p.run(`(()=>{const e=document.querySelector(${JSON.stringify(s)});e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input',{bubbles:true}))})()`);
    const pick = (s, cc) => p.run(`(()=>{const e=document.querySelector('[data-end=${s}] [name=country]');e.value='${cc}';e.dispatchEvent(new Event('input',{bubbles:true}))})()`);
    const h1 = (s) => p.until(`document.querySelector('h1')?.textContent.includes(${JSON.stringify(s)})`);

    await p.goto(`${me.base}/#token=${me.token}`); await p.until("document.querySelector('#lang')"); await h1(''); await p.run(tongue('en')); await new Promise((r) => setTimeout(r, 300));
    await h1('Share the van'); assert.ok(!(await p.run('location.href')).includes('token'));
    // First start: nothing invented, no owner's side, and one way in.
    assert.equal(await p.run("document.querySelectorAll('main li').length"), 0); assert.ok(!(await p.run("!!document.querySelector('[data-view]')")));
    await click('main a[href="#new"]'); await h1('New move');
    assert.ok(!(await p.run("!!document.querySelector('#said, #fill, #mic')")));
    assert.equal(await p.run('document.activeElement.tagName'), 'H1', 'a new page starts at its heading');
    assert.equal((await me.api('GET', '/moves')).list.length, 0, 'opening the form stores nothing');
    // A place nobody knows is named at its field, and Continue leads to the first gap.
    const err = "document.querySelector('[data-end=from] .add .err')?.textContent";
    await pick('from', 'DE'); await type('[data-end=from] [name=area]', 'Wien'); await click('#next'); await p.until(`${err}?.includes('Wien')`);
    assert.equal(await p.run("document.activeElement.name+document.activeElement.getAttribute('aria-invalid')"), 'areatrue');
    await type('[data-end=from] [name=area]', '10437'); await p.until(`!${err}`); await type('[data-end=from] [name=floor]', '3'); await type('[data-end=from] [name=lift]', 'none');
    await type('[data-end=to] [name=area]', 'München'); await type('[data-end=to] [name=floor]', '1');
    for (const id of ['sofa3', 'desk']) { await type('#add', ''); await click(`#opts [data-id=${id}]`); }
    // Continue with gaps says what is missing; the van and the price are on Today, not here.
    await click('#next'); await p.until("document.querySelector('#gaps').innerText.includes('days')"); assert.ok(!(await p.run("!!document.querySelector('main .van')")));
    await p.run("location.hash='#today'"); await p.until("document.querySelector('main .van')"); assert.match(await p.run("document.querySelector('main').innerText"), /Still missing[\s\S]*days/i); await click('[data-edit]'); await p.until("document.querySelector('form')");
    for (let i = 0; i < 10; i++) await click('[data-step=boxes][data-by="1"]');
    await type('[name=date_from]', soon(20)); await type('[name=date_to]', soon(24)); await type('[data-end=to] [name=lift]', 'small');
    await click('[data-step=boxes][data-by="1"]');
    await type('#add', 'bicyc'); await click('#opts [data-id]');
    // The list shuts after a choice, and boxes land in their own counter, not as a thing of one's own.
    assert.ok(await p.run("document.querySelector('#opts').hidden && document.activeElement.id === 'add'"), 'the new line stays in sight');
    const enter = (s) => type('#add', s).then(() => p.run("document.querySelector('#add').dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true, cancelable: true }))"));
    const boxes = () => p.run("document.querySelector('[data-qty=boxes]').value"), things = () => p.run("document.querySelectorAll('#items [data-dim]').length + '/' + document.querySelectorAll('#items li').length");
    const was = await things(); await enter('moving box'); assert.equal(await boxes(), '12'); await enter('3 Kartons'); assert.equal(await boxes(), '15'); assert.equal(await things(), was);
    await enter('couch'); assert.equal(await things(), was, 'another word for the sofa counts as the sofa');
    // What changes while a save is on its way stays, on the page and in what is stored. Here the answer waits until it is let go.
    await new Promise((r) => setTimeout(r, 400)); await p.run("(()=>{const real=window.fetch;window.fetch=async(u,o)=>{const r=await real(u,o);if(o?.method==='PUT'&&!window.__held){window.__held=true;await new Promise((go)=>{window.__go=go});window.fetch=real}return r}})()");
    await type('[data-qty=boxes]', '11'); await p.until('window.__held');
    await enter('moving box'); await click('[data-step="0"][data-by="1"]'); await type('[data-end=to] [name=floor]', '2');
    await p.run('window.__go()'); await new Promise((r) => setTimeout(r, 100)); await enter('3 Kartons'); assert.equal(await boxes(), '15', 'a box added during a save is not lost');
    await new Promise((r) => setTimeout(r, 900)); const kept = (await me.api('GET', '/moves')).list[0].move;
    assert.deepEqual([kept.boxes, kept.items[0].qty, kept.to.floor], [15, 3, 2], 'another sofa and the floor stay too');
    await click('[data-step="0"][data-by="-1"]'); await type('[data-end=to] [name=floor]', '1');
    await type('[data-qty=boxes]', '11'); await click('[data-step="0"][data-by="-1"]');
    await p.until("document.querySelector('#next').classList.contains('main')"); await new Promise((r) => setTimeout(r, 500));
    const own = (await me.api('GET', '/moves')).list; assert.equal(own.length, 1, 'one form, one move'); assert.equal(await p.run('location.hash'), `#move/${own[0].id}`);
    await me.api('PUT', `/moves/${own[0].id}`, { private: { name: 'Zora Zitrone', phone: '0170 1234567', from_street: 'Geheimgasse 7' } });
    await click('#next'); await h1('exactly what leaves');
    const goes = await p.run("document.querySelector('.goes').innerText"), keep = await p.run("document.querySelector('.keep').innerText");
    assert.ok(goes.includes('10437') && !keep.includes('10437'), 'the postal code goes to movers, and the page must not say that it stays');
    for (const c of ['Zora', 'Geheimgasse', '1234567']) { assert.ok(!goes.includes(c), `${c} would leave`); assert.ok(keep.includes(c), `${c} missing on the left: ${keep}`); }
    assert.match(goes, /11× Moving boxes/); assert.match(goes, /Bicycle/);
    await click('[data-via=hub]'); await p.until("document.querySelector('#toast').textContent.includes('tick both')");
    await click('#c1'); await click('#c2'); await click('[data-via=hub]'); await h1('Berlin – Munich');
    await p.run("window.__ics=null;URL.createObjectURL=(b)=>{b.text().then(x=>window.__ics=x);return '#'};HTMLAnchorElement.prototype.click=()=>{}");
    if (await p.run("!!document.querySelector('#cal')")) { await click('#cal'); await p.until('window.__ics'); assert.match(await p.run('window.__ics'), /DTSTART;VALUE=DATE:\d{8}\r\n[\s\S]*Berlin – Munich/); }
    else assert.match(await p.run("document.querySelector('main').innerText"), /less than 14 days/);

    const two = await me.api('POST', '/moves', { move: aMove({ from: { area: '04109', floor: 0, lift: 'none' }, date_from: soon(20), date_to: soon(24) }) });
    await me.api('POST', `/moves/${two.id}/send`, { via: 'hub', consent: { share: true, broker: true } });
    await hub.api('POST', '/movers', { name: 'Beispiel Umzüge', area: '10115', email: 'mover@example.com' });

    const o = await chrome.page(); await o.size(1240, 900, 1); await o.goto(`${hub.base}/#token=${hub.token}`); await o.until("document.querySelector('nav a')");
    const oclick = async (s) => { await o.until(`document.querySelector(${JSON.stringify(s)})`); await o.run(`document.querySelector(${JSON.stringify(s)}).click()`); };
    await o.run(tongue('de')); await new Promise((r) => setTimeout(r, 300)); await o.run("location.hash='#bundles'");
    await oclick('[data-make]'); await oclick('[name=ask]'); await oclick('#ask');
    await oclick('[data-to=approved]'); await oclick('[data-to=sent]'); await o.until("!document.querySelector('[data-to]')");
    await o.run("location.hash='#bundle/1'"); await o.until("document.querySelector('#quote')");
    await o.run("document.querySelector('#quote [name=euros]').value='480';document.querySelector('#quote [name=insured]').checked=true;document.querySelector('#quote').requestSubmit()");
    await oclick('[data-choose]'); await o.until("document.querySelector('.head .pill').textContent==='Angebot liegt vor'");

    await click('#ref'); await p.until("document.querySelector('#yes')"); assert.match(await p.run("document.querySelector('main').innerText"), /Beispiel Umzüge/);
    await click('#yes'); await p.until("document.querySelector('.track').innerText&&!document.querySelector('#yes')");
    await me.api('GET', `/moves/${two.id}?refresh=1`); await me.api('POST', `/moves/${two.id}/answer`, { accept: true });
    await click('#ref'); await p.until("document.querySelector('#priv')");
    await p.run("(()=>{const f=document.querySelector('#priv');f.to_street.value='Stillweg 1';f.to_plz.value='80331';f.to_city.value='München';f.requestSubmit()})()");
    await p.until("document.querySelector('a[href^=\"mailto:\"]')");
    const mail = decodeURIComponent(await p.run("document.querySelector('a[href^=\"mailto:\"]').href")); assert.match(mail, /mover@example.com/); assert.match(mail, /Geheimgasse 7/);

    const seen = onDisk(hub.home); for (const c of ['Zitrone', 'Geheimgasse', 'Stillweg', '1234567']) assert.ok(!seen.includes(c), `${c} reached the hub`);

    // Clicking on while a slow page still loads must not bring the slow page back.
    await o.run("window.__f=fetch;window.fetch=async(u,x)=>{if(String(u).includes('overview'))await new Promise(r=>setTimeout(r,400));return window.__f(u,x)};location.hash='#today'");
    await new Promise((r) => setTimeout(r, 80)); await o.run("location.hash='#movers'"); await new Promise((r) => setTimeout(r, 900));
    assert.ok(await o.run("!!document.querySelector('#near')"), 'the slow page came back'); await o.run('window.fetch=window.__f');

    // No page may stick out sideways on a phone, in any language, also a very narrow one and where the system's letters are wider than here.
    const pages = [[p, ['today', 'new', `move/${two.id}`]], [o, ['today', 'new', 'requests', 'bundles', 'bundle/1', 'movers', 'outbox']]], tight = [];
    await Promise.all(pages.map(async ([pg, list]) => {
      for (const [w, font] of [[375, 'system-ui'], [375, 'Verdana,"DejaVu Sans"'], [320, 'Verdana,"DejaVu Sans"']]) {
        await pg.size(w, 800, 1); await pg.run(`(()=>{const s=new CSSStyleSheet();s.replaceSync('body{font-family:${font},sans-serif!important}');document.adoptedStyleSheets=[s]})()`);
        for (const l of ['de', 'en', 'ar', 'es', 'fr']) {
          await pg.run(tongue(l));
          for (const h of list) {
            await pg.run(`location.hash='#${h}'`); await new Promise((r) => setTimeout(r, 180));
            const wide = await pg.run("[...document.querySelectorAll('main *')].filter(e=>!e.closest('.table')&&!e.closest('svg,.skip')&&(e.getBoundingClientRect().right>innerWidth+1||e.getBoundingClientRect().left<-1)).map(e=>(e.className||e.tagName)+' '+e.textContent.trim().slice(0,30)).slice(0,4).join()");
            if (wide || (await pg.run('document.documentElement.scrollWidth')) > w) tight.push(`${h} ${l} ${w} ${font.slice(0, 7)}: ${wide || 'scrolls'}`);
          }
        }
      }
    }));
    assert.deepEqual(tight, []);
    // The browser logs every refused answer; those are expected (no consent, page not for this user). Script errors are not.
    assert.deepEqual(p.errors.filter((e) => !/Failed to load resource/.test(e)), []);
  } finally { await Promise.all([me.stop(), hub.stop()]); }
});
test('demo: the customer starts empty, edits and deletes; only the owner sees the owner side', { skip: !chrome && 'no Chrome', timeout: 60_000 }, async () => {
  const home = tmp(), child = spawn(process.execPath, [path.join(ROOT, 'bin/bundlemove.mjs'), 'demo', '--no-open'], { env: { ...process.env, PORT: 5473, BUNDLEMOVE_DEMO_HOME: home } });
  await new Promise((ok) => child.stdout.on('data', (d) => String(d).includes('Stop:') && ok()));
  try {
    // Two addresses of the same computer, so the browser keeps the owner's key apart from the customer's page.
    const p = await chrome.page(), o = await chrome.page(); for (const x of [p, o]) await x.size(1240, 900, 1);
    await p.goto('http://localhost:5473/'); await o.goto(`http://127.0.0.1:5473/#token=${fs.readFileSync(path.join(home, 'dashboard-token'), 'utf8').trim()}`);
    const click = async (pg, s) => { await pg.until(`document.querySelector(${JSON.stringify(s)})`); await pg.run(`document.querySelector(${JSON.stringify(s)}).click()`); };
    const set = (s, v) => p.run(`(()=>{const e=document.querySelector(${JSON.stringify(s)});e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input',{bubbles:true}))})()`);
    const text = (pg) => pg.run("document.querySelector('main').innerText"), nav = (pg) => pg.run("[...document.querySelectorAll('nav a')].map(a=>a.getAttribute('href')).join(' ')");
    for (const x of [p, o]) { await x.until("document.querySelector('#lang')"); await x.run(tongue('en')); await x.until("document.documentElement.lang==='en'&&document.querySelector('nav a')"); }
    assert.equal(await nav(p), '#today #new'); await p.until("document.querySelector('main').innerText.includes('No moves yet')");
    assert.ok(!(await p.run("!!document.querySelector('[data-view]')")), 'the switch is the owner\'s');
    await p.run("location.hash='#requests'"); await new Promise((r) => setTimeout(r, 400)); assert.ok(!(await text(p)).includes('Düsseldorf'), 'typing the address does not help');

    await p.run("location.hash='#new'"); await p.until("document.querySelector('form')");
    await set('[data-end=from] [name=country]', 'DE');
    for (const s of ['from', 'to']) { await set(`[data-end=${s}] [name=area]`, s === 'from' ? '28195' : 'Dresden'); await set(`[data-end=${s}] [name=floor]`, '0'); }
    await set('[name=date_from]', soon(40)); await set('[name=date_to]', soon(44)); await click(p, '[data-step=boxes][data-by="1"]');
    // Straight to Today after the last click: it is already counted there.
    await p.run("location.hash='#today'"); await p.until("document.querySelector('main .van')"); assert.match(await text(p), /0\.1 m³ of 20 m³[\s\S]*Prices from movers\s+None yet/); await click(p, '[data-edit]'); await p.until("document.querySelector('form')");
    // The permission is one click, and one click takes it back.
    const draft = await p.run("document.querySelector('[data-edit]')?.dataset.edit || location.hash.split('/')[1]"); await p.run(`location.hash='#ask/${draft}'`); await p.until("document.querySelector('#permit')"); assert.match(await text(p), /I accept the outcome as it is/);
    await click(p, '#permit'); await p.until("document.querySelector('main').innerText.includes('Allowed since')"); await click(p, '#permit'); await p.until("!document.querySelector('main').innerText.includes('Allowed since')");
    await p.run("location.hash='#today'"); await click(p, '[data-edit]'); await p.until("document.querySelector('form')");
    const send = async () => { await p.until("document.querySelector('#next')"); await click(p, '#next'); await click(p, '#c1'); await click(p, '#c2'); await click(p, '[data-via]'); await p.until("document.querySelector('.track')"); };
    await send(); const id = await p.run("location.hash.split('/')[1]");

    await click(o, '[data-view=owner]'); await o.until("document.querySelector('nav a[href=\"#requests\"]')"); assert.equal(await nav(o), '#today #requests #bundles #movers #outbox');
    const requests = async () => { await o.run("location.hash='#today'"); await new Promise((r) => setTimeout(r, 200)); await click(o, 'nav a[href="#requests"]'); await o.until("document.querySelector('#rows tr')"); return o.run("document.querySelector('main').textContent"); };
    const seen = await requests(); assert.ok(seen.includes(id)); assert.match(seen, /Bremen – Dresden/); assert.ok(seen.includes('28195'), 'movers need the postal code for a price');

    // Edit what was sent: it comes back, is changed, and goes out again. Then delete it.
    await p.run("location.hash='#today'"); await click(p, `[data-edit=${id}]`); await p.until("document.querySelector('form')"); assert.ok(!(await requests()).includes(id), 'taken back');
    await p.until("document.querySelector('#next')"); await click(p, '[data-step=boxes][data-by="1"]'); await send(); // at once: the last change must still count
    assert.match(await requests(), new RegExp(id)); assert.match(await p.run("document.querySelector('.kv').textContent"), /2× Moving boxes/);
    // The list as a table: what strangers wrote cannot start a formula.
    const keep = "window.__f=null;URL.createObjectURL=(b)=>{b.text().then(x=>window.__f=x);return '#'};HTMLAnchorElement.prototype.click=function(){if(!this.download)HTMLElement.prototype.click.call(this)}";
    await o.run(keep); await click(o, '#csv'); await o.until('window.__f'); const csv = await o.run('window.__f'); assert.ok(csv.includes(`"${id}";"Bremen";"Dresden"`)); assert.ok(csv.split('\r\n').length > 10);
    // Save everything, use the move again with typed boxes, delete everything, load it back.
    await p.run(keep); await p.run("location.hash='#today'"); await click(p, '#out'); await p.until('window.__f'); const file = await p.run('window.__f'); assert.ok(JSON.parse(file).moves.some((m) => m.id === id));
    await p.run(`location.hash='#move/${id}'`); await click(p, '#again'); await p.until("document.querySelector('form')"); assert.equal(await p.run('document.querySelector("[name=date_from]").value'), '');
    await set('[data-qty=boxes]', '40'); await p.run("location.hash='#today'"); await p.until("document.querySelectorAll('[data-del]').length===2"); assert.match(await text(p), /(3\.\d|[2-9](\.\d)?) m³ of 20/);
    await click(p, '#wipe'); await p.until("document.querySelector('main').innerText.includes('No moves yet')"); assert.ok(!(await requests()).includes(id), 'withdrawn too');
    await p.run(`(()=>{const d=new DataTransfer();d.items.add(new File([${JSON.stringify(file)}],'x.json'));const f=document.querySelector('#file');f.files=d.files;f.dispatchEvent(new Event('change'))})()`);
    await p.until("document.querySelector('[data-edit]')"); assert.match(await p.run("document.querySelector('#toast').textContent"), /Moves loaded: 1/); assert.equal(await p.run("document.querySelector('.pill').textContent"), 'Draft', 'a search of one\'s own starts again');
    await p.run("location.hash='#today'"); await p.until(`document.querySelector('[data-del=${id}]')`);
    await p.size(375, 800, 1); await new Promise((r) => setTimeout(r, 100)); assert.ok((await p.run('document.documentElement.scrollWidth')) <= 375);
    await click(p, `[data-del=${id}]`); await p.until("document.querySelector('main').innerText.includes('No moves yet')"); assert.ok(!(await requests()).includes(id), 'gone for the owner too');
    for (const x of [p, o]) assert.deepEqual(x.errors.filter((e) => !/Failed to load resource/.test(e)), []);
  } finally { child.kill(); }
});
test('without a service: ask movers, note a price, choose one', { skip: !chrome && 'no Chrome', timeout: 90_000 }, async () => {
  const me = await instance(5474);
  try {
    const p = await chrome.page(), m = await me.api('POST', '/moves', { move: aMove({ from: { area: 'TN2464470', floor: 1, lift: 'none' }, to: { area: 'TN2464915', floor: 0, lift: 'none' } }) }), url = `/moves/${m.id}/movers`, wait = () => new Promise((r) => setTimeout(r, 400));
    for (const n of [1, 2]) await me.api('POST', url, { name: `Example Movers ${n}`, email: `movers${n}@example.com` });
    await p.size(390, 844, 1); await p.goto(`${me.base}/#token=${me.token}`); await p.until("document.querySelector('#lang')"); await p.run(tongue('en')); await wait();
    // Keeps the mail app closed, and remembers what it would have been given.
    await p.run("window.mails=[];navigator.clipboard.writeText=async(t)=>{window.clip=t};window.confirm=()=>true;addEventListener('click',(e)=>{const a=e.target.closest('a[href^=\"mailto:\"]');if(a){mails.push(a.href);e.preventDefault()}},true)");
    await p.run(`location.hash='#send/${m.id}'`); await p.until("location.hash.startsWith('#ask/')&&document.querySelectorAll('[data-tick]').length===2");
    assert.equal(await p.run("document.querySelector('[data-mail]').disabled"), true, 'nobody is ticked for the person');
    await p.run("document.querySelectorAll('[data-tick]').forEach((x)=>x.click())"); assert.match(await p.run("document.querySelector('[data-mail]').textContent"), /2 movers/);
    // No price before an answer, and nobody is written to without an address for answers.
    assert.doesNotMatch(await p.run("document.querySelector('main').innerText"), /TND|estimate/i); assert.match(await p.run("document.querySelector('main').innerText"), /Nobody here has been asked/);
    await p.run("document.querySelector('[data-mail]').click()"); await wait(); assert.deepEqual(await p.run('mails'), []); assert.equal(await p.run("document.activeElement.name+document.activeElement.getAttribute('aria-invalid')"), 'emailtrue');
    await p.run("(()=>{const f=document.querySelector('#reply-form');f.email.value='jana@example.com';f.requestSubmit()})()"); await p.until("document.querySelector('#reply-ok')"); assert.match(await p.run("document.querySelector('pre.mail').textContent"), /jana@example\.com/);
    assert.equal(await p.run("document.querySelectorAll('[data-tick]:checked').length"), 2, 'the choice stays');
    await p.run("document.querySelector('[data-mail]').click()"); await p.until("document.querySelector('[data-sent]')");
    assert.deepEqual((await me.api('GET', url)).movers.map((x) => x.status), ['found', 'found'], 'opening the mail app sends nothing');
    await p.run("document.querySelector('[data-unsent]').click()"); await p.until("!document.querySelector('[data-sent]')"); assert.equal(await p.run("document.querySelectorAll('[data-tick]:checked').length"), 2, 'the choice stays');
    await p.run("document.querySelector('[data-mail]').click()"); await p.until("document.querySelector('[data-sent]')"); await p.run("document.querySelector('[data-sent]').click()"); await p.until("document.querySelectorAll('[data-quote]').length===2");
    const [link] = await p.run('mails'); assert.match(link, /^mailto:\?/); assert.match(decodeURIComponent(link), /bcc=movers1@example\.com,movers2@example\.com/);
    // An Arabic text is too long for a mail link on Windows: it goes to the clipboard instead.
    assert.ok(link.length > 1900); assert.match(await p.run('window.clip'), /مرحبًا[\s\S]*jana@example\.com/);
    assert.equal(await p.run('document.documentElement.scrollWidth<=innerWidth'), true, 'fits a phone');
    await p.run("(()=>{const f=document.querySelector('[data-quote]');f.amount.value='150';f.requestSubmit()})()"); await p.until("document.querySelector('[data-book]')"); await p.run("document.querySelector('[data-book]').click()"); await p.until("document.querySelector('#priv')&&document.querySelector('#unbook')");
    assert.equal((await me.api('GET', `/moves/${m.id}`)).status, 'confirmed'); assert.deepEqual(p.errors.filter((e) => !/Failed to load resource/.test(e)), []);
  } finally { await me.stop(); }
});

test('what an agent has sent shows as a number, and a mover appears with its offer', { skip: !chrome && 'no Chrome', timeout: 90_000 }, async () => {
  const me = await instance(5475);
  try {
    const p = await chrome.page(), m = await me.api('POST', '/moves', { move: aMove() }), url = `/moves/${m.id}/movers`, page = () => p.run("document.querySelector('main').innerText"), look = async (s) => { await p.run('location.reload()'); await p.until(s); };
    for (const n of [1, 2, 3]) await me.api('POST', url, { name: `Example Movers ${n}`, email: `movers${n}@example.com` });
    const agent = (list) => { const r = spawnSync(process.execPath, ['--input-type=module', '-e', `const {handle}=await import('./src/mcp.mjs');for(const [name,args] of ${JSON.stringify(list)}){const r=(await handle({jsonrpc:'2.0',id:1,method:'tools/call',params:{name,arguments:{id:'${m.id}',...args}}})).result;if(r.isError)throw new Error(r.content[0].text)}`], { cwd: ROOT, env: { ...process.env, BUNDLEMOVE_HOME: me.home }, encoding: 'utf8' }); assert.equal(r.status, 0, r.stderr); };
    await p.goto(`${me.base}/#token=${me.token}`); await p.until("document.querySelector('#lang')"); await p.run(tongue('en')); await p.run(`location.hash='#ask/${m.id}'`); await p.until("document.querySelector('#auto')"); assert.match(await page(), /Send it yourself[\s\S]*Let Claude do it[\s\S]*Settings, Connectors/);
    const [a, b] = (await me.api('GET', url)).movers.map((x) => x.id); agent([['set_mailbox', { kind: 'gmail' }]]); await look("document.querySelector('#hand')"); assert.match(await page(), /connected: Gmail/); assert.doesNotMatch(await page(), /Example Movers/);
    agent([['note_yes', { words: 'yes' }], ['mark_asked', { movers: [a, b] }]]); await look("document.querySelector('main').innerText.includes('Movers asked: 2. Answers: 0.')"); assert.doesNotMatch(await page(), /Example Movers/);
    agent([['note_reply', { mover: a, answer: 'price', price: 240, day: soon(11) }], ['note_reply', { mover: b, answer: 'no_offer' }]]); await look("document.querySelector('[data-book]')"); const s = await page(); assert.match(s, /Answers: 2/); assert.equal(s.match(/Example Movers/g).length, 1, 'the one with the offer, not the one without');
    await p.run("location.hash='#today'"); await p.until("document.querySelector('#who')"); await p.run("document.querySelector('#who summary').click()"); await p.until("document.querySelectorAll('#who li').length===2"); assert.deepEqual(p.errors.filter((e) => !/Failed to load resource/.test(e)), []);
  } finally { await me.stop(); }
});

test('close', { skip: !chrome }, () => chrome.close());
