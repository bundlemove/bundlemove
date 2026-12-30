// Writes the moving checklist as a PDF, from the same text as the page. Uses the fonts every PDF reader has,
// so there is nothing to embed. They cover Western European languages, not Arabic.
const W = '278 278 355 556 556 889 667 191 333 333 389 584 278 333 278 278 556 556 556 556 556 556 556 556 556 556 278 278 584 584 584 556 1015 667 667 722 722 667 611 778 722 278 500 667 556 833 722 778 667 778 722 667 611 722 667 944 667 667 611 278 278 278 469 556 333 556 556 500 556 556 278 556 556 222 222 500 222 833 556 556 556 556 333 500 278 556 500 722 500 500 500 334 260 334 584'.split(' ').map(Number);
const CP = { '€': 128, '‚': 130, '„': 132, '…': 133, '‘': 145, '’': 146, '“': 147, '”': 148, 'œ': 156, 'Œ': 140 };
const wide = (s, size, bold) => [...s].reduce((n, c) => n + (W[(c.normalize('NFD').charCodeAt(0)) - 32] ?? 611), 0) * size / 1000 * (bold ? 1.08 : 1);
const text = (s) => [...s.replace(/\u202f/g, '\u00a0')].map((c) => {
  const n = CP[c] ?? c.charCodeAt(0); if (n > 255) throw new Error(`The PDF font has no "${c}"`);
  return n > 126 || '()\\'.includes(c) ? `\\${n.toString(8).padStart(3, '0')}` : c;
}).join('');
const wrap = (s, size, max, bold) => s.split(' ').reduce((r, w) => { const t = r.at(-1) ? `${r.at(-1)} ${w}` : w; if (wide(t, size, bold) > max && r.at(-1)) r.push(w); else r[r.length - 1] = t; return r; }, ['']);

/** `parts`: [heading, [tasks]]. Two columns on A4, as many pages as it takes. */
export function checklistPdf({ lang, title, day, parts, foot, link }) {
  const X = [42, 308], COL = 245, TOP = 742, LOW = 58, pages = [[]];
  let col = 0, y = TOP;
  const put = (x, at, size, s, bold) => pages.at(-1).push(`BT /${bold ? 'B' : 'F'} ${size} Tf ${x} ${at.toFixed(1)} Td (${text(s)}) Tj ET`);
  const room = (h) => { if (y - h >= LOW) return; if (++col > 1) { pages.push([]); col = 0; } y = TOP; };
  for (const [head, tasks] of parts) {
    const rows = tasks.map((t) => wrap(t, 9.5, COL - 17)), name = wrap(head, 11.5, COL, true);
    room(name.length * 14 + 6 + rows[0].length * 11.5);
    for (const n of name) { put(X[col], y -= 12, 11.5, n, true); y -= 2; }
    y -= 4;
    for (const r of rows) {
      room(r.length * 11.5 + 4);
      pages.at(-1).push(`${X[col]} ${(y - 9.5).toFixed(1)} 8.5 8.5 re S`);
      for (const n of r) { put(X[col] + 17, y - 8.5, 9.5, n); y -= 11.5; }
      y -= 4;
    }
    y -= 9;
  }
  pages.forEach((p, i) => { p.unshift('0.8 w', `BT /B 19 Tf ${X[0]} 782 Td (${text(title)}) Tj ET`, `BT /F 10.5 Tf ${X[0]} 760 Td (${text(day)}) Tj ET`, `${(X[0] + wide(day, 10.5) + 6).toFixed(1)} 758 150 0 re S`); p.push(`BT /F 8.5 Tf ${X[0]} 34 Td (${text(foot)}) Tj ET`, `BT /F 8.5 Tf 535 34 Td (${i + 1}/${pages.length}) Tj ET`); });
  const obj = ['', '', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica/Encoding/WinAnsiEncoding>>', '<</Type/Font/Subtype/Type1/BaseFont/Helvetica-Bold/Encoding/WinAnsiEncoding>>', `<</Type/Annot/Subtype/Link/Rect[${X[0]} 28 500 46]/Border[0 0 0]/A<</S/URI/URI(${link})>>>>`], kids = [];
  for (const p of pages) { const s = p.join('\n'); obj.push(`<</Length ${s.length}>>\nstream\n${s}\nendstream`); obj.push(`<</Type/Page/Parent 2 0 R/MediaBox[0 0 595 842]/Resources<</Font<</F 3 0 R/B 4 0 R>>>>/Contents ${obj.length} 0 R/Annots[5 0 R]>>`); kids.push(`${obj.length} 0 R`); }
  obj[0] = `<</Type/Catalog/Pages 2 0 R/Lang(${lang})/ViewerPreferences<</DisplayDocTitle true>>>>`; obj[1] = `<</Type/Pages/Count ${kids.length}/Kids[${kids.join(' ')}]>>`;
  obj.push(`<</Title(${text(title)})/Author(Bundlemove)>>`);
  let out = '%PDF-1.4\n'; const at = obj.map((o, i) => { const n = out.length; out += `${i + 1} 0 obj\n${o}\nendobj\n`; return n; }), xref = out.length;
  out += `xref\n0 ${obj.length + 1}\n0000000000 65535 f \n${at.map((n) => `${String(n).padStart(10, '0')} 00000 n \n`).join('')}trailer\n<</Size ${obj.length + 1}/Root 1 0 R/Info ${obj.length} 0 R>>\nstartxref\n${xref}\n%%EOF\n`;
  return Buffer.from(out, 'latin1');
}
