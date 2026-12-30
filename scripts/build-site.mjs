// npm run site: refreshes the FAQ and prices in both READMEs and writes the website to _site/.
// REPO=owner/name sets the address; the GitHub workflow does this by itself.
import fs from 'node:fs';
import path from 'node:path';
import { faq, prices, VOLUMES } from '../docs/content.mjs';

const ROOT = path.resolve(import.meta.dirname, '..'), OUT = path.join(ROOT, '_site');
const read = (f) => fs.readFileSync(path.join(ROOT, f), 'utf8');
const REPO = process.env.REPO || /github\.com\/([\w-]+\/[\w.-]+?)\.git/.exec(read('package.json'))[1];
const [owner, name] = REPO.split('/');
const SITE = process.env.SITE || `https://${owner.toLowerCase()}.github.io/${name}/`, GH = `https://github.com/${REPO}`;
const eur = (l, c) => (l === 'de' ? (c.low === c.high ? `${c.low} €` : `${c.low}–${c.high} €`) : c.low === c.high ? `€${c.low}` : `€${c.low}–${c.high}`);
const city = (l, n) => (l === 'en' && { München: 'Munich', Köln: 'Cologne' }[n]) || n;
const trip = (l, p) => (p.a === p.b ? (l === 'de' ? `Innerhalb von ${p.a}` : `Within ${p.a}`) : `${city(l, p.a)} – ${city(l, p.b)}`);

// ---- READMEs
const block = (s, key, body) => { const re = new RegExp(`(<!-- ${key} -->\\n)[\\s\\S]*?\\n?(<!-- /${key} -->)`); if (!re.test(s)) throw new Error(`No ${key} block`); return s.replace(re, (_, a, b) => `${a}${body}\n${b}`); };
for (const [l, f] of [['en', 'README.md'], ['de', 'README.de.md']]) {
  let s = read(f).replace(/\r\n/g, '\n');
  s = block(s, 'faq', faq[l].map(([q, a]) => `### ${q}\n\n${a}`).join('\n\n'));
  s = block(s, 'prices', [`| ${l === 'de' ? 'Strecke' : 'Route'} | ${VOLUMES.map((v) => `${v} m³`).join(' | ')} |`, `| --- | ${VOLUMES.map(() => '---').join(' | ')} |`, ...prices.map((p) => `| ${trip(l, p)} | ${p.cells.map((c) => eur(l, c)).join(' | ')} |`)].join('\n'));
  fs.writeFileSync(path.join(ROOT, f), s);
}

