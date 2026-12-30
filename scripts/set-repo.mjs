// node scripts/set-repo.mjs owner/name: puts your GitHub address into every file that needs it.
// Without a name it changes nothing. Both print the commands for the repository's own settings; you run them yourself.
import fs from 'node:fs';
const pkg = JSON.parse(fs.readFileSync('package.json', 'utf8')), now = /github\.com\/([\w-]+)\/([\w.-]+?)\.git/.exec(pkg.repository.url);
const [owner, name] = process.argv[2] ? process.argv[2].split('/') : now.slice(1);
if (!/^[\w-]+$/.test(owner || '') || !/^[\w.-]+$/.test(name || '')) { console.error('Usage: node scripts/set-repo.mjs owner/name'); process.exit(1); }
const docs = fs.readdirSync('docs').filter((f) => f.endsWith('.md')).map((f) => `docs/${f}`);
if (process.argv[2]) for (const f of ['package.json', 'README.md', 'README.de.md', 'CITATION.cff', 'SECURITY.md', 'CONTRIBUTING.md', '.github/ISSUE_TEMPLATE/config.yml', ...docs]) {
  const s = fs.readFileSync(f, 'utf8');
  fs.writeFileSync(f, s.replaceAll(`github.com/${now[1]}/${now[2]}`, `github.com/${owner}/${name}`).replaceAll(`${now[1].toLowerCase()}.github.io/${now[2]}`, `${owner.toLowerCase()}.github.io/${name}`).replaceAll(`${now[1]}.github.io/${now[2]}`, `${owner.toLowerCase()}.github.io/${name}`).replaceAll(`cd ${now[2]}\n`, `cd ${name}\n`));
}
if (process.argv[2]) console.log(`Set to ${owner}/${name}. Now run: npm run site\n`);
// GitHub allows 350 characters and 20 topics. Both come from package.json, so they are kept in one place.
if (pkg.description.length > 350 || pkg.keywords.length > 20) console.error('Too long for GitHub: at most 350 characters and 20 keywords in package.json.');
console.log(`Once the repository exists, these commands set what people see and find on GitHub (needs the gh command line tool):

gh repo edit ${owner}/${name} --description "${pkg.description}" --homepage "${pkg.homepage}"
gh repo edit ${owner}/${name} --add-topic ${pkg.keywords.join(',')}
gh api -X PUT repos/${owner}/${name}/private-vulnerability-reporting`);
