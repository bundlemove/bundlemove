// npm run seo:key: asks for the keys in the terminal. Nothing you type is shown.
import { pathToFileURL } from 'node:url';
import { NAMES, saveKeys, SeoError, status } from './keys.mjs';

/** Reads one line without showing it. */
export function askHidden(label, input = process.stdin, output = process.stdout) {
  return new Promise((ok, bad) => {
    let text = '';
    const end = (fn, v) => { input.off('data', on); input.setRawMode(false); input.pause(); output.write('\n'); fn(v); };
    const on = (chunk) => {
      // Pasting adds marks around the text, and arrow keys send sequences. Neither belongs to a key.
      for (const c of String(chunk).replace(/\x1b\[[0-9;?]*[~A-Za-z]/g, '')) {
        if (c === '\r' || c === '\n') { output.write(text.trim() ? ` ${text.trim().length} characters received` : ''); return end(ok, text.trim()); }
        if (c === '\x03' || c === '\x04') return end(bad, new SeoError('stopped', 'Stopped. Nothing was stored.'));
        if (c === '\x7f' || c === '\b') text = text.slice(0, -1);
        else if (c >= ' ') text += c;
      }
    };
    output.write(label);
    input.setRawMode(true); input.setEncoding('utf8'); input.on('data', on); input.resume();
  });
}

async function main() {
  if (process.argv.includes('--status')) { for (const [n, s] of status()) console.log(`${n}: ${s}`); return; }
  if (process.argv.includes('--delete')) { saveKeys(Object.fromEntries(NAMES.map((n) => [n, null]))); console.log('The stored keys are deleted.'); return; }
  if (!process.stdin.isTTY) throw new SeoError('tty', 'Run this in a terminal window, so that the key stays hidden. Or set the environment variables JINA_API_KEY, DATAFORSEO_LOGIN and DATAFORSEO_PASSWORD.');
  console.log('Paste each key and press Enter. Paste it once: nothing is shown until you press Enter.\nPress Enter alone to skip a line and keep what is stored.\n');
  const values = {
    JINA_API_KEY: await askHidden('Jina API key: '),
    DATAFORSEO_LOGIN: await askHidden('DataForSEO API login (optional): '),
    DATAFORSEO_PASSWORD: await askHidden('DataForSEO API password (optional): '),
  };
  const given = Object.fromEntries(Object.entries(values).filter(([, v]) => v));
  if (!Object.keys(given).length) { console.log('Nothing entered, nothing changed.'); return; }
  saveKeys(given);
  console.log(`Stored, encrypted: ${Object.keys(given).join(', ')}.\nNext: npm run seo -- --dry-run`);
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) main().catch((e) => { console.error(e instanceof SeoError ? e.message : 'That did not work. Nothing was stored.'); process.exitCode = 1; });
