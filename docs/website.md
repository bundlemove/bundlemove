# The website

The source is in `site/`, the builder is `scripts/build-site.mjs`. `npm run site:view` builds it and shows it at http://localhost:5260.

| File | What is in it |
| --- | --- |
| `site/text.mjs` | Texts of the landing page, calculator and footer pages, German and English |
| `site/guides.mjs` | The guides, with sources and the date they were checked |
| `site/config.mjs` | Address, imprint, address of the service |
| `site/map.js` | The animated map |
| `site/maps/` | 159 country outlines, made by `scripts/build-maps.mjs` from Natural Earth (public domain) |

| `site/country.php` | Finds the visitor's country for the map |
| `site/ip/` | Which country each IP address was given to, made by `scripts/build-ip.mjs` from the public lists of the five address registries. Renew it a few times a year |

## The visitor's country

`country.php` runs on our own web server and compares the visitor's IP address with `site/ip/`. It stores nothing and asks no outside service. If it finds no country, the browser's time zone decides. It names the country only, and it can be wrong behind a VPN or a company network, so visitors can change it.

## Rules for texts

- German uses "Sie". Every page exists in both languages.
- Headings are the questions people type into a search engine. The answer comes first, details after.
- Short sentences. No en or em dashes; write "bis", "nach", "to". `tests/site.test.mjs` checks this.
- Every price, deadline and rule has a source at the end of the page. Open the source again before you change `CHECKED`.
- No invented reviews, customers or numbers. Trips on the map that nobody requested are marked "Beispiel" or "Example".

## Real requests on the map

Set `hub` in `site/config.mjs` to the address of the running service. The page then reads `/hub/v1/map`. It lists only people who ticked the box for it, with two digits of the postal code, whole cubic metres, the number of possible days and the stage.

## Before it goes online

1. Fill in `legal` in `site/config.mjs` and have the imprint and privacy notice checked. The workflow stops while something is missing.
2. Every push to `main` builds the site into the branch `website`. In Hostinger's hPanel, open the website, then Advanced, GIT. Connect GitHub, choose the branch `website` and the folder `public_html`. Hostinger replaces what is in that folder. Point the domain at this website.
3. Register the domain in Google Search Console and Bing Webmaster Tools and submit `sitemap.xml`.
