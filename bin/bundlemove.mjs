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
const { ROOT } = await import('../src/core.mjs');

const openBrowser = (url) => {
  const [bin, a] = process.platform === 'win32' ? ['rundll32', ['url.dll,FileProtocolHandler', url]] : process.platform === 'darwin' ? ['open', [url]] : ['xdg-open', [url]];
  spawn(bin, a, { stdio: 'ignore', detached: true }).on('error', () => {}).unref();
};
const link = (port, token) => `http://127.0.0.1:${port}/${cmd === 'demo' && !flag('owner') ? '' : `#token=${token}`}`;
async function start(port) {
  const { createServer, listen, dashboardToken } = await import('../src/server.mjs');
  const { purge } = await import('../src/operate.mjs');
  purge(); setInterval(() => purge(), 864e5).unref();
  try { await listen(createServer({ open: cmd === 'demo' }), port); } catch (e) {
    if (e.code !== 'EADDRINUSE') throw e;
    // Already running? Then just open it again.
    const mine = await fetch(`http://127.0.0.1:${port}/api/catalog`, { headers: { authorization: `Bearer ${dashboardToken()}` } }).then((r) => r.ok, () => false);
    if (mine) { const url = link(port, dashboardToken()); console.log(`\n  Bundlemove is already running.\n\n  Open:  ${url}\n`); if (!flag('no-open')) openBrowser(url); return; }
    console.error(`Port ${port} is in use. Bundlemove may already be running. To use another one: PORT=${port + 1}`); process.exit(1);
  }
  const { refreshAll } = await import('../src/moves.mjs');
  refreshAll(); setInterval(refreshAll, 36e5).unref();
  const url = link(port, dashboardToken());
  console.log(`\n  Bundlemove is running on this computer.\n\n  Open:  ${url}\n  Stop:  Ctrl+C\n`);
  if (!flag('no-open')) openBrowser(url);
}

const port = Number(process.env.PORT) || (cmd === 'demo' ? 5253 : 5252);
if (cmd === 'start') await start(port);
else if (cmd === 'owner') {
  (await import('../src/settings.mjs')).saveSettings({ operator: !flag('off') });
  if (flag('off')) console.log('The owner\'s side is off.'); else await start(port);
}
else if (cmd === 'demo') {
  process.env.BUNDLEMOVE_HOME = process.env.BUNDLEMOVE_DEMO_HOME || path.join(ROOT, 'data', 'demo');
  await (await import('../src/demo.mjs')).seed();
  await start(port);
} else if (cmd === 'mcp') (await import('../src/mcp.mjs')).serve();
else if (cmd === 'connect') {
  const j = (s) => JSON.stringify(s.replaceAll('\\', '/')); // works in every shell, JSON and TOML
  console.log(`Connect Bundlemove to your agent. Nothing is changed by this command; copy what you need.

Claude Code
  Opened in this folder it connects by itself (.mcp.json). For every folder, run:
  claude mcp add --scope user bundlemove -- node ${j(self)} mcp

Claude desktop
  Settings, Developer, Edit Config. Add this under "mcpServers", then restart Claude:
  "bundlemove": { "command": "node", "args": [${j(self)}, "mcp"] }

Codex (ChatGPT plan)
  Add this to ~/.codex/config.toml:
  [mcp_servers.bundlemove]
  command = "node"
  args = [${j(self)}, "mcp"]

Then say: "I need to move a sofa and six boxes from Berlin to Munich in mid-January."`);
} else {
  console.log(`bundlemove start     open the dashboard (default)
bundlemove demo      try it out; nothing leaves this computer
bundlemove owner     your side, if you run the service (--off hides it again)
bundlemove connect   how to connect Claude or Codex
bundlemove mcp       the MCP server your agent starts

Options: --no-open, PORT=5252, BUNDLEMOVE_HOME=/path/to/data`);
  if (!['help', '--help', '-h'].includes(cmd)) process.exitCode = 1;
}
