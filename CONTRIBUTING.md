# Contributing

Thank you for helping. Issues and pull requests are welcome in German or English.

1. Fork, clone and run `npm run demo`. There is nothing to install.
2. Make one change per pull request, and add a test if behaviour changes.
3. Run `npm test`. Changed the look? Run `npm run screenshots` too.

[AGENTS.md](AGENTS.md) lists the rules for the code. The most important one: personal details never leave the person's computer.

Good places to start:

- Sentences the dictation misunderstands. Add yours to `tests/understand.test.mjs`.
- Furniture missing from `reference/catalog.json`, with a typical volume in m³.
- Real quotes, without names, to improve `reference/pricing.json`.

Please don't put real names, addresses or quotes with company names in issues. By contributing you agree that your work is published under the AGPL-3.0.
