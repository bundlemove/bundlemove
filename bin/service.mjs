#!/usr/bin/env node
// The public service without a dashboard, for a server or a web hosting plan that runs Node.js. It answers only
// /hub/v1/ and takes its settings from the environment. How to set it up is in docs/hub.md.
const [major, minor] = process.versions.node.split('.').map(Number);
if (major < 22 || (major === 22 && minor < 13)) { console.error(`Bundlemove needs Node.js 22.13 or newer. This is ${process.versions.node}.`); process.exit(1); }
const warn = process.emitWarning;
process.emitWarning = (w, ...a) => (String(w).includes('SQLite') ? undefined : warn.call(process, w, ...a));

const host = String(process.env.BUNDLEMOVE_HOST || '').toLowerCase();
if (!/^[a-z0-9-]+(\.[a-z0-9-]+)*$/.test(host)) { console.error('Set BUNDLEMOVE_HOST to the public host name, for example hub.example.com.'); process.exit(1); }
if (!process.env.BUNDLEMOVE_KEY && !process.env.BUNDLEMOVE_KEY_FILE) { console.error('Set BUNDLEMOVE_KEY_FILE to a file outside the website and outside the data folder. It is made at the first start.'); process.exit(1); }
if (process.env.BUNDLEMOVE_OWNER && !/^[0-9a-f]{64}$/.test(process.env.BUNDLEMOVE_OWNER)) { console.error('BUNDLEMOVE_OWNER must be the 64 characters that "bundlemove owner --service=..." printed.'); process.exit(1); }

const { key } = await import('../src/seal.mjs');
try { key(); } catch (e) { console.error(e.code === 'no_key' ? 'There is data but no key for it. Put the key file back. Nothing was changed.' : `The key cannot be read or made (${e.code || 'broken'}).`); process.exit(1); }
const { saveSettings } = await import('../src/settings.mjs');
saveSettings({ operator: true, accept_briefs: true, public_host: host });
const { createServer, listen } = await import('../src/server.mjs'), { purge } = await import('../src/operate.mjs'), { ring } = await import('../src/alert.mjs');
purge(); setInterval(() => purge(), 864e5).unref();
await listen(createServer({ hubOnly: true }), Number(process.env.PORT) || 5252);
ring(); // what came in while it could not be reported
(await import('../src/bundler.mjs')).start();
console.log(`Bundlemove takes requests for ${host}.`);
