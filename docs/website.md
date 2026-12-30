# The website

The source is in `site/`, the builder is `scripts/build-site.mjs`. `npm run site:view` builds it and shows it at http://localhost:5260.

| File | What is in it |
| --- | --- |
| `site/text.mjs` | Texts of the landing page, calculator and footer pages, German and English |
| `site/lang/*.mjs` | The same texts, guides and FAQ in Arabic, Spanish and French |
| `site/langs.mjs` | Addresses, number formats and small words of every language |
| `site/guides.mjs` | The guides, with sources and the date they were checked |
| `site/config.mjs` | Address, imprint, address of the service |
| `site/map.js` | The animated map and the moving list |
| `site/consent.js` | What the browser may remember, by category |
| `site/ease.js`, `site/early.js` | The accessibility menu |
| `site/page.js` | Language offer, calculator, checklist |
| `site/maps/` | 159 country outlines, made by `scripts/build-maps.mjs` from Natural Earth (public domain) |
| `site/country.php` | Finds the visitor's country for the map |
| `site/ip/` | Which country each IP address was given to, made by `scripts/build-ip.mjs` from the public lists of the five address registries. Renew it a few times a year |

## The visitor's country

`country.php` runs on our own web server and compares the visitor's IP address with `site/ip/`. It stores nothing and asks no outside service. If it finds no country, the browser's time zone decides. It names the country only, and it can be wrong behind a VPN or a company network, so visitors can change it.

## Languages

Every page exists in German, English, Arabic, Spanish and French, each at its own address, linked with `hreflang`. A visitor whose browser prefers another language gets a line at the top that offers it. We don't redirect: search engines would then miss the other versions.

After changing a German or English text, change it in `site/lang/` too and run `node scripts/check-lang.mjs`. It names every text that is missing or has other blanks or links. The tests also compare the numbers in the guides.

The dashboard has the same languages (`web/i18n.js`, `web/lang/`). Messages to movers stay in German, or English if the person uses English.

## What the browser may remember

Without a yes, only the answer to the question is stored, with its date. Visitors choose by category: functions (country on the map, ticks of the checklist, closed language offer) and display (accessibility menu). After twelve months we ask again. Everything is in `localStorage`; nothing is sent. Use `remember` and `recall` from `consent.js` for anything new, give it a category there, and add it to `ck_cats` and the privacy notice in every language. Statistics and advertising are listed as not used. If you ever add statistics, they need a switch of their own that is off by default.

## Rules for texts

- German uses "Sie". Spanish and French use the polite form.
- Headings are the questions people type into a search engine. The answer comes first, details after.
- Short sentences. No en or em dashes; write "bis", "nach", "to". `tests/site.test.mjs` checks this.
- Every price, deadline and rule has a source at the end of the page. Open the source again before you change `CHECKED`.
- No invented reviews, customers or numbers. The line above the moving list says that the trips are simulated. Keep it for as long as they are: invented requests shown as real ones would mislead people (section 5 UWG).

## Real requests on the map

Set `hub` in `site/config.mjs` to the address of the running service. The page then reads `/hub/v1/map`. It lists only people who ticked the box for it, with two digits of the postal code, whole cubic metres, the number of possible days and the stage. They carry the sign "Real", and their status is never animated.

## Before it goes online

1. Fill in `legal` in `site/config.mjs` and have the imprint and privacy notice checked. The workflow stops while something is missing. With a service (`hub`), it also asks for the representative in the EU (Art. 27 GDPR, Art. 13 DSA), because the company is outside the EU.
2. On GitHub, Actions, Website, **Run workflow** builds the site into the branch `website`. Nothing is published by a push alone. In Hostinger's hPanel, open the website, then Advanced, GIT. Connect GitHub, choose the branch `website` and the folder `public_html`. Hostinger replaces what is in that folder. Point the domain at this website.
3. Register the domain in Google Search Console and Bing Webmaster Tools and submit `sitemap.xml`.

## What people search for

`npm run seo` compares our pages with the pages Google shows and the ones its AI Overview cites. See [search.md](search.md).
