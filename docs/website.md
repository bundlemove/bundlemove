# The website

The source is in `site/`, the builder is `scripts/build-site.mjs`. `npm run site:view` builds it and shows it at http://localhost:5260.

| File | What is in it |
| --- | --- |
| `site/text.mjs` | Texts of the landing page, calculator and footer pages, German and English |
| `site/lang/*.mjs` | The same texts, guides and FAQ in Arabic, Spanish and French |
| `site/langs.mjs` | Addresses, number formats and small words of every language |
| `site/guides.mjs` | The guides, with sources and the date they were checked |
| `site/cities.json`, `site/cities.mjs` | Parking zone, bulky waste and low emission zone of German cities, each with its source and a quote, and the words for them |
| `site/posts.mjs` | The owner's own blog in five languages, the daily invitation and the words around the stories |
| `site/stories.mjs`, `site/films.js`, `site/films-more.js`, `site/film-parts.js` | The 52 stories in five languages, and the film for each of them in the same order, drawn by code: five scenes in `films.js`, three more in `films-more.js` |
| `site/film.js`, `site/journey.js`, `site/week.js` | Shows a film as dots, puts the story of the week with its subtitles on the page, and the clock that decides which one it is |
| `docs/images/story-*.webp`, `post-*.png` | One picture of each film, drawn by `npm run journey` |
| `docs/images/guide-*.png` | The pictures of the guides, drawn by `npm run pictures` |
| `site/config.mjs` | Address, imprint, address of the service |
| `site/map.js`, `site/trips.js` | The animated map and the moving list, and the trips simulated for each country |
| `site/calc.js`, `site/estimate.js` | The calculator, and the price formula. A test compares it with `site/guide-price.mjs`, which the pages are built with. The app has no prices of its own |
| `site/visitor.js`, `site/where.js` | The visitor's country and town, and the rules for it. `tests/where.test.mjs` goes through all 245 countries |
| `site/city.js` | The start page for that town: headings, prices from there, parking zone |
| `site/consent.js` | What the browser may remember, by category |
| `site/stats.js` | The Google tag (`tag` in `site/config.mjs`), loaded only after a yes to statistics |
| `site/ease.js`, `site/early.js` | The accessibility menu |
| `site/page.js`, `site/dates.js` | Language offer, checklist with the reader's own dates and a calendar file |
| `scripts/pdf.mjs` | Writes the checklist as a PDF from the same text, in every language but Arabic |
| `site/maps/` | 213 country outlines, made by `scripts/build-maps.mjs` from Natural Earth (public domain). The other 32 are small islands and city states with too few towns; they show no map |
| `world.json`, `places/` | Made by the builder: currencies and price levels, and the 3,000 largest towns of each country |
| `site/country.php` | Looks up country and town of an IP address on our own server |
| `site/ip/` | Country of each IP address, made by `scripts/build-ip.mjs` from DB-IP City Lite (CC BY 4.0) |
| `site/ip-city/` | The same with towns, 50 MB, not in the repository. Used instead of `site/ip/` when it is there |

## The visitor's town

The start page itself changes: headline, map, moving list, calculator, prices and the fee for a parking zone are those of the visitor's town. `site/visitor.js` finds it in this order:

1. The country or town they gave before, if they allowed the page to remember it.
2. The country of the computer's time zone, if the language of the browser belongs to the same country. The browser works that out alone.
   Otherwise the IP address decides between countries whose clocks show the same time. Windows calls the time in Doha "Riyadh" if its region is set to another country, and Kosovo shares the time zone of Serbia. If the clocks differ, the address belongs to a VPN or a network abroad, and the time zone decides.
3. The town `country.php` finds for the IP address, on our own server. It counts only if its country is the one found in step 2. The nearest of the 3,000 largest towns of the country is taken.

The town is a guess and often a neighbouring one, sometimes one far away: it can be the place where the internet provider connects its customers. The page shows no line about it. When it opens, the page asks the device for its location, and the browser asks the person first; there is no button for it. After a yes the device decides, after a no the order above. The coordinates never leave the page.

The device is more exact than an address. If it is sure to within a kilometre and the centre of a district lies closer than 1.3 km, the headline names it: "Kreuzberg, Berlin". Trips and prices start at that spot. Near a border the nearest place decides, also when it lies in the other country. Without a town within 30 km the page speaks of the country only. `site/parts.json` has about 5,000 districts in 103 countries, from GeoNames; `scripts/build-places.mjs` makes it and leaves out those whose town is unclear. In other places the page names the town.

A start town entered in the calculator counts as well. Another country can be chosen below the map. Without a town the page keeps its general text.

