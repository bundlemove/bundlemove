# Contributing

Thank you for helping. Issues and pull requests are welcome in German or English.

1. Fork, clone and run `npm run demo`. There is nothing to install besides [Node.js](https://nodejs.org) 22.13 or newer.
2. Make one change per pull request, and add a test if behaviour changes. For something large, open an issue first.
3. Run `npm test`. Changed the look? Run `npm run screenshots` too. It needs Chrome.

[AGENTS.md](AGENTS.md) lists the rules for the code, for people and for agents. The most important one: personal details never leave the person's computer. [The architecture](docs/architecture.md) shows which file does what.

## Good places to start

- **Sentences the app misunderstands.** Add yours to `tests/understand.test.mjs`, then the rule to `src/dictation.mjs`.
- **Missing furniture.** Add it to `reference/catalog.json` with a typical volume in m³, and its name to `web/lang/ar.js`, `es.js` and `fr.js`.
- **Translations.** A sentence sounds odd in your language? The dashboard's texts are in `web/i18n.js` (English, German) and `web/lang/` (Arabic, Spanish, French).
- **Prices.** Real quotes, without names, help to improve `reference/pricing.json`.

Not a programmer? The [form for wrong or missing entries](https://github.com/bundlemove/bundlemove/issues/new?template=data.yml) is enough.

## Texts

Every text in the dashboard exists in all five languages, and the tests check it. If you can't write one of them, say so in the pull request. The questions, answers and prices in both READMEs come from `docs/content.mjs`; change them there and run `npm run site`.

## Please don't

- Put real names, addresses or quotes with company names in issues, tests or pictures. Use invented people and `example.com`.
- Report a weakness in a public issue. See [SECURITY.md](SECURITY.md).

Bundlemove is under the [PolyForm Noncommercial License 1.0.0](LICENSE). By contributing you confirm that the work is yours, and you allow the owner of Bundlemove to publish it under this license and to use it in the Bundlemove service, which may be commercial. Everyone here follows the [code of conduct](CODE_OF_CONDUCT.md).
