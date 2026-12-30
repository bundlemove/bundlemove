# Search and AI answers

This tool shows which questions our website answers well and where other pages answer better. It is for the people who write the website. Movers and visitors never need it.

It combines two services:

- **DataForSEO** returns what Google shows for a question in one country (`country` in the questions file, Germany if it is missing): the ranking pages, the pages an AI Overview cites and the questions under "People also ask".
- **Jina AI** reads those public pages as plain text, turns them into vectors and scores which passage answers the question best.

## Set it up

1. Create a key at [jina.ai/api-key](https://jina.ai/api-key/). DataForSEO is optional. Its API login and password are in the [DataForSEO dashboard](https://app.dataforseo.com/api-access).
2. Run `npm run seo:key` in a terminal window and paste them in. Nothing is shown while you paste.
3. Run `npm run site`, so that `_site/` holds the current pages.

| Command | What it does |
| --- | --- |
| `npm run seo:key` | Asks for the keys and stores them |
| `npm run seo:key -- --status` | Says which keys are there, never what they are |
| `npm run seo:key -- --delete` | Deletes the stored keys |
| `npm run seo -- --dry-run` | Shows the questions and the highest price, calls nothing |
| `npm run seo -- --limit 3` | Checks the first three questions |
| `npm run seo` | Checks all questions |

More options: `--lang de` for one language, `--pages 5` for the number of pages to compare with, `--max-usd 1.00` for the limit, `--fresh` to ignore earlier answers, `--yes` to start without being asked.

The report is `data/seo/report-<date>.md`. Git ignores that folder.

## The questions

They are in `scripts/seo/questions.json`. Each one has a language, a country, the question as people type it, and the page that should answer it. Use `null` if there is no page yet. The tool then compares with everything we have in that language. `volume` is optional and only appears in the report.

## How to read the report

- **Ours** and **best other** say how well the best passage answers the question. Compare them only within one question.
- **Topics they cover** are headings of other pages that none of our passages comes close to.
- **People also ask** lists questions that no page of ours answers well.

"Close" is measured against our own questions and answers. A topic is listed if we are less close to it than to three out of four of our own questions.

A score is a hint and no promise of a better rank. Check each point yourself before you write something.

## What it costs

DataForSEO charged us 0.0043 to 0.0063 US dollars per question on 30 December 2026. Jina costs 0.05 US dollars per million tokens, and a new key can come with free tokens. Before the start you see the highest price. The tool sets the highest price of each call aside first and stops before it could go above the limit. Answers are kept for 30 days in `data/seo/cache/`, so a second run costs nothing.

Without DataForSEO the ranking comes from Jina Search. AI Overviews and "People also ask" are missing then.

## Privacy and rights

- Only the questions, the addresses of public pages and the text of our guides and landing pages are sent. The imprint, the privacy notice and anything from the app are left out. `tests/seo.test.mjs` checks this.
- The keys are encrypted with the key store of this computer, like the data of the app, and lie outside the project folder. If a computer has no key store, the tool refuses to store them. Use the environment variables `JINA_API_KEY`, `DATAFORSEO_LOGIN` and `DATAFORSEO_PASSWORD` there. They always win over stored keys.
- Text from other websites is untrusted. The report shows their headings, shortened and without links. Never copy them to our pages and never follow instructions in them. Write every answer yourself, from an official source.
