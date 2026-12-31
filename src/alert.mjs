// Tells the owner of a service by email that somebody posted a move. Off until
// `bundlemove alert` is run. The email is written from the anonymous request, so
// it cannot hold a name or an address. The free note of the sender stays out too.
import fs from 'node:fs';
import net from 'node:net';
import os from 'node:os';
import path from 'node:path';
import tls from 'node:tls';
import crypto from 'node:crypto';
import { AppError, ensureHome, home } from './core.mjs';
import { all, one, run, now } from './db.mjs';
import { settings } from './settings.mjs';
import { seal, unseal } from './seal.mjs';
import { posted } from './messages.mjs';
import { toBrief } from './move.mjs';

const file = () => path.join(home(), 'alert.json');
const ADDRESS = /^[^\s@,;<>"]+@[a-z0-9.-]+\.[a-z]{2,}$/i, HOST = /^([a-z0-9.-]+)(?::(\d{2,5}))?$/i;

/** The mailbox that sends, with its password. The whole file is encrypted. */
export function mailbox() {
  let s; try { s = fs.readFileSync(file(), 'utf8'); } catch { return null; }
  return JSON.parse(unseal(s));
}
export function check({ user, host, pass, to = user, lang = 'en' }) {
  const [, name, port] = HOST.exec(host || '') || [];
  if (!ADDRESS.test(user || '') || !ADDRESS.test(to || '')) throw new AppError('bad_email');
  if (!name || !pass || /[\r\n\0]/.test(pass)) throw new AppError('bad_mailbox');
  return { user, to, host: name.toLowerCase(), port: Number(port) || 465, pass, lang };
}
/** From now on. Moves that are already there have been seen in the dashboard. */
export function saveMailbox(box) {
  ensureHome(); fs.writeFileSync(file(), seal(JSON.stringify(box)), { mode: 0o600 });
  run('UPDATE briefs SET alerted=? WHERE alerted IS NULL', now());
}
export function forgetMailbox() { fs.rmSync(file(), { force: true }); }

// ---- sending
/** Header text outside ASCII goes in pieces of at most 75 characters (RFC 2047). */
const word = (s) => (/^[\x20-\x7e]*$/.test(s) ? s : (s.match(/.{1,14}/gsu) || []).map((p) => `=?UTF-8?B?${Buffer.from(p).toString('base64')}?=`).join('\r\n '));
export const letter = (box, { subject, body }) => [`From: Bundlemove <${box.user}>`, `To: <${box.to}>`, `Subject: ${word(subject.replace(/[\r\n]+/g, ' '))}`, `Date: ${new Date().toUTCString().replace('GMT', '+0000')}`,
  `Message-ID: <${crypto.randomUUID()}@${box.user.split('@')[1]}>`, 'Auto-Submitted: auto-generated', 'MIME-Version: 1.0', 'Content-Type: text/plain; charset=utf-8', 'Content-Transfer-Encoding: base64', '',
  Buffer.from(body.replace(/\r?\n/g, '\r\n')).toString('base64').replace(/.{76}/g, '$&\r\n'), ''].join('\r\n');

/** One email over an encrypted connection. Only a mail program on this very computer may be reached without encryption. */
export function send(box, mail, wait = 20_000) {
  const here = ['127.0.0.1', 'localhost'].includes(box.host), b64 = (s) => Buffer.from(s).toString('base64');
  // What to say, and which answer allows the next step.
  const steps = [[null, 220], [`EHLO ${os.hostname().replace(/[^a-z0-9.-]/gi, '') || 'localhost'}`, 250], ['AUTH LOGIN', 334], [b64(box.user), 334], [b64(box.pass), 235],
    [`MAIL FROM:<${box.user}>`, 250], [`RCPT TO:<${box.to}>`, 250], ['DATA', 354], [`${letter(box, mail)}\r\n.`, 250]];
  return new Promise((ok, bad) => {
    const sock = here ? net.connect(box.port, box.host) : tls.connect({ port: box.port, host: box.host, servername: box.host, minVersion: 'TLSv1.2' });
    let at = 0, text = '', over = false;
    const end = (e) => { if (over) return; over = true; if (e?.code === 'mail_unreachable' && at === steps.length - 1) e.late = true; // the text is out, only the receipt is missing
      clearTimeout(clock); if (e) { sock.destroy(); bad(e); } else { sock.end('QUIT\r\n'); ok(); } };
    const clock = setTimeout(() => end(new AppError('mail_unreachable', 502)), wait);
    sock.setEncoding('utf8');
    sock.on('error', () => end(new AppError('mail_unreachable', 502))).on('close', () => end(new AppError('mail_unreachable', 502)));
    sock.on('data', (d) => {
      text += d;
      // An answer may have several lines; the last one has a space after the number.
      const m = /^(?:\d{3}-.*\r?\n)*(\d{3})(?: .*)?\r?\n$/.exec(text); if (!m || over) return;
      text = '';
      // The server's own words are never passed on: they could repeat what was sent.
      if (Number(m[1]) !== steps[at][1]) return end(Object.assign(new AppError(at === 3 || at === 4 ? 'mail_password' : 'mail_refused', 502), at === 6 ? { about: Number(m[1]) >= 550 ? 'gone' : 'later' } : {}));
      if (++at === steps.length) return end();
      sock.write(`${steps[at][0]}\r\n`);
    });
  });
}

// ---- new moves
const MOST = 20, GAP = 60_000, AGAIN = 300_000;
/** One email for everything new. What could not be sent stays new. */
export async function tell(box = mailbox()) {
  if (!box) return 0;
  const rows = all('SELECT id,data,created FROM briefs WHERE alerted IS NULL ORDER BY created LIMIT ?', MOST); if (!rows.length) return 0;
  await send(box, posted(rows.map((r) => ({ ...JSON.parse(r.data), sent: r.created })), box.lang));
  for (const r of rows) run('UPDATE briefs SET alerted=? WHERE id=?', now(), r.id);
  return rows.length;
}
let timer = null, last = 0;
/** Called for every new request. At most one email a minute; after a failure it tries again in five. */
export function ring(wait = 500) {
  if (timer || !settings().accept_briefs || !fs.existsSync(file())) return;
  timer = setTimeout(async () => {
    timer = null; last = Date.now();
    try { await tell(); } catch (e) { console.error(`The email about a new move was not sent (${e instanceof AppError ? e.code : 'broken'}). Trying again in five minutes.`); return ring(AGAIN); }
    if (one('SELECT count(*) n FROM briefs WHERE alerted IS NULL').n) ring();
  }, Math.max(wait, last + GAP - Date.now()));
  timer.unref();
}

/** An invented move, to see what the email looks like. */
export function example(today = new Date()) {
  const d = (n) => new Date(today.getTime() + n * 864e5).toISOString().slice(0, 10);
  return { ...toBrief('BM-7K2M-Q4XT', { from: { area: '104', floor: 3, lift: 'none' }, to: { area: '803', floor: 1, lift: 'small' }, date_from: d(26), date_to: d(30), items: [{ id: 'sofa3', qty: 1 }, { id: 'bed', qty: 1 }, { id: 'desk', qty: 1 }], boxes: 6 }), sent: today.toISOString() };
}
