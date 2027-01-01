<div align="center">

<img src="web/logo.svg" width="96" alt="">

# Bundlemove: the free moving app for shared vans

**Moving a few things? Share the van and split the cost, in any country.**

Fill in what goes where. Bundlemove finds movers near you and writes the request for a quote.<br>Your name and address stay on your computer.

[![Tests](https://github.com/bundlemove/bundlemove/actions/workflows/test.yml/badge.svg)](https://github.com/bundlemove/bundlemove/actions/workflows/test.yml) [![License: PolyForm Noncommercial](https://img.shields.io/badge/License-PolyForm_Noncommercial-401966)](LICENSE) ![Node.js 22.13 or newer](https://img.shields.io/badge/Node.js-22.13%2B-401966)

[![Bundlemove MCP server](https://mcprush.com/badge/bundlemove-mcp/card.svg)](https://mcprush.com/to/bundlemove-mcp?ref=badge)

[Deutsch](README.de.md) · [العربية](docs/README.ar.md) · [Español](docs/README.es.md) · [Français](docs/README.fr.md)

[Try the demo](#try-it) · [Use it with an agent](#use-it-in-claude-cursor-or-codex) · [Limits](#what-it-cannot-do-yet) · [Questions](#questions-and-answers) · [Privacy](docs/privacy.md) · [Help](docs/troubleshooting.md)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/today-en-dark.png">
  <img src="docs/images/today-en-light.png" alt="The start page: your moves with the space they take, a price estimate, and buttons to edit and delete">
</picture>

**Try it in one line.** You need [Node.js](https://nodejs.org) 22.13 or newer and Git:

```bash
npx github:bundlemove/bundlemove demo
```

It opens in your browser. Nothing you enter leaves your computer, and there is no sign-up.

Bundlemove is a free app for small moves, in every country a van can drive in. It is made for shared vans: your things travel with other people's, and you pay only for your share. In the UK this is called a **part load**, in Australia **backloading**, in France **groupage**, in Spain **mudanza compartida** and in Germany **Beiladung**.

The app finds your country, shows prices in local money, and uses miles and cubic feet where people do. It runs on your own computer, in English, German, Arabic, Spanish and French. It works without AI, and also inside Claude, Cursor or Codex.

> [!IMPORTANT]
> **Bundlemove asks movers in your name.** If you use it to look for a mover, you give the [permission](TERMS.md) for that, once, with a click or a yes: it may choose movers, send them your request and ask for a better price. You decide on every offer. Nobody promises you a result, and you accept the outcome as it is.

> [!NOTE]
> You can use Bundlemove for a real move today: the app finds moving companies near you and writes your request, and you send it from your own mailbox. Matching your load with other people's doesn't work yet unless someone [runs a service](docs/hub.md) for it.

## How it works

### 1. Fill in your move

Pick-up, delivery, days, furniture and boxes, and any help you would like. **Today** then shows how much of a van it fills, a price estimate and what is still missing. You can edit or delete a request later, even after sending it, as long as there is no offer yet.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/check-en-dark.png">
  <img src="docs/images/check-en-light.png" alt="The form with pick-up, delivery, dates and furniture">
</picture>

### 2. See exactly what leaves your computer

Name, phone number and addresses stay with you, stored encrypted. Movers see a random number, a rough area, floors, dates and the list of things.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/privacy-en-dark.png">
  <img src="docs/images/privacy-en-light.png" alt="Two columns: what stays on this computer, and what goes to Bundlemove and movers">
</picture>

### 3. Ask movers near you

The app looks up moving companies near both towns in OpenStreetMap. Tick up to ten and your mail app opens with the finished request, in the language of the mover's country. Note the prices you get back, compare them with the estimate and choose one. Only then do you send your address.

How many companies turn up depends on the place. In December 2026, OpenStreetMap listed 36 within 35 km of Berlin, 16 around Munich, 9 around Hamburg and none around Tunis. You can always add a mover yourself. An agent such as Claude also searches Google or Bing, for at least ten different companies.

### 4. With a service: get your share of one price

Loads that fit together go into one bundle. Movers quote for the whole van, and each load gets its share. You accept or decline. Only when everyone has accepted do you learn how to reach the mover, and you send them your address from your own mailbox.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/offer-en-dark.png">
  <img src="docs/images/offer-en-light.png" alt="An offer: the price for your part of the van, the mover, the day, and buttons to accept or decline">
</picture>

### If no van turns up

If there is no offer 14 days before your move, the app tells you, while there is still time to plan. You can change the dates, keep looking or book a van of your own.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/notice-en-dark.png">
  <img src="docs/images/notice-en-light.png" alt="The notice that no van has been found yet, with three choices">
</picture>

Bundlemove has no way to write to you, because it doesn't know who you are. Your app has to be open to tell you, so it also offers a reminder for your calendar.

## Try it

You need [Node.js](https://nodejs.org) 22.13 or newer. The commands are the same on Windows, macOS and Linux.

```bash
git clone --depth 1 https://github.com/bundlemove/bundlemove.git
cd bundlemove
npm run demo
```

The demo opens in your browser, and nothing you enter there leaves your computer. For your own move, run `npm start`. Stop either one with Ctrl+C.

No Git? On the GitHub page choose **Code**, then **Download ZIP**, unpack it and run `npm run demo` in that folder. There are no packages to install. If something doesn't start, see [Help](docs/troubleshooting.md).

## Use it in Claude, Cursor or Codex

| Agent | Setup |
| --- | --- |
| Claude Code | Open this folder and allow the `bundlemove` server when asked |
| Cursor | Open this folder and switch the `bundlemove` server on if Cursor asks |
| Claude desktop | Download [bundlemove.mcpb](https://github.com/bundlemove/bundlemove/releases/latest/download/bundlemove.mcpb) and open it. Or `npm run connect` prints the lines for its config file |
| Codex, on a ChatGPT plan | `npm run connect` prints the lines for `~/.codex/config.toml` |

Then say, in your own words: "I need to move a sofa and six boxes from Leeds to London in mid-January." `npm run connect` changes nothing itself. It also shows how to use Bundlemove in every folder.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/agent-en-dark.png">
  <img src="docs/images/agent-en-light.png" alt="Illustration of a chat in which Claude fills in a move with Bundlemove and asks two questions">
</picture>

*Illustration. The numbers come from the app; the wording is up to Claude.*

### Let your agent ask the movers

You can send the request yourself from the dashboard, or leave it to your agent. For the second way, connect your mailbox to your agent first, for example Gmail or Microsoft 365 under Connectors in Claude. Until that is done, your agent cannot send anything, and it tells you so. Then say: "Ask movers near me for a quote." This is what happens:

1. Bundlemove writes the request in the language of the movers. Your agent shows it to you.
2. You say yes: to this message and up to 5 movers near you, or once for all your moves. The second one is the [permission](TERMS.md), and you can take it back. Before that, your agent gets no mover's address from Bundlemove.
3. It looks the movers up in public registers and on review pages: is the company real, does it say that it insures the load, how do people rate it? Those with a warning get nothing.
4. It chooses the movers and emails them from your own mailbox, without asking again. If a company has only a contact form, an agent with a browser fills that in. You type your contact details, or give them to the agent for this.
5. Later, say: "Any answers from the movers?" The agent looks in your mailbox, notes the prices, compares them with the ratings and can ask each mover once for a better one. In the dashboard you see how many movers were asked and every offer with its mover.

If you change the move, a yes for one message no longer counts and your agent asks again. Under **Your data** you can look up at any time who received your request, and the emails are in the "sent" folder of your mailbox.

You choose the mover yourself, in the dashboard. Without a connected mailbox, you send the requests from there too. Bundlemove itself sends nothing and never sees your mailbox.

Your agent can also start a move, add details and estimate a price. It cannot accept an offer. What you say in the chat goes to the company behind your agent, for example Anthropic or OpenAI, so leave out your name and address there. Bundlemove does not need them.

## What it costs

The app is free. For the transport, these are guide figures for your share of a van.

### In Germany

<!-- prices -->
| Route | 3 m³ | 5 m³ | 10 m³ |
| --- | --- | --- | --- |
| Within Berlin | €150 to 170 | €150 to 175 | €225 to 285 |
| Berlin to Hamburg | €170 to 215 | €225 to 285 | €360 to 455 |
| Berlin to Munich | €195 to 250 | €270 to 340 | €450 to 570 |
| Cologne to Berlin | €195 to 245 | €265 to 335 | €440 to 560 |
| Berlin to Leipzig | €150 to 175 | €185 to 235 | €300 to 385 |
| Hamburg to Frankfurt | €185 to 235 | €250 to 315 | €410 to 520 |
| Stuttgart to Munich | €150 to 195 | €200 to 255 | €325 to 410 |
<!-- /prices -->

### In other countries

Here the app calculates roughly, with the price level and exchange rate the World Bank gives for the country. These are not checked market prices. The website has a [table of 215 countries and territories](https://bundlemove.com/countries/). For your own route, use the [moving calculator](https://bundlemove.com/moving-calculator/).

<!-- world -->
| Route | Distance | 3 m³ | 5 m³ |
| --- | --- | --- | --- |
| London to Manchester | 192 miles | £145 to £230 | £180 to £305 |
| New York City to Boston | 224 miles | US$210 to US$350 | US$280 to US$465 |
| Paris to Lyon | 464 km | €150 to €250 | €200 to €335 |
| Madrid to Barcelona | 595 km | €135 to €225 | €185 to €305 |
| Mexico City to Guadalajara | 545 km | MX$2,400 to MX$4,000 | MX$3,200 to MX$5,400 |
| Cairo to Alexandria | 212 km | EGP 1,600 to EGP 2,250 | EGP 1,800 to EGP 3,000 |
| Riyadh to Jeddah | 1,001 km | SAR 490 to SAR 820 | SAR 690 to SAR 1,160 |
| Casablanca to Marrakesh | 260 km | MAD 840 to MAD 1,260 | MAD 1,000 to MAD 1,660 |
| Tunis to Sfax | 280 km | TND 195 to TND 300 | TND 240 to TND 395 |
| Sydney to Melbourne | 842 km | A$370 to A$610 | A$520 to A$860 |
<!-- /world -->

All of them are estimated from volume and distance and are not offers.

## When it fits

| Your situation | Often the better choice |
| --- | --- |
| A few pieces or a small flat, a longer route, some leeway on the day | A shared van, which is what Bundlemove is for |
| A short trip, a driving licence and people to help carry | A rental van |
| One city, a fixed time | A man and van |
| More than about 15 m³, or a day that cannot move | A van of your own from a moving company |

## Why you can check the privacy promise

- **What is sent is one short function.** `toBrief` in [src/move.mjs](src/move.mjs) decides what leaves your computer. The app shows you the same list before you send it.
- **Tests guard it.** [tests/privacy.test.mjs](tests/privacy.test.mjs) fails if the code that talks to the service or to your agent starts to read your personal details.
- **No other packages.** The app uses only what comes with Node.js, so there is no third-party code to trust.
- **No tracking.** The app contacts only the service you choose, and OpenStreetMap when you search for movers. Your agent searches the web with the name of the town only.
- **Your agent asks you first.** Bundlemove gives it no tool to send or accept. It writes to movers only with the mailbox or browser you connected to it. It gets their addresses only after it has noted your yes, for one message or for all your moves, and at most 5 movers at a time.

Nobody outside the project has audited it yet. [Privacy](docs/privacy.md) describes the limits too.

## What it cannot do yet

- **Send your request to a public service.** There is none. This is the most important missing piece.
- **Write to movers without an agent.** On its own, the app prepares the message, you send it and you enter the prices you get. An agent connected to your mailbox, such as Claude Code, does that after your yes.
- **Know every mover.** It finds the ones listed in OpenStreetMap, and an agent those that Google or Bing show. An agent can also look up whether they are real and insured, but only on public pages. That is no guarantee. If a real company says it is insured, Bundlemove takes its word for it, and the company is responsible for that. You can ask it for the papers.
- **Understand free text in every language.** The form has five languages. It understands descriptions in your own words in German and English. An agent translates other languages for it.
- **Name a checked price outside Germany.** The figures there are calculated, and for 30 countries there are none.
- **Look up streets or postal codes outside Germany.** There it knows towns, by name.
- **Run on a phone or in the ChatGPT and claude.ai websites.** It needs a computer with Node.js.
- **Tell you anything while it is closed.** It cannot email you.
- **Know exact distances.** It estimates them from the towns, or from postal areas in Germany.

Ideas and corrections are welcome as [issues](https://github.com/bundlemove/bundlemove/issues). Changes are listed in the [changelog](CHANGELOG.md).

The app reports nothing, so we don't know who uses it. If you do, [tell us](https://github.com/bundlemove/bundlemove/issues/new?template=use.yml). Two lines are enough.

## Questions and answers

<!-- faq -->
### What is Bundlemove?

Bundlemove is a free app for small moves, in every country a van can drive in. You fill in what goes where. The app estimates the price, finds moving companies near you and writes the request that you send them. Bundlemove is not a moving company. You make the contract directly with the mover you choose.

### Can I use Bundlemove today?

Yes. With the app on your computer, you can ask movers near you for quotes today. It is free for private use. Bundlemove takes no bookings: you agree on the day and the price with the mover. Matching your load with other people's does not work yet.

### In which countries does Bundlemove work?

In every country, as long as a van can drive from one place to the other. Ferries are included, so London to Paris works and Berlin to New York does not. The app knows about 65,000 towns and shows distances and prices in local units and money. For 30 countries there are no reliable figures, so the app shows no price there.

### What is a shared moving van?

A van that carries the things of several customers at once. Everyone pays only for a share of the trip. In the UK it is called a part load, in the USA a consolidated load, in Australia backloading, in France groupage and in Germany Beiladung. It suits single pieces, student rooms and small flats. The price of sharing is some flexibility about the day.

### What is a small move?

A small move is a move of a few pieces of furniture and boxes instead of a whole household. Examples of small moves are a single sofa, a student room, a studio or furniture bought second hand. A sofa, a bed and six boxes take up about 3.9 m³. For such a load you rarely need a van of your own.

### How much does a shared furniture transport cost?

It depends on the country, the volume and the distance. In Germany, 3 to 5 m³ of furniture cost about €150 to €175 within a city and about €195 to €340 between Berlin and Munich. For other countries, the app and the calculator give a rough figure in local money. These are estimates, not offers. The mover sets the final price.

### What is the cheapest way to move a few pieces of furniture?

It depends on the distance. For a short trip, renting a van and driving yourself is often cheapest if you have a licence and people to help carry. On longer routes, sharing a van is often cheaper, because you pay only for the space you use. Always compare two or three quotes.

### Should I share a van or book a man and van?

A man and van drives only for you, usually within one city and at a time you choose. In a shared van you travel with other people's things, which mainly pays off on longer routes and when you are flexible about the day. Bundlemove is for the second case.

### Does Bundlemove see my name and address?

No. Your name, phone number, email and addresses are stored encrypted, and only on your computer. Bundlemove and the movers receive a random number, the town, floors, dates and the list of things. In Germany the postal code goes along, because a mover needs it for a price that holds. Your own notes stay with you. You send your address to the mover yourself after you accept an offer.

### Which languages does the app speak?

English, German, Arabic, Spanish and French. Messages to movers are written in the language of the country if it is one of these five, and in English everywhere else. The team that comes on the day may speak only the local language.

### What happens if no van is found?

If there is no offer 14 days before your move, your app tells you. You can then change the dates, keep looking or book a van of your own. If you send the request less than 14 days ahead, you hear the next day. The app has to be open for this, so it also offers a calendar reminder.

### Do I need a Claude or ChatGPT subscription?

No. The app works without AI. If you have a Claude or ChatGPT plan, you can also describe your move inside Claude Code, Claude desktop or Codex, and Bundlemove fills in the form from there. No API key is needed.

### May a company use Bundlemove?

Not for business. Bundlemove is free for private and other non-commercial use, under the PolyForm Noncommercial License 1.0.0. Everybody can read the source code. A moving company that wants to work with the software has to ask first at info@bundlemove.com. Answering a request from Bundlemove costs a mover nothing.

### Can I use it in the ChatGPT or claude.ai website?

Not yet. Those websites cannot reach an app on your own computer. Use Claude Code, Claude desktop or Codex, or simply the dashboard.

### Who is liable if something breaks?

The moving company you make the contract with. Bundlemove only introduces you. How much the company has to pay depends on the country: in Germany at most €620 per cubic metre, and in the USA only 60 cents per pound if you waive full value protection. Ask about extra cover for valuable things, and report visible damage at once.

### How much can I send?

Bundlemove is made for loads of up to about 15 m³, roughly the contents of a small flat. Above that, a van of your own is often the better choice, and the app tells you so.
<!-- /faq -->

## For developers

| Command | What it does |
| --- | --- |
| `npm start` | Opens your dashboard on port 5252 |
| `npm run demo` | Try it out on port 5253; nothing is sent |
| `npm run connect` | Shows how to connect Claude, Cursor or Codex |
| `npm run service https://hub.example.com` | Chooses the service your requests go to |
| `npm run owner:demo` | Shows the side of a person who runs a service, with invented requests |
| `npm test` | All tests, including a click-through in a real Chrome if one is installed |
| `npm run bundle` | Packs the app into one file for Claude desktop |
| `npm run screenshots` | Retakes every picture in this README |
| `npm run site` | Builds the website and refreshes the questions and prices here |
| `npm run site:view` | Builds the website, in the same five languages, and shows it on port 5260 |

There are no dependencies, and the app has no build step. Start with [the architecture](docs/architecture.md) and [CONTRIBUTING.md](CONTRIBUTING.md). Found a weakness? Please read [SECURITY.md](SECURITY.md) first.

## Good to know

Bundlemove introduces people and movers. It is not a moving company, and your contract is with the mover. What you allow it to do for you stands in [TERMS.md](TERMS.md). The privacy design keeps personal details away from the service, but it does not replace legal advice for anyone who runs one.

Towns come from [GeoNames](https://www.geonames.org) and price levels from the [World Bank](https://data.worldbank.org), both under [CC BY 4.0](https://creativecommons.org/licenses/by/4.0/) and shortened for the app. Country outlines come from [Natural Earth](https://www.naturalearthdata.com). Movers come from [OpenStreetMap](https://www.openstreetmap.org/copyright), © its contributors. The website finds the visitor's town with [IP Geolocation by DB-IP](https://db-ip.com), CC BY 4.0.

The source is available, and non-commercial use is free: [PolyForm Noncommercial 1.0.0](LICENSE). You may use, change and share Bundlemove for your own move, for study or in a charity. Commercial use is not allowed, for example by a moving company or as part of a paid service. Ask at info@bundlemove.com if you need that. Versions up to 0.1.6 stay under the AGPL-3.0, and the data from others keeps its own license, see [NOTICE](NOTICE). The service at api.bundlemove.com runs with an extended version that is not public. What it receives and does with it is in [Privacy](docs/privacy.md).
