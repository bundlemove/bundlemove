// The services: DataForSEO for the Google results, Jina for reading and comparing.
// Endpoints, models and prices were checked in the official documentation on 30 December 2026:
// https://docs.jina.ai, https://api.jina.ai/v1/models, https://docs.dataforseo.com, https://dataforseo.com/pricing
import crypto from 'node:crypto';
import fs from 'node:fs';
import path from 'node:path';
import { SeoError } from './keys.mjs';
import { bytes } from './text.mjs';

export const MODELS = { embed: 'jina-embeddings-v5-text-small', rerank: 'jina-reranker-v3.5' };
export const BASES = { serp: 'https://api.dataforseo.com', jina: 'https://api.jina.ai', reader: 'https://r.jina.ai', search: 'https://s.jina.ai' };
export const PRICE = {
  token: 0.05 / 1e6, // Jina: 0.05 US dollars per million tokens, all models used here and the Reader
  serp: 0.0083, // DataForSEO live result, AI Overview and two clicks on "People also ask". The highest price their pages name; we were charged 0.0043 to 0.0063
  readTokens: 25_000, // a longer page is refused by the Reader (X-Token-Budget)
  searchTokens: 20_000, // Jina search costs 10,000 tokens or more
};
/** DataForSEO: 2000 plus the number of the country in ISO 3166. */
export const COUNTRY = { DE: 2276, GB: 2826, US: 2840, ES: 2724, FR: 2250, EG: 2818, AU: 2036, SA: 2682 }, DIMENSIONS = 256;
const sha = (v) => crypto.createHash('sha256').update(JSON.stringify(v)).digest('hex');

/** Keeps the bill below the cap: the highest possible price is set aside before every call. */
export function budget(cap) {
  let spent = 0, held = 0;
  return {
    get spent() { return spent; },
    hold(max) {
      if (spent + held + max > cap + 1e-9) throw new SeoError('cap', `The limit of $${cap.toFixed(2)} is reached.`);
      held += max;
      // Without a known price, for example after a timeout, the full amount counts as spent.
      return (cost = max) => { held -= max; spent += Number.isFinite(cost) && cost >= 0 ? cost : max; };
    },
  };
}

/** Answers on disk, so that a second run costs nothing. The keys never get here. */
export function store(dir, { days = 30, fresh = false } = {}) {
  fs.mkdirSync(dir, { recursive: true });
  const write = (f, v) => { fs.writeFileSync(`${f}.tmp`, JSON.stringify(v)); fs.renameSync(`${f}.tmp`, f); };
  const read = (f) => { try { return JSON.parse(fs.readFileSync(f, 'utf8')); } catch { return null; } };
  const file = (kind, q) => path.join(dir, `${kind}-${sha(q).slice(0, 32)}.json`), vecFile = path.join(dir, 'vectors.json');
  const vectors = read(vecFile) || {}, seen = new Set(); let dirty = false;
  return {
    get(kind, q) { const f = file(kind, q), v = fresh && !seen.has(f) ? null : read(f); return v && Date.now() - v.at < days * 864e5 ? v.value : null; },
    put(kind, q, value) { const f = file(kind, q); seen.add(f); write(f, { at: Date.now(), value }); return value; },
    vector: (id) => vectors[id], keep(id, v) { vectors[id] = v; dirty = true; },
    save() { if (dirty) write(vecFile, vectors); dirty = false; },
  };
}

