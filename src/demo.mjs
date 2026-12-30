// Invented requests from other people, for the owner's side of the demo and the
// screenshots. The customer's side starts empty, as it does for everyone.
import { addDays, localDay, newMoveId } from './core.mjs';
import { saveSettings } from './settings.mjs';
import { toBrief, cleanMove } from './move.mjs';
import { run, one, now } from './db.mjs';
import * as ops from './operate.mjs';

const e = (area, floor, building, lift, carry_m = 10) => ({ area, floor, building, lift, carry_m });
export async function seed() {
  if (one('SELECT 1 FROM briefs')) return;
  const d = (n) => addDays(localDay(), n);
  saveSettings({ operator: true });

  const others = [
    [e('104', 3, 'back', 'none'), e('803', 1, 'front', 'small'), d(17), d(21), [{ id: 'sofa3', qty: 1 }, { id: 'desk', qty: 1 }, { id: 'dining_chair', qty: 2 }], 10, 'open'],
    [e('701', 1, 'front', 'none'), e('791', 0, 'house', 'none'), d(12), d(13), [{ id: 'desk', qty: 1 }, { id: 'bookcase', qty: 2 }], 4, 'open'],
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
    run('INSERT INTO briefs (id,source,status,key_hash,data,offer,created) VALUES (?,?,?,?,seal(?),?,?)', id, 'hub', 'open', null, JSON.stringify(toBrief(id, cleanMove({ from, to, date_from, date_to, items, boxes }))), null, now());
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
}