// ---- website
const T = {
  de: { path: '', lang: 'de', other: 'en/', title: 'Beiladung in Deutschland: Möbeltransport teilen | Bundlemove', desc: 'Kostenlose Open-Source-App für Beiladungen in Deutschland. Transport eintragen, Transporter teilen, Kosten teilen. Name und Adresse bleiben auf Ihrem Computer.',
    h1: 'Nur ein paar Möbel? Teilen Sie sich den Transporter.', lead: 'Bundlemove findet andere, die in dieselbe Richtung müssen, und teilt den Preis der Fahrt fair auf. Kostenlos, Open Source und nur für Deutschland.', cta: 'Auf GitHub ansehen', cta2: 'So starten Sie', switch: 'English',
    steps: 'So funktioniert es', st: [['Füllen Sie das Formular aus', 'Tragen Sie ein, was wohin soll und wann. Danach sehen Sie Volumen und geschätzten Preis.', 'check'], ['Prüfen Sie, was geteilt wird', 'Links steht, was auf Ihrem Computer bleibt. Rechts steht alles, was Bundlemove und Transporteure sehen.', 'privacy'], ['Teilen Sie sich den Transporter', 'Passende Ladungen kommen in ein Bündel. Transporteure nennen einen Preis für alle, und Sie sehen Ihren Anteil. Erst wenn alle zugesagt haben, schicken Sie dem Transporteur selbst Ihre Adresse.', 'offer'], ['Sie wissen rechtzeitig Bescheid', 'Gibt es 14 Tage vor dem Termin noch kein Angebot, sagt es Ihnen die App, solange noch Zeit zum Planen ist.', 'notice']],
    price: 'Was kostet eine Beiladung?', pn: 'Richtwerte für den Anteil an einem geteilten Transporter. Geschätzt nach Volumen und Strecke, kein Angebot.', route: 'Strecke', faq: 'Häufige Fragen', start: 'In zwei Minuten ausprobieren', sn: 'Sie brauchen Node.js 22.13 oder neuer. In der Demo verlässt nichts Ihren Computer.', foot: 'Bundlemove vermittelt und ist kein Transportunternehmen. Freie Software unter AGPL-3.0.', alt: 'Bundlemove-Startseite mit den eigenen Transporten, Platzbedarf und Preisschätzung' },
  en: { path: 'en/', lang: 'en', other: '', title: 'Moving app for Germany: share a van (Beiladung) | Bundlemove', desc: 'Free, open-source moving app for shared furniture transport in Germany. Enter your move, share a van, split the cost. Your name and address stay on your computer.',
    h1: 'Moving a few things? Share the van.', lead: 'Bundlemove finds others who need to go the same way and splits the price of the trip fairly. Free, open source and made for Germany.', cta: 'See it on GitHub', cta2: 'Get started', switch: 'Deutsch',
    steps: 'How it works', st: [['Fill in your move', 'Enter what goes where, and when. Then you see the volume and a price estimate.', 'check'], ['Check what is shared', 'On the left is what stays on your computer. On the right is everything Bundlemove and movers see.', 'privacy'], ['Share the van', 'Loads that fit together go into one bundle. Movers name one price for all, and you see your share. Once everyone has accepted, you send the mover your address yourself.', 'offer'], ['Know in good time', 'If there is no offer 14 days before your move, the app tells you while there is still time to plan.', 'notice']],
    price: 'What does a shared transport cost?', pn: 'Guide figures for your share of a van, estimated from volume and distance. Not an offer.', route: 'Route', faq: 'Questions and answers', start: 'Try it in two minutes', sn: 'You need Node.js 22.13 or newer. In the demo, nothing leaves your computer.', foot: 'Bundlemove introduces people and movers. It is not a moving company. Free software under AGPL-3.0.', alt: 'Bundlemove start page with your moves, the space they take and a price estimate' },
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/"/g, '&quot;');
const CMD = [`git clone ${GH}.git`, `cd ${name}`, 'npm run demo'];
const size = (f) => { const b = fs.readFileSync(path.join(ROOT, 'docs/images', f)); return `width="${b.readUInt32BE(16)}" height="${b.readUInt32BE(20)}"`; };
const pic = (l, n, alt, lazy) => `<picture><source media="(prefers-color-scheme:dark)" srcset="${SITE}images/${n}-${l}-dark.png"><img src="${SITE}images/${n}-${l}-light.png" alt="${esc(alt)}" ${size(`${n}-${l}-light.png`)}${lazy ? ' loading="lazy"' : ' fetchpriority="high"'}></picture>`;
const CSS = `:root{color-scheme:light dark;--bg:#f5faff;--ink:#1b1230;--soft:#5d5873;--line:#d9d3e4;--card:#fff;--link:#b3431a}@media(prefers-color-scheme:dark){:root{--bg:#130d1e;--ink:#f3eefb;--soft:#b3a9c7;--line:#362a4c;--card:#1e162d;--link:#ffa884}}*{box-sizing:border-box}body{margin:0;background:var(--bg);color:var(--ink);font:18px/1.6 system-ui,"Segoe UI",Roboto,sans-serif}img{max-width:100%;height:auto;display:block}a{color:var(--link)}.in{max-width:1080px;margin:auto;padding:0 22px}header{background:#401966;color:#fff;padding-bottom:210px}.top{display:flex;align-items:center;justify-content:space-between;padding:18px 0}.top a{color:#fff;text-decoration:none;font-weight:600}.brand{display:flex;align-items:center;gap:10px;font-size:1.2rem}.brand img{width:44px}h1{font-size:clamp(2.1rem,1.3rem + 3.6vw,3.7rem);line-height:1.08;letter-spacing:-.03em;margin:54px 0 18px;max-width:17ch;text-wrap:balance}.lead{font-size:1.18rem;max-width:56ch;color:#e4d8f3;margin:0 0 28px}.btn{display:inline-block;background:#ff8552;color:#2a0f45;font-weight:650;text-decoration:none;border-radius:12px;padding:12px 22px;margin:0 10px 10px 0}.btn.o{background:none;color:#fff;box-shadow:inset 0 0 0 1px #ffffff80}.hero{margin-top:-190px}h2{font-size:clamp(1.6rem,1.2rem + 1.5vw,2.2rem);line-height:1.2;letter-spacing:-.02em;margin:84px 0 24px}.step{display:grid;grid-template-columns:5fr 8fr;gap:34px;align-items:center;margin:0 0 34px}.step h3{font-size:1.35rem;line-height:1.3;margin:0 0 8px}.step p{margin:0;color:var(--soft)}table{border-collapse:collapse;width:100%;font-variant-numeric:tabular-nums}th,td{text-align:left;padding:12px 12px 12px 0;border-top:1px solid var(--line);white-space:nowrap}thead th{border:0;color:var(--soft);font-weight:600}.t{overflow-x:auto}.soft{color:var(--soft)}.q{border-top:1px solid var(--line);padding:22px 0}.q h3{margin:0 0 6px;font-size:1.12rem}.q p{margin:0;max-width:72ch}pre{background:#1b1230;color:#f3eefb;border-radius:14px;padding:20px;overflow-x:auto;font-size:.95rem}footer{border-top:1px solid var(--line);margin-top:90px;padding:26px 0 50px;color:var(--soft);font-size:.95rem}@media(max-width:760px){.step{grid-template-columns:1fr;gap:12px}header{padding-bottom:110px}.hero{margin-top:-100px}}`;
function page(l) {
  const t = T[l], url = SITE + t.path;
  const ld = { '@context': 'https://schema.org', '@graph': [
    { '@type': 'SoftwareApplication', name: 'Bundlemove', description: t.desc, applicationCategory: 'UtilitiesApplication', operatingSystem: 'Windows, macOS, Linux', inLanguage: ['de', 'en'], url, downloadUrl: GH, license: 'https://www.gnu.org/licenses/agpl-3.0.html', isAccessibleForFree: true, offers: { '@type': 'Offer', price: '0', priceCurrency: 'EUR' }, areaServed: { '@type': 'Country', name: 'Germany' }, image: `${SITE}images/social-${l}.png`, sameAs: GH },
    { '@type': 'HowTo', name: t.steps, inLanguage: l, step: t.st.map(([n, x, img], i) => ({ '@type': 'HowToStep', position: i + 1, name: n, text: x, image: `${SITE}images/${img}-${l}-light.png` })) },
    { '@type': 'FAQPage', inLanguage: l, mainEntity: faq[l].map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })) }] };
  return `<!doctype html>
<html lang="${l}"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>${esc(t.title)}</title><meta name="description" content="${esc(t.desc)}"><link rel="canonical" href="${url}"><link rel="alternate" hreflang="de" href="${SITE}"><link rel="alternate" hreflang="en" href="${SITE}en/"><link rel="alternate" hreflang="x-default" href="${SITE}en/"><link rel="icon" href="${SITE}logo.svg" type="image/svg+xml"><meta property="og:type" content="website"><meta property="og:site_name" content="Bundlemove"><meta property="og:title" content="${esc(t.title)}"><meta property="og:description" content="${esc(t.desc)}"><meta property="og:url" content="${url}"><meta property="og:locale" content="${l === 'de' ? 'de_DE' : 'en_GB'}"><meta property="og:image" content="${SITE}images/social-${l}.png"><meta name="twitter:card" content="summary_large_image"><style>${CSS}</style><script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script></head>
<body><header><div class="in"><div class="top"><a class="brand" href="${url}"><img src="${SITE}logo.svg" alt="" width="44" height="33">Bundlemove</a><a href="${SITE}${t.other}" lang="${l === 'de' ? 'en' : 'de'}">${t.switch}</a></div><h1>${t.h1}</h1><p class="lead">${t.lead}</p><a class="btn" href="${GH}">${t.cta}</a><a class="btn o" href="#start">${t.cta2}</a></div></header>
<main class="in"><div class="hero">${pic(l, 'today', t.alt)}</div>
<h2>${t.steps}</h2>${t.st.map(([h, p, i]) => `<section class="step"><div><h3>${h}</h3><p>${p}</p></div>${pic(l, i, h, true)}</section>`).join('')}
<h2>${t.price}</h2><div class="t"><table><thead><tr><th>${t.route}</th>${VOLUMES.map((v) => `<th>${v} m³</th>`).join('')}</tr></thead><tbody>${prices.map((p) => `<tr><th scope="row">${trip(l, p)}</th>${p.cells.map((c) => `<td>${eur(l, c)}</td>`).join('')}</tr>`).join('')}</tbody></table></div><p class="soft">${t.pn}</p>
<h2 id="start">${t.start}</h2><p>${t.sn}</p><pre><code>${CMD.join('\n')}</code></pre>
<h2>${t.faq}</h2>${faq[l].map(([q, a]) => `<section class="q"><h3>${q}</h3><p>${a}</p></section>`).join('')}</main>
<footer><div class="in">${t.foot} <a href="${GH}">GitHub</a></div></footer></body></html>`;
}
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(path.join(OUT, 'en'), { recursive: true });
fs.cpSync(path.join(ROOT, 'docs/images'), path.join(OUT, 'images'), { recursive: true });
fs.copyFileSync(path.join(ROOT, 'web/logo.svg'), path.join(OUT, 'logo.svg'));
const out = (f, s) => fs.writeFileSync(path.join(OUT, f), s);
out('index.html', page('de')); out('en/index.html', page('en'));
out('robots.txt', `User-agent: *\nAllow: /\n\nSitemap: ${SITE}sitemap.xml\n`);
out('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:xhtml="http://www.w3.org/1999/xhtml">${['', 'en/'].map((p) => `<url><loc>${SITE}${p}</loc><xhtml:link rel="alternate" hreflang="de" href="${SITE}"/><xhtml:link rel="alternate" hreflang="en" href="${SITE}en/"/></url>`).join('')}</urlset>\n`);
const raw = `https://raw.githubusercontent.com/${REPO}/main`;
out('llms.txt', `# Bundlemove\n\n> ${T.en.desc}\n\nBundlemove runs on the user's own computer (Node.js 22.13+, no other dependencies). It covers transports within Germany only. It introduces people and movers and is not a moving company. Prices it shows are estimates.\n\n## Docs\n\n- [README, English](${raw}/README.md): what it does, setup, questions and answers\n- [README, German](${raw}/README.de.md): the same in German\n- [Privacy](${raw}/docs/privacy.md): what stays local and what is shared\n- [Architecture](${raw}/docs/architecture.md): parts, files and API\n- [Running a hub](${raw}/docs/hub.md): hosting the service that bundles loads\n- [Agent guide](${raw}/AGENTS.md): using and changing Bundlemove with an AI agent\n\n## Optional\n\n- [Everything in one file](${SITE}llms-full.txt)\n`);
out('llms-full.txt', ['README.md', 'README.de.md', 'docs/privacy.md', 'docs/datenschutz.md', 'docs/architecture.md', 'docs/hub.md'].map(read).join('\n\n---\n\n').replace(/<!--[\s\S]*?-->\n?/g, ''));
out('.nojekyll', '');
console.log(`Website for ${REPO} in _site/`);
