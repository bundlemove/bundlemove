// Clicks through the whole thing in a real Chrome, the way a person would. Skipped where no Chrome is installed.
import { instance, aMove, onDisk, soon, tmp, ROOT } from './setup.mjs';
import path from 'node:path';
import { spawn } from 'node:child_process';
import test from 'node:test';
import assert from 'node:assert/strict';
import { launch } from '../scripts/chrome.mjs';

const chrome = await launch().catch(() => null);
test('dictate, check, send, bundle, accept, hand over', { skip: !chrome && 'no Chrome', timeout: 90_000 }, async () => {
  const [me, hub] = await Promise.all([instance(5471), instance(5472)]);
  try {
    await hub.api('PUT', '/settings', { operator: true, accept_briefs: true }); await me.api('PUT', '/settings', { hub_url: hub.base });
    const p = await chrome.page(); await p.size(1240, 900, 1);
    const click = (s) => p.run(`(()=>{const e=document.querySelector(${JSON.stringify(s)});if(!e)throw Error('no ${s.replace(/['"]/g, '')}');e.click()})()`);
    const type = (s, v) => p.run(`(()=>{const e=document.querySelector(${JSON.stringify(s)});e.value=${JSON.stringify(v)};e.dispatchEvent(new Event('input',{bubbles:true}))})()`);
    const h1 = (s) => p.until(`document.querySelector('h1')?.textContent.includes(${JSON.stringify(s)})`);

    await p.goto(`${me.base}/#token=${me.token}`); await p.until("document.querySelector('.lang')"); await h1(''); await click('.lang [lang=en]'); await new Promise((r) => setTimeout(r, 300));
    await h1('Share the van'); assert.ok(!(await p.run('location.href')).includes('token'));
    await type('#said', 'I am Zora Zitrone, 0170 1234567. A sofa, a desk and ten boxes from Geheimgasse 7, 10437 Berlin, third floor without a lift, to Munich, first floor.');
    await click('#fill'); await h1('Check your move');
    assert.equal(await p.run("document.querySelector('[data-end=from] [name=floor]').value"), '3');
    assert.equal(await p.run("document.querySelector('[data-end=from] [name=area]').value"), '10437');
    await type('[name=date_from]', soon(20)); await type('[name=date_to]', soon(24)); await type('[data-end=to] [name=lift]', 'small');
    await click('[data-step=boxes][data-by="1"]');
    await type('#add', 'bicyc'); await click('#opts [data-id]');
    await p.until("document.querySelector('#next').classList.contains('main')"); await new Promise((r) => setTimeout(r, 400));
    await click('#next'); await h1('exactly what leaves');
    const goes = await p.run("document.querySelector('.goes').innerText"), keep = await p.run("document.querySelector('.keep').innerText");
    for (const c of ['Zora', 'Geheimgasse', '1234567', '10437']) { assert.ok(!goes.includes(c), `${c} would leave`); assert.ok(keep.includes(c), `${c} missing on the left: ${keep}`); }
    assert.match(goes, /11× Moving boxes/); assert.match(goes, /Bicycle/);
    await click('[data-via=hub]'); await p.until("document.querySelector('#toast').textContent.includes('tick both')");
    await click('#c1'); await click('#c2'); await click('[data-via=hub]'); await h1('Berlin – München');
    await p.run("window.__ics=null;URL.createObjectURL=(b)=>{b.text().then(x=>window.__ics=x);return '#'};HTMLAnchorElement.prototype.click=()=>{}");
    if (await p.run("!!document.querySelector('#cal')")) { await click('#cal'); await p.until('window.__ics'); assert.match(await p.run('window.__ics'), /DTSTART;VALUE=DATE:\d{8}\r\n[\s\S]*Berlin – München/); }
    else assert.match(await p.run("document.querySelector('main').innerText"), /less than 14 days/);

    const two = await me.api('POST', '/moves', { move: aMove({ from: { area: '04109', floor: 0, lift: 'none' }, date_from: soon(20), date_to: soon(24) }) });
    await me.api('POST', `/moves/${two.id}/send`, { via: 'hub', consent: { share: true, broker: true } });
    await hub.api('POST', '/movers', { name: 'Beispiel Umzüge', area: '10115', email: 'mover@example.com' });

    const o = await chrome.page(); await o.size(1240, 900, 1); await o.goto(`${hub.base}/#token=${hub.token}`); await o.until("document.querySelector('nav a')");
    const oclick = async (s) => { await o.until(`document.querySelector(${JSON.stringify(s)})`); await o.run(`document.querySelector(${JSON.stringify(s)}).click()`); };
    await o.run("document.querySelector('.lang [lang=de]').click()"); await new Promise((r) => setTimeout(r, 300)); await o.run("location.hash='#bundles'");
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

    const seen = onDisk(hub.home); for (const c of ['Zitrone', 'Geheimgasse', 'Stillweg', '1234567', '10437', '80331']) assert.ok(!seen.includes(c), `${c} reached the hub`);

    // Clicking on while a slow page still loads must not bring the slow page back.
    await o.run("window.__f=fetch;window.fetch=async(u,x)=>{if(String(u).includes('overview'))await new Promise(r=>setTimeout(r,400));return window.__f(u,x)};location.hash='#today'");
    await new Promise((r) => setTimeout(r, 80)); await o.run("location.hash='#movers'"); await new Promise((r) => setTimeout(r, 900));
    assert.ok(await o.run("!!document.querySelector('#near')"), 'the slow page came back'); await o.run('window.fetch=window.__f');

    // No page may scroll sideways on a phone, in either language.
    for (const [pg, l] of [[p, 'de'], [o, 'de'], [o, 'en']]) {
      await pg.size(375, 800, 1); await pg.run(`document.querySelector('.lang [lang=${l}]').click()`);
      for (const h of ['today', 'new', `move/${two.id}`, 'requests', 'bundles', 'bundle/1', 'movers', 'outbox', 'setup']) {
        await pg.run(`location.hash='#${h}'`); await new Promise((r) => setTimeout(r, 180));
        const wide = await pg.run("[...document.querySelectorAll('main *')].filter(e=>!e.closest('.table')&&!e.closest('svg')&&e.getBoundingClientRect().right>innerWidth+1).map(e=>e.className||e.tagName).slice(0,4).join()");
        assert.equal(wide, '', `${h} ${l}`); assert.ok((await pg.run('document.documentElement.scrollWidth')) <= 375, `${h} ${l} scrolls`);
      }
    }
    // The browser logs every refused answer; those are expected (no consent, page not for this user). Script errors are not.
    assert.deepEqual(p.errors.filter((e) => !/Failed to load resource/.test(e)), []);
  } finally { await Promise.all([me.stop(), hub.stop()]); }
});
test('in the demo, what the customer sends arrives on the owner side', { skip: !chrome && 'no Chrome', timeout: 60_000 }, async () => {
  const child = spawn(process.execPath, [path.join(ROOT, 'bin/bundlemove.mjs'), 'demo', '--no-open'], { env: { ...process.env, PORT: 5473, BUNDLEMOVE_DEMO_HOME: tmp() } });
  await new Promise((ok) => child.stdout.on('data', (d) => String(d).includes('Stop:') && ok()));
  try {
    const p = await chrome.page(); await p.size(1240, 900, 1); await p.goto('http://localhost:5473/');
    const click = async (s) => { await p.until(`document.querySelector(${JSON.stringify(s)})`); await p.run(`document.querySelector(${JSON.stringify(s)}).click()`); };
    await click('.lang [lang=en]'); await new Promise((r) => setTimeout(r, 400));
    const nav = () => p.run("[...document.querySelectorAll('nav a')].map(a=>a.getAttribute('href')).join(' ')");
    assert.equal(await nav(), '#today #new #setup'); assert.ok(!(await p.run("document.querySelector('main').innerText")).includes('possible bundles'));
    await p.run("location.hash='#new'"); await p.until("document.querySelector('#said')");
    await p.run("document.querySelector('#said').value='I am Zora Zitrone. A sofa from Geheimgasse 7, 28195 Bremen, ground floor, to Dresden, ground floor, on " + soon(40) + "'");
    await click('#fill'); await p.until("document.querySelector('#next')"); await p.run("(()=>{for(const [n,v] of [['date_from','" + soon(40) + "'],['date_to','" + soon(44) + "']]){const e=document.querySelector('[name='+n+']');e.value=v;e.dispatchEvent(new Event('input',{bubbles:true}))}})()");
    await p.until("document.querySelector('#next').classList.contains('main')"); await click('#next'); await click('#c1'); await click('#c2');
    assert.match(await p.run("document.querySelector('[data-via]').textContent"), /Let Bundlemove/);
    await click('[data-via]'); await p.until("document.querySelector('.track')"); const id = await p.run("location.hash.split('/')[1]");
    await click('[data-view=owner]'); await p.until("document.querySelector('nav a[href=\"#requests\"]')");
    assert.equal(await nav(), '#today #requests #bundles #movers #outbox #setup');
    await click('nav a[href="#requests"]'); await p.until("document.querySelector('#rows tr')");
    const seen = await p.run("document.querySelector('main').textContent"); assert.ok(seen.includes(id)); assert.match(seen, /Bremen – Dresden/); for (const c of ['Zitrone', 'Geheimgasse', '28195']) assert.ok(!seen.includes(c), c);
    await click('[data-view=customer]'); await p.until("document.querySelector('nav a[href=\"#new\"]')"); assert.match(await p.run("document.querySelector('main').innerText"), /Your moves/);
    await p.size(375, 800, 1); await new Promise((r) => setTimeout(r, 100)); assert.ok((await p.run('document.documentElement.scrollWidth')) <= 375);
    assert.deepEqual(p.errors.filter((e) => !/Failed to load resource/.test(e)), []);
  } finally { child.kill(); }
});
test('close', { skip: !chrome }, () => chrome.close());