export function services({ keys, money, cache, bases = BASES, sleep = (ms) => new Promise((r) => setTimeout(r, ms)) }) {
  const jina = { authorization: `Bearer ${keys.JINA_API_KEY}`, 'content-type': 'application/json', accept: 'application/json' };
  const WAIT = [2, 10, 30, 60];

  /** One call with retries. `judge` reads the answer: { cost, again } or { cost, value }. */
  async function call(name, url, init, max, judge, timeout = 90_000) {
    for (let n = 0; ; n++) {
      const settle = money.hold(max);
      let res, body = null;
      try {
        res = await fetch(url, { method: 'POST', redirect: 'error', signal: AbortSignal.timeout(timeout), ...init });
        const text = await res.text();
        try { body = JSON.parse(text); } catch { /* judged by the status below */ }
      } catch { settle(); res = null; }
      let wait = WAIT[n];
      if (res) {
        const out = res.ok && body ? judge(body) : { cost: 0 };
        settle(out.cost);
        if ('value' in out) return out.value;
        if (out.fatal) throw new SeoError(out.fatal, out.message);
        if (res.status === 401) throw new SeoError('key', `${name} did not accept the key. Enter it again with: npm run seo:key`);
        if (res.status === 402) throw new SeoError('funds', `The ${name} account has no credit left.`);
        if (!out.again && res.status !== 429 && res.status < 500 && !res.ok) throw new SeoError('refused', `${name} refused the request (${res.status}).`);
        const after = Number(res.headers.get('retry-after'));
        if (after > 0) wait = Math.min(after, 120);
      }
      if (n >= WAIT.length - 1) throw new SeoError('busy', `${name} did not answer after ${n + 1} attempts.`);
      await sleep(wait * 1000);
    }
  }
  const tokens = (body) => body?.usage?.total_tokens ?? body?.data?.usage?.tokens ?? body?.meta?.usage?.tokens;
  const costOf = (body) => { const t = tokens(body); return Number.isFinite(t) ? t * PRICE.token : undefined; };

  /** What Google shows for a question in one country. */
  async function serp(question, lang, country = 'DE') {
    const google = Boolean(keys.DATAFORSEO_LOGIN && keys.DATAFORSEO_PASSWORD), id = { google, question, lang, ...(country === 'DE' ? {} : { country }) };
    const known = cache.get('serp', id); if (known) return known;
    if (!google) return cache.put('serp', id, await jinaSearch(question, lang, country));
    const task = [{ keyword: question, location_code: COUNTRY[country], language_code: lang, device: 'desktop', load_async_ai_overview: true, people_also_ask_click_depth: 2 }];
    const items = await call('DataForSEO', `${bases.serp}/v3/serp/google/organic/live/advanced`, {
      headers: { authorization: `Basic ${Buffer.from(`${keys.DATAFORSEO_LOGIN}:${keys.DATAFORSEO_PASSWORD}`).toString('base64')}`, 'content-type': 'application/json' }, body: JSON.stringify(task),
    }, PRICE.serp, (body) => {
      const t = body.tasks?.[0], code = t?.status_code ?? body.status_code, cost = body.cost;
      if ([20000, 40106].includes(code)) return { cost, value: t.result?.[0]?.items || [] };
      if (code === 40102) return { cost, value: [] };
      if ([40100, 40104, 40207].includes(code)) return { cost, fatal: 'key', message: `DataForSEO did not accept the login (${code}).` };
      if ([40200, 40201, 40203, 40210].includes(code)) return { cost, fatal: 'funds', message: `DataForSEO needs credit or has paused the account (${code}).` };
      if ([40101, 40103, 40202, 40209].includes(code) || code >= 50000) return { cost, again: true };
      return { cost, fatal: 'refused', message: `DataForSEO refused the request (${code}).` };
    }, 240_000);
    const ai = items.filter((i) => i.type === 'ai_overview');
    return cache.put('serp', id, {
      source: 'Google', ai: ai.length > 0,
      organic: items.filter((i) => i.type === 'organic' && i.url).map((i) => ({ rank: i.rank_group, url: i.url, title: i.title })),
      cited: [...new Set(ai.flatMap((i) => [...(i.references || []), ...(i.items || []).flatMap((x) => x.references || [])]).map((r) => r.url).filter(Boolean))],
      asked: [...new Set(items.filter((i) => i.type === 'people_also_ask').flatMap((i) => i.items || []).map((q) => q.title).filter(Boolean))],
    });
  }
  /** Without DataForSEO: search results from Jina. They have no AI Overview and no "People also ask". */
  const jinaSearch = (question, lang, country) => call('Jina Search', `${bases.search}/`, { headers: { ...jina, 'x-respond-with': 'no-content' }, body: JSON.stringify({ q: question, gl: country, hl: lang }) },
    PRICE.searchTokens * PRICE.token, (body) => ({ cost: costOf(body), value: { source: 'Jina Search', ai: false, cited: [], asked: [], organic: (Array.isArray(body.data) ? body.data : []).filter((r) => r.url).map((r, i) => ({ rank: i + 1, url: r.url, title: r.title })) } }));

  /** A public page as text, or the reason why there is none. */
  async function read(url) {
    const known = cache.get('page', url); if (known) return known;
    try {
      return cache.put('page', url, await call('Jina Reader', `${bases.reader}/`, {
        headers: { ...jina, 'x-retain-images': 'none', 'x-md-link-style': 'discarded', 'x-token-budget': String(PRICE.readTokens), 'x-timeout': '30' }, body: JSON.stringify({ url }),
      }, PRICE.readTokens * PRICE.token, (body) => {
        const d = body.data || {}, text = String(d.content || ''), cost = costOf(body);
        // A page can answer with a robot check or an error, and the Reader still reports success.
        if (d.httpStatus >= 400 || /returned error [45]\d\d/i.test(d.warning || '') || (text.length < 3000 && /security verification|verify(ing)? (that )?you are (not a bot|human)|enable javascript|JavaScript ist deaktiviert|access denied|captcha/i.test(`${d.title} ${text}`))) return { cost, value: { failed: 'does not let robots read it' } };
        return { cost, value: text.trim().length < 300 ? { failed: 'has almost no text' } : { text } };
      }));
    } catch (e) {
      if (!(e instanceof SeoError) || ['key', 'funds', 'cap'].includes(e.code)) throw e;
      return e.code === 'refused' ? cache.put('page', url, { failed: 'could not be read or is too long' }) : { failed: 'did not answer' };
    }
  }

  /** Vectors for texts. `task` is retrieval.query or retrieval.passage. */
  async function embed(texts, task) {
    const id = (t) => sha([MODELS.embed, DIMENSIONS, task, t]).slice(0, 32), missing = [...new Set(texts)].filter((t) => !cache.vector(id(t)));
    while (missing.length) {
      const batch = []; let size = 0;
      while (missing.length && batch.length < 64 && (!batch.length || size + bytes(missing[0]) < 60_000)) { size += bytes(missing[0]); batch.push(missing.shift()); }
      const data = await call('Jina Embeddings', `${bases.jina}/v1/embeddings`, { headers: jina, body: JSON.stringify({ model: MODELS.embed, task, dimensions: DIMENSIONS, normalized: true, truncate: true, input: batch }) },
        (size + batch.length * 32) * PRICE.token, (body) => (Array.isArray(body.data) && body.data.length === batch.length ? { cost: costOf(body), value: body.data } : { cost: costOf(body), again: true }));
      for (const d of data) cache.keep(id(batch[d.index]), d.embedding.map((x) => Math.round(x * 1e4) / 1e4));
    }
    return texts.map((t) => cache.vector(id(t)));
  }
  /** Scores in the order of `documents`. The model compares them with each other, so only scores of one call belong together. */
  async function rerank(query, documents) {
    const q = { model: MODELS.rerank, query, documents, return_documents: false }, known = cache.get('rank', q); if (known) return known;
    const max = (documents.reduce((n, d) => n + bytes(d) + 32, 0) + bytes(query) * (documents.length + 1)) * PRICE.token;
    return cache.put('rank', q, await call('Jina Reranker', `${bases.jina}/v1/rerank`, { headers: jina, body: JSON.stringify(q) }, max, (body) => {
      if (!Array.isArray(body.results) || body.results.length !== documents.length) return { cost: costOf(body), again: true };
      const out = []; for (const r of body.results) out[r.index] = r.relevance_score;
      return { cost: costOf(body), value: out };
    }));
  }
  return { serp, read, embed, rerank };
}
