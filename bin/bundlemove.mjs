#!/usr/bin/env node
import path from 'node:path';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 13)) { console.error(`Bundlemove needs Node.js 22.13 or newer. You have ${process.versions.node}. Get it from https://nodejs.org`); process.exit(1); }
// node:sqlite prints an "experimental" notice on some versions; it would only confuse people.
const warn = process.emitWarning;
process.emitWarning = (w, ...a) => (String(w).includes('SQLite') ? undefined : warn.call(process, w, ...a));

const [cmd = 'start', ...args] = process.argv.slice(2);
const self = fileURLToPath(import.meta.url);
const flag = (n) => args.includes(`--${n}`);
const { home, newSecret, sameSecret } = await import('../src/core.mjs');

const openBrowser = (url) => {
  const [bin, a] = process.platform === 'win32' ? [path.join(process.env.SystemRoot || 'C:\\Windows', 'System32', 'rundll32.exe'), ['url.dll,FileProtocolHandler', url]] : process.platform === 'darwin' ? ['/usr/bin/open', [url]] : ['xdg-open', [url]];
  spawn(bin, a, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
};
const link = (port, token) => `http://127.0.0.1:${port}/${cmd === 'demo' && !flag('owner') ? '' : `#token=${token}`}`;
/** What the browser is opened with: a code that works once instead of the key. */
const once = (url, code) => url.replace(/#token=.+$/, `#once=${code}`);
async function start(port) {
  const { key, keyIsBare } = await import('../src/seal.mjs');
  try { key(); } catch (e) {
    if (e.code === 'key_store_slow') { console.error('This computer took too long to protect the key. Nothing was stored. Please start Bundlemove again.'); process.exit(1); }
    if (!['no_key', 'bad_key'].includes(e.code)) throw e;
    console.error(e.code === 'bad_key' ? 'BUNDLEMOVE_KEY must be 64 hexadecimal characters.' : `The data in ${home()} is encrypted, and its key is not available here.\nIt opens only for the user account and computer it was created on. Nothing was changed.`); process.exit(1);
  }
  if (keyIsBare()) console.log('\n  Note: this system offers no key store, so the key lies next to the data. Turn on disk encryption, or set BUNDLEMOVE_KEY.');
  const { createServer, listen, dashboardToken, proof, onceCode } = await import('../src/server.mjs');
  const { purge } = await import('../src/operate.mjs');
  purge(); setInterval(() => purge(), 864e5).unref();
  try { await listen(createServer({ open: cmd === 'demo' }), port); } catch (e) {
    if (e.code !== 'EADDRINUSE') throw e;
    // Already running? Then just open it again.
    // It has to show that it knows the key before it gets it: any program can listen on this port.
    const nonce = newSecret(), key = dashboardToken(), at = `http://127.0.0.1:${port}`, wait = () => AbortSignal.timeout(5000);
    const mine = await fetch(`${at}/api/hello?n=${nonce}`, { signal: wait() }).then(async (r) => r.ok && sameSecret((await r.json()).proof, proof(key, nonce)), () => false).catch(() => false);
    if (mine) {
      const url = link(port, key); console.log(`\n  Bundlemove is already running.\n\n  Open:  ${url}\n`);
      if (!flag('no-open')) openBrowser(once(url, await fetch(`${at}/api/code`, { method: 'POST', headers: { authorization: `Bearer ${key}` }, signal: wait() }).then(async (r) => (await r.json()).code)));
      return;
    }
    console.error(`Port ${port} is in use. Bundlemove may already be running. To use another one: PORT=${port + 1}`); process.exit(1);
  }
  const moves = await import('../src/moves.mjs'), off = await import('../src/stop.mjs'), refreshAll = () => (off.state()?.left.length ? off.stop() : Promise.resolve()).then(moves.refreshAll).catch(() => {});
  refreshAll(); setInterval(refreshAll, 36e5).unref();
  if (cmd !== 'demo') { (await import('../src/alert.mjs')).ring(); (await import('../src/bundler.mjs')).start(); } // what came in while it could not be sent
  const url = link(port, dashboardToken());
  console.log(`\n  Bundlemove is running on this computer.\n\n  Open:  ${url}\n  Stop:  Ctrl+C\n\n  To ask movers in your name, Bundlemove needs your permission once: TERMS.md\n`);
  if (!flag('no-open')) openBrowser(once(url, onceCode()));
}

const port = Number(process.env.PORT) || (cmd === 'demo' ? 5253 : 5252);
if (cmd === 'start') await start(port);
else if (cmd === 'owner') {
  // --host=hub.example.com opens the service to other people's apps under that name.
  const host = args.find((a) => a.startsWith('--host='))?.slice(7), far = args.find((a) => a.startsWith('--service='))?.slice(10);
  // --service=https://hub.example.com shows the requests of a service that runs on another computer.
  if (far !== undefined || flag('off')) {
    const { connect, disconnect } = await import('../src/remote.mjs');
    if (!far) { disconnect(); if (!flag('off')) console.log('The owner\'s side shows the requests on this computer again.'); }
    else try { console.log(`\n  This computer now shows the requests of ${far}. Give the service this setting:\n\n  BUNDLEMOVE_OWNER=${connect(far)}\n\n  It is not a password. The key itself stays encrypted on this computer.`); process.exit(0); }
    catch (e) { console.error(e.code === 'bad_hub' ? 'That address does not work. It has to start with https://' : 'That did not work.'); process.exit(1); }
  }
  const s = (await import('../src/settings.mjs')).saveSettings({ operator: !flag('off'), ...(host === undefined ? {} : { public_host: host, accept_briefs: !!host }) });
  if (host && s.public_host !== host.toLowerCase()) { console.error('That is not a host name. Example: --host=hub.example.com'); process.exit(1); }
  if (flag('off')) console.log('The owner\'s side is off.'); else await start(port);
}
else if (cmd === 'demo') {
  process.env.BUNDLEMOVE_HOME = process.env.BUNDLEMOVE_DEMO_HOME || path.join(home(), 'demo');
  await (await import('../src/demo.mjs')).seed();
  await start(port);
} else if (cmd === 'service') {
  const { saveSettings } = await import('../src/settings.mjs');
  try { const { hub_url } = saveSettings({ hub_url: args[0] || '' }); console.log(hub_url ? `Requests now go to ${hub_url}` : 'No service connected. Requests stay on this computer.'); }
  catch { console.error('That address does not work. It has to start with https://'); process.exitCode = 1; }
} else if (cmd === 'alert') {
  const alert = await import('../src/alert.mjs'), { remote, ask } = await import('../src/remote.mjs'), far = remote(), { posted } = await import('../src/messages.mjs'), opt = (n) => args.find((a) => a.startsWith(`--${n}=`))?.slice(n.length + 3);
  const lang = opt('lang') || 'en', [user, host] = args.filter((a) => !a.startsWith('--'));
  const WHY = { bad_email: 'That is not an email address.', bad_mailbox: 'Name the mail server too, for example smtp.example.com, and enter the password.', mail_password: 'The mail server did not accept the address or password.', mail_unreachable: 'The mail server cannot be reached over an encrypted connection (port 465).', mail_refused: 'The mail server refused the email.' };
  try {
    if (flag('off')) { if (far) await ask(far, 'DELETE', '/alert'); else alert.forgetMailbox(); console.log('No more emails about new moves. The stored password is deleted.'); }
    else if (flag('show')) { const m = posted(1, lang); console.log(`${m.subject}\n\n${m.body}`); }
    else if (!user) { const b = far ? await ask(far, 'GET', '/alert') : alert.mailbox(); console.log(b?.to ? `New moves are reported to ${b.to}.` : 'Emails about new moves are off. Turn them on with your address and mail server:\n  node bin/bundlemove.mjs alert you@example.com smtp.example.com'); }
    else {
      const { keyIsBare, key } = await import('../src/seal.mjs'); key();
      if (!far && keyIsBare()) { console.error('This computer has no key store, so the password would lie next to the data. Set BUNDLEMOVE_KEY first, see docs/hub.md.'); process.exit(1); }
      if (!process.stdin.isTTY) { console.error('Run this in a terminal window, so that the password stays hidden.'); process.exit(1); }
      const pass = await (await import('../scripts/seo/key.mjs')).askHidden(`Password of ${user} (nothing is shown): `);
      const box = alert.check({ user, host, pass, to: opt('to'), lang });
      // Stored only once it works. A service elsewhere sends the emails itself, so it gets the password, over HTTPS, and keeps it encrypted.
      if (far) await ask(far, 'PUT', '/alert', { body: box }); else { await alert.send(box, posted(1, lang)); alert.saveMailbox(box); }
      console.log(`It works. An example is on its way to ${box.to}. From now on every new move is reported there.`);
    }
  } catch (e) { console.error(WHY[e.code] || (e.code === 'stopped' ? 'Stopped.' : 'That did not work.'), 'Nothing was stored.'); process.exitCode = 1; }
} else if (cmd === 'mcp') {
  // For trying it out: the demo's data and invented movers.
  if (flag('demo')) Object.assign(process.env, { BUNDLEMOVE_HOME: process.env.BUNDLEMOVE_DEMO_HOME || path.join(home(), 'demo'), BUNDLEMOVE_DEMO: '1' });
  (await import('../src/mcp.mjs')).serve();
} else if (cmd === 'connect') {
  const j = (s) => JSON.stringify(s.replaceAll('\\', '/')); // works in every shell, JSON and TOML
  console.log(`Connect Bundlemove to your agent. Nothing is changed by this command; copy what you need.

Claude Code
  Opened in this folder it connects by itself (.mcp.json). For every folder, run:
  claude mcp add --scope user bundlemove -- node ${j(self)} mcp

Claude desktop
  Settings, Developer, Edit Config. Add this under "mcpServers", then restart Claude:
  "bundlemove": { "command": "node", "args": [${j(self)}, "mcp"] }

Cursor
  Opened in this folder it connects by itself (.cursor/mcp.json). For every folder, add the
  line above under "mcpServers" in ~/.cursor/mcp.json.

Codex (ChatGPT plan)
  Add this to ~/.codex/config.toml:
  [mcp_servers.bundlemove]
  command = "node"
  args = [${j(self)}, "mcp"]

Then say: "I need to move a sofa and six boxes from Berlin to Munich in mid-January."`);
} else {
  console.log(`bundlemove start     open the dashboard (default)
bundlemove demo      try it out; nothing leaves this computer
bundlemove owner     your side, if you run the service (--off hides it again,
                     --host=hub.example.com takes requests from others,
                     --service=https://hub.example.com shows those of a server)
bundlemove alert     an email to you for every new move, if you run the service
bundlemove service   choose where requests go: service https://hub.example.com
bundlemove connect   how to connect Claude, Cursor or Codex
bundlemove mcp       the MCP server your agent starts

Options: --no-open, PORT=5252, BUNDLEMOVE_HOME=/path/to/data`);
  if (!['help', '--help', '-h'].includes(cmd)) process.exitCode = 1;
}