`robots.txt` keeps crawlers from `country.php`. Google would otherwise read the page for the town of its own computers. Their own clock is ignored as well: when `country.php` does not answer, the page keeps the example country of its language. Google reads every page with the clock of California, and the German page would otherwise show American trips and dollars. So search engines know the general start page only. For searches with a town in them there are the city pages.

The town arrives a moment after the page, so its place is kept free from the start (`.hold` in `site/site.css`), and `early.js` decides before the first drawing whether to offer another language. Fonts are asked for early, and one that comes late is not used on that page. Otherwise the page jumps, which Google counts against it. `tests/city.test.mjs` measures it.

DB-IP publishes a new table every month. Download the City Lite CSV from https://db-ip.com/db/download/ip-to-city-lite and run `node scripts/build-ip.mjs <file.csv.gz>`. The licence asks for the link to DB-IP in the footer. Try a place with `VISITOR_IP=134.95.19.1 npm run site:view`.

## City pages

`site/cities.json` has one line for each German city whose fee or deadline for a parking zone we could check. One function, `cityPage` in `scripts/build-site.mjs`, writes the page for every line in five languages: prices from there, fee and deadline, bulky waste, low emission zone, how to find a mover, cities nearby. `cityIndex` writes the table of all cities. To add a city, add a line.

- Every figure comes from the city, its waste service, the state portal or the Umweltbundesamt, with the address of the page and a quote from it. No quote, no figure. What we could not check is left out, and the page says "ask the city".
- Do not make a page for a city without such facts. Pages that differ only in the name of the town are against the rules of the search engines and help nobody.
- Fees change, often at the turn of the year. Check the quotes again and then change `CHECKED` in the builder.
- Wuppertal and Mannheim are missing: we found no page of the city that states its fee or deadline and that we could read.
- Distance, driving time, motorways and the cities on the way come from `site/roads.json`. After adding a city, run `node scripts/roads.mjs`; it asks only for the routes that are missing.

## Route pages

`site/routes.mjs` lists the routes with a page of their own. We chose the ones people search for most, such as "umzug berlin hamburg". Both directions share one page, because the facts are the same. `routePage` in `scripts/build-site.mjs` writes it in five languages.

- Prices are those of the calculator, and every page says so in the notice `est_p` above them: a rough estimate that can be wrong, and each mover sets its own price. A page with a new calculated price needs that notice; `tests/site.test.mjs` checks it. The app shows only what movers have named, so never write that it estimates or calculates a price. The road distance is a little different from the one in the calculator, and the page says so.
- Distances, times and cities on the way come from OpenStreetMap, routed by the public OSRM server. The licence (ODbL) asks for the credit in the sources of the page. `node scripts/roads.mjs --all` asks for everything again, one request a second.
- Both cities need a line in `site/cities.json`: the page compares their fees and deadlines.
- Do not add routes by the dozen. A page needs a route people look for.

## The blog

The blog is at `/journal/` (`/de/tagebuch/` and so on), because the folder `blog` on the server belongs to something else. It tells one real move, the owner's own, from Berlin to Cologne. Only the owner can say what happened: never invent an experience, a date or a number for it. Every price links to its page.

Every week has a story: a film of about 50 seconds, made of dots, with its eight sentences as subtitles. It begins again by itself as long as it is in view; a click stops it, and with reduced motion it is a still picture. The story changes by itself on Monday at midnight in Berlin, without an upload, and the sky and the invitation below it change every day. After 52 weeks it starts again. It stands on the blog, on the pages for Berlin and for the route from Berlin to Cologne, and on the start page for visitors whose town is Berlin. All 52 are on one page for each language (`/journal/moving-stories/`), with the words and a picture in the page itself. A page for each story would be thin, so there is none.

The stories are invented and the page says so. They show typical troubles of moving, never a real person, a company, a review or its words. Never present one as a customer's experience.

## Languages

English is at the main address, `/`, and is also the `x-default` for every language we don't have. German is at `/de/`, Spanish at `/es/`, French at `/fr/` and Arabic at `/ar/`. The pages of the five languages name each other with `hreflang`. The old addresses (`/en/...`, `/ratgeber/...` and others) are forwarded for good by `site/.htaccess`, in one step.

Each page starts with a finished example from one country: Britain, Germany, Spain, France or Egypt. Search engines read that. In the browser, map and calculator then change to the visitor's country. A visitor whose browser prefers another language gets a line at the top that offers it. We don't redirect: search engines would then miss the other versions.

After changing a German or English text, change it in `site/lang/` too and run `node scripts/check-lang.mjs`. It names every text that is missing or has other blanks or links. The tests also compare the numbers in the guides.

