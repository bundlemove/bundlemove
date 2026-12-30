# Bundlemove, for AI agents

Bundlemove is a local app for small shared furniture transports, in every country a van can drive in.

## If the person wants to move something

1. Use the `bundlemove` MCP tools. Pass their words to `start_move` as they said them.
2. Ask only what `still_to_ask` lists, one or two questions at a time, in their language. Add answers with `update_move`.
3. Give the estimate as an estimate. Never call it a price or an offer.
4. Do not ask for a name, phone number, email or street. They enter those in the dashboard later.
5. When the move is complete, give them the dashboard link. Sending and accepting are theirs to do. If the dashboard isn't running, start `npm start` in the background.

Without the MCP tools, start the dashboard with `npm start`. `npm run demo` is for trying things out.

## If you change the code

- Node.js 22.13 or newer, no dependencies, no build step. Run `npm test` before you finish.
- Personal details belong in `src/vault.mjs` only. `src/hub.mjs` and `src/mcp.mjs` must never read them. `tests/privacy.test.mjs` checks this; do not loosen it.
- Everything stored is encrypted. Write contents with `seal(?)` in the SQL (`src/db.mjs`); a new column with contents belongs in `tests/seal.test.mjs`.
- `toBrief` in `src/move.mjs` decides what leaves the computer. A new field there needs a reason, a line in `docs/privacy.md` and `docs/datenschutz.md`, and a place in the preview in `web/app.js`.
- Other people's requests belong to the owner's side only. New API paths for them go into `OWNER_ONLY` in `src/server.mjs`, and nothing in the app may switch that side on.
- Countries, currencies, units and towns come from `src/places.mjs` and `reference/countries.json`; never write one into a text or a condition. Germany alone has postal regions and checked prices. Other prices are always marked as rough.
- Every text the person sees exists in English and German, in `web/i18n.js` or `src/messages.mjs`, and in Arabic, Spanish and French, in `web/lang/` and `site/lang/`. German uses "Sie". `node scripts/check-lang.mjs` names what is missing.
- The page has a strict content security policy: no inline styles or scripts in `web/`.
- The questions, answers and prices in both READMEs come from `docs/content.mjs`. Change them there and run `npm run site`.
- The website is in `site/` and built by `scripts/build-site.mjs`; `npm run site:view` shows it. Rules for its texts are in `docs/website.md`.
- Use only invented people and `example.com` addresses in tests, demo data and pictures.
- Never commit `data/`.
