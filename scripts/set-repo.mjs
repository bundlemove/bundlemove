// node scripts/set-repo.mjs owner/name: puts your GitHub address into every file that needs it.
import fs from 'node:fs';
const [owner, name] = (process.argv[2] || '').split('/');
if (!/^[\w-]+$/.test(owner || '') || !/^[\w.-]+$/.test(name || '')) { console.error('Usage: node scripts/set-repo.mjs owner/name'); process.exit(1); }
const now = /github\.com\/([\w-]+)\/([\w.-]+?)\.git/.exec(fs.readFileSync('package.json', 'utf8'));
for (const f of ['package.json', 'README.md', 'README.de.md', 'CITATION.cff', 'SECURITY.md', '.github/ISSUE_TEMPLATE/config.yml']) {
  const s = fs.readFileSync(f, 'utf8');
  fs.writeFileSync(f, s.replaceAll(`github.com/${now[1]}/${now[2]}`, `github.com/${owner}/${name}`).replaceAll(`${now[1].toLowerCase()}.github.io/${now[2]}`, `${owner.toLowerCase()}.github.io/${name}`).replaceAll(`${now[1]}.github.io/${now[2]}`, `${owner.toLowerCase()}.github.io/${name}`).replaceAll(`cd ${now[2]}\n`, `cd ${name}\n`));
}
console.log(`Set to ${owner}/${name}. Now run: npm run site`);
