// Invented data for trying things out and for the screenshots.
import { addDays, localDay, newMoveId } from './core.mjs';
import { saveSettings } from './settings.mjs';
import { understand } from './dictation.mjs';
import { putPrivate } from './vault.mjs';
import { createMove, send, listMoves, refresh } from './moves.mjs';
import { toBrief, cleanMove } from './move.mjs';
import { run, one, now } from './db.mjs';
import * as ops from './operate.mjs';

const e = (area, floor, building, lift, carry_m = 10) => ({ area, floor, building, lift, carry_m });
/** Makes a sent move look as if it went out earlier, for a move that is closer now. */
function backdate(id, sent, date) {
  for (const t of ['moves', 'briefs']) { const r = one(`SELECT data FROM ${t} WHERE id=?`, id), v = JSON.parse(r.data); run(`UPDATE ${t} SET data=? WHERE id=?`, JSON.stringify({ ...v, date_from: date, date_to: addDays(date, 1) }), id); }
  run('UPDATE moves SET sent=? WHERE id=?', `${sent}T10:00:00.000Z`, id); run('UPDATE briefs SET created=? WHERE id=?', `${sent}T10:00:00.000Z`, id);
}
export async function seed() {
  if (listMoves().length) return;
  const d = (n) => addDays(localDay(), n), consent = { share: true, broker: true };
  saveSettings({ operator: true });
  const dictated = understand('Ich heiße Mia Beispiel. Ich habe ein Sofa, einen Schreibtisch, zwei Stühle und zehn Kartons in Berlin, dritter Stock ohne Aufzug im Hinterhaus. Es geht nach München, erster Stock mit kleinem Aufzug. Bitte den Schreibtisch abbauen.');
  const mine = createMove({ ...dictated.move, date_from: d(17), date_to: d(21) });
  putPrivate(mine.id, { ...dictated.private, from_plz: '10437', to_plz: '80331' });
  await send(mine.id, { via: 'self', consent });
  createMove({ from: e('201', 2, 'front', 'medium'), to: e('506', null, '', 'unknown'), items: [{ id: 'bicycle', qty: 2 }, { id: 'bookcase', qty: 1 }], boxes: 6, date_from: d(30), date_to: d(33) });

  // One of your own that has run into the 14-day notice.
  const late = createMove({ from: e('701', 1, 'front', 'none'), to: e('791', 0, 'house', 'none'), items: [{ id: 'desk', qty: 1 }, { id: 'bookcase', qty: 2 }], boxes: 4, date_from: d(16), date_to: d(17) });
  await send(late.id, { via: 'self', consent });
  backdate(late.id, d(-9), d(12));

  const others = [
    [e('043', 2, 'front', 'medium'), e('904', 0, 'house', 'none', 20), d(18), d(23), [{ id: 'wardrobe_s', qty: 1 }, { id: 'washer', qty: 1 }], 6, 'open'],
    [e('101', 4, 'side', 'none', 30), e('850', 2, 'front', 'small'), d(15), d(20), [{ id: 'bed', qty: 1 }, { id: 'mattress', qty: 1 }, { id: 'drawers', qty: 1 }], 8, 'open'],
    [e('200', 1, 'front', 'large'), e('101', 3, 'back', 'none'), d(9), d(13), [{ id: 'armchair', qty: 2 }, { id: 'coffee_table', qty: 1 }], 4, 'open'],
    [e('240', 0, 'house', 'none'), e('144', 1, 'front', 'none'), d(10), d(14), [{ id: 'bicycle', qty: 1 }, { id: 'desk', qty: 1 }, { id: 'office_chair', qty: 1 }], 5, 'open'],
    [e('506', 2, 'front', 'medium'), e('601', 5, 'front', 'large'), d(6), d(10), [{ id: 'sofa2', qty: 1 }, { id: 'tv_stand', qty: 1 }, { id: 'plant', qty: 3 }], 7, 'pair'],
    [e('401', 1, 'front', 'small'), e('681', 2, 'back', 'none'), d(5), d(9), [{ id: 'dining_table', qty: 1 }, { id: 'dining_chair', qty: 4 }], 0, 'pair'],
    [e('281', 3, 'front', 'small'), e('301', 1, 'front', 'none'), d(38), d(44), [{ id: 'sofa3', qty: 1 }], 12, 'open'],
    [e('441', 2, 'front', 'none'), e('481', 0, 'front', 'none'), d(24), d(27), [{ id: 'washer', qty: 1 }, { id: 'desk', qty: 1 }], 3, 'done'],
  ];
  const pair = [], solo = [];
  for (const [from, to, date_from, date_to, items, boxes, kind] of others) {
    const id = newMoveId();
    run('INSERT INTO briefs (id,source,status,key_hash,data,offer,created) VALUES (?,?,?,?,?,?,?)', id, 'hub', 'open', null, JSON.stringify(toBrief(id, cleanMove({ from, to, date_from, date_to, items, boxes }))), null, now());
    run('UPDATE briefs SET created=? WHERE id=?', `${d(-12)}T10:00:00.000Z`, id);
    if (kind === 'pair') pair.push(id);
    if (kind === 'done') solo.push(id);
    if (kind === 'open' && date_from === d(9)) run('UPDATE briefs SET notice_seen=? WHERE id=?', now(), id);
  }
  const m = [['Musterspedition Rhein', '50667', 'Köln', 24, 1, 1], ['Beispiel Umzüge Köln', '50823', 'Köln', 18, 1, 1], ['Main Transporte Demo', '60311', 'Frankfurt', 12, 0, 1], ['Spree Umzüge Demo', '10115', 'Berlin', 30, 1, 1], ['Isar Möbeltransport Demo', '80331', 'München', 20, 1, 1], ['Kleintransporte Muster', '04109', 'Leipzig', 9, 0, 0]]
    .map(([name, area, city, capacity, licensed, insured], i) => ops.saveMover({ name, area, city, capacity, licensed, insured, email: `anfrage${i + 1}@example.com` }));
  const b = ops.createBundle(pair);
  ops.askMovers(b, m.slice(0, 3));
  const msgs = ops.messages().filter((x) => x.bundle_id === b);
  for (const x of msgs.slice(1)) { ops.moveMessage(x.id, { status: 'approved' }); ops.moveMessage(x.id, { status: 'sent' }); }
  ops.addQuote(b, { mover_id: m[0], euros: 420, day: d(8), insured: true });
  ops.addQuote(b, { mover_id: m[1], euros: 465, day: d(7), insured: true });
  const c = ops.createBundle(solo);
  ops.addQuote(c, { mover_id: m[1], euros: 190, day: d(25), insured: true });
  ops.chooseQuote(ops.bundle(c).quotes[0].id); ops.answerOffer(solo[0], true);
  await refresh(mine.id); await refresh(late.id);
}