The dashboard has the same languages (`web/i18n.js`, `web/lang/`). Messages to movers are in the language of the mover's country, or in English.

## What the browser may remember

Without a yes, only the answer to the question is stored, with its date. Visitors choose by category: functions (country on the map, ticks and moving day of the checklist, closed language offer), display (accessibility menu) and statistics (Google Analytics and Mouseflow). After twelve months we ask again. Functions and display are in `localStorage` and are never sent. Use `remember` and `recall` from `consent.js` for anything new, give it a category there, and add it to `ck_cats` and the privacy notice in every language.

The Google tag and the Mouseflow snippet must not be pasted into the pages. They may load only after a yes, and the content security policy blocks inline scripts. `stats.js` loads both after a yes, Google with advertising refused; a no later deletes the cookies `_ga` and `mf_` and reloads the page. The policy allows Google's addresses for statistics only, and Mouseflow's. What visitors enter, and the part that shows their district, carry the classes `mf-masked mf-listen` (`HIDE` in `scripts/build-site.mjs`) and are hidden in recordings: give them to every new field. When a yes covers somebody new, raise `ROUND` in `site/consent.js`, so that everybody is asked again. Both exist only in a build for the address in `site/config.mjs`, so `npm run site:view` and copies of this repository send nothing. A tag for advertising, or any new tag in the Tag Manager, first needs its own category, a line in `ck_cats` and in the privacy notice in every language. Google's own check of the tag may report it as missing, because it does not answer the question.

## Rules for texts

- German uses "Sie". Spanish and French use the polite form.
- Headings are the questions people type into a search engine. The answer comes first, details after.
- Short sentences. No en or em dashes; write "bis", "nach", "to". `tests/site.test.mjs` checks this.
- Every price, deadline and rule has a source at the end of the page. Open the source again before you change `CHECKED`.
- No invented reviews, customers or numbers. The line above the moving list says that the trips are simulated. Keep it for as long as they are: invented requests shown as real ones would mislead people.

## Real requests on the map

Set `hub` in `site/config.mjs` to the address of the running service. The calculator then gets a request form (`site/request.js`), and each sender gets a page for their request (`site/mine.js`). Its address holds the secret behind the `#`, so it has no statistics and nothing is stored in the browser. Texts written as `[[before||after]]` switch over, and the terms of use appear. To try it all on this computer: `HUB=http://127.0.0.1:5252 npm run site`. The page then reads `/hub/v1/map`. It lists only people who ticked the box for it, with region (Germany) or town (elsewhere, from 50,000 people), whole cubic metres, the number of possible days and the stage. They carry the sign "Real", and their status is never animated.

## Before it goes online

1. Fill in `legal` in `site/config.mjs` and have the imprint and privacy notice checked. The workflow stops while something is missing. With a service (`hub`), it also asks for the representative in the EU, because the company is outside the EU.
2. Build the site with `node scripts/build-site.mjs --publish`. The result is in `_site/`. Nothing is published by a push alone.
3. Upload it as described below.
4. Register the domain in Google Search Console and Bing Webmaster Tools and submit `sitemap.xml`.

## Uploading to Hostinger

**The folder `public_html` of bundlemove.com also holds `hub`, a separate WordPress site (hub.bundlemove.com), and `blog`. Both must stay.**

- Compare the MCP badge (`mcp_badge` in `site/text.mjs` and `site/lang/`) with the listing at https://mcprush.com/to/bundlemove-mcp. The rating in it is text and does not change by itself
- Add the files from `_site/` to `public_html` and overwrite only files with the same name. In hPanel, use the File Manager. With the Hostinger connector for Claude, use an upload address and send the files one by one.
- Do not use anything that replaces the whole folder: a static site deploy from an archive, `hostinger up`, or Advanced, GIT with the folder `public_html`. It could delete `hub`.
- Pages that no longer exist in `_site/` stay online until someone deletes them by hand. Never delete `hub` or `blog` while doing so.
- Leave the email records of the domain (MX, SPF, DKIM, DMARC) as they are.
- Afterwards, open the start page, one page in each language and hub.bundlemove.com.
- Then run `npm run indexnow -- --yes`. It tells Bing and the other search engines of [IndexNow](https://www.indexnow.org) which public pages exist. Google does not take part; it reads the sitemap.

The workflow Website on GitHub (Actions, **Run workflow**) builds the same files into the branch `website`. Use that branch with Hostinger's GIT only for a website whose folder holds nothing else.

## What people search for

`npm run seo` compares our pages with the pages Google shows and the ones its AI Overview cites. See [search.md](search.md).
