// Drives an installed Chrome or Edge over its debugging protocol. No dependencies.
import { spawn } from 'node:child_process';
import fs from 'node:fs';
import os from 'node:os';
import path from 'node:path';

const PLACES = [process.env.CHROME, 'C:/Program Files/Google/Chrome/Application/chrome.exe', 'C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe', '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome', '/usr/bin/google-chrome', '/usr/bin/chromium', '/usr/bin/chromium-browser'];
export async function launch() {
  const bin = PLACES.find((p) => p && fs.existsSync(p));
  if (!bin) throw new Error('No Chrome found. Set CHROME to its path.');
  const profile = fs.mkdtempSync(path.join(os.tmpdir(), 'bm-chrome-'));
  const child = spawn(bin, ['--headless=new', '--remote-debugging-port=0', `--user-data-dir=${profile}`, '--no-first-run', '--hide-scrollbars', '--force-color-profile=srgb', 'about:blank'], { stdio: ['ignore', 'ignore', 'pipe'] });
  const ws = await new Promise((resolve, reject) => { let s = ''; child.stderr.on('data', (d) => { s += d; const m = /ws:\/\/\S+/.exec(s); if (m) resolve(m[0]); }); child.on('exit', () => reject(new Error('Chrome did not start'))); });
  const sock = new WebSocket(ws); await new Promise((r) => { sock.onopen = r; });
  let id = 0; const wait = new Map(), heard = new Map(); // errors by page, so that one page never answers for another
  const note = (m, text) => heard.get(m.sessionId)?.push(text);
  sock.onmessage = (e) => {
    const m = JSON.parse(e.data);
    if (m.id) { const [ok, bad] = wait.get(m.id); wait.delete(m.id); m.error ? bad(new Error(m.error.message)) : ok(m.result); }
    else if (m.method === 'Runtime.exceptionThrown') note(m, m.params.exceptionDetails.exception?.description || m.params.exceptionDetails.text);
    else if (m.method === 'Log.entryAdded' && m.params.entry.level === 'error') note(m, `${m.params.entry.text} ${m.params.entry.url || ''}`.trim());
    else if (/^Page\.frame(Requested|Scheduled)Navigation$/.test(m.method) && /^(mailto|tel):/.test(m.params.url)) note(m, `The page opened another program: ${m.params.url.slice(0, 40)}`);
    else if (m.method === 'Page.javascriptDialogOpening') send('Page.handleJavaScriptDialog', { accept: true }, m.sessionId);
  };
  const send = (method, params = {}, sessionId) => new Promise((ok, bad) => { wait.set(++id, [ok, bad]); sock.send(JSON.stringify({ id, method, params, sessionId })); });
  async function page() {
    const { targetId } = await send('Target.createTarget', { url: 'about:blank' });
    const { sessionId } = await send('Target.attachToTarget', { targetId, flatten: true });
    const s = (m, p) => send(m, p, sessionId), errors = []; heard.set(sessionId, errors);
    await Promise.all([s('Page.enable'), s('Runtime.enable'), s('Log.enable')]);
    // A test must never open the mail program of whoever runs it.
    await s('Page.addScriptToEvaluateOnNewDocument', { source: `addEventListener('click',(e)=>{if(e.target.closest?.('a[href^="mailto:"],a[href^="tel:"]'))e.preventDefault()},true)` });
    const run = async (expression) => { const r = await s('Runtime.evaluate', { expression, awaitPromise: true, returnByValue: true }); if (r.exceptionDetails) throw new Error(r.exceptionDetails.exception?.description); return r.result.value; };
    // An element that is not there yet makes the condition fail with an error. That is a "not yet" as well.
    // Only an upper limit: GitHub's slowest Mac needs more than ten seconds for a page now and then.
    const until = async (cond, ms = 30_000) => { let why = ''; for (const end = Date.now() + ms; Date.now() < end;) { try { if (await run(`!!(${cond})`)) return; why = ''; } catch (e) { why = e.message; } await new Promise((r) => setTimeout(r, 60)); } throw new Error(`Timed out: ${cond}\nAt: ${await run('location.pathname+location.hash')}\nOn screen: ${(await run('document.body.innerText')).slice(0, 600)}\n${[why, ...errors].join('\n')}`); };
    return { run, until, errors, cdp: s,
      goto: async (url) => { await s('Page.navigate', { url }); await until("document.readyState==='complete'"); },
      clear: () => s('Emulation.setDefaultBackgroundColorOverride', { color: { r: 0, g: 0, b: 0, a: 0 } }),
      size: (width, height, scale = 2) => s('Emulation.setDeviceMetricsOverride', { width, height, deviceScaleFactor: scale, mobile: false }),
      scheme: (value) => s('Emulation.setEmulatedMedia', { features: [{ name: 'prefers-color-scheme', value }] }),
      shot: async (file, clip) => { await new Promise((r) => setTimeout(r, 120)); const { data } = await s('Page.captureScreenshot', { format: 'png', ...(clip ? { clip: { ...clip, scale: 1 }, captureBeyondViewport: true } : {}) }); const buf = Buffer.from(data, 'base64'); if (file) fs.writeFileSync(file, buf); return buf; } };
  }
  return { page, close: async () => { try { await send('Browser.close'); } catch { child.kill(); } await new Promise((r) => (child.exitCode !== null ? r() : child.once('exit', r))); fs.rmSync(profile, { recursive: true, force: true, maxRetries: 5, retryDelay: 200 }); } };
}
