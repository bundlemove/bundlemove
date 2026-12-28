<div align="center">

<img src="web/logo.svg" width="96" alt="">

# Bundlemove

**Moving a few things within Germany? Share the van and split the cost.**

Say what goes where. Bundlemove fills in the form, finds others going the same way and splits the mover's price fairly.<br>Your name and address stay on your computer.

[Deutsch](README.de.md) · [Try the demo](#try-it) · [Questions](#questions-and-answers) · [Privacy](docs/privacy.md)

</div>

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/bundles-en-dark.png">
  <img src="docs/images/bundles-en-light.png" alt="Bundlemove dashboard: loads that can share a van, how full it gets, and the route on a map of Germany">
</picture>

Bundlemove is a free, open-source app for **Beiladung**, the German name for sending furniture as a part load in a van that is already going your way. It runs on your own computer, in English and German. It works without AI, and also inside Claude or Codex on the Claude or ChatGPT plan you already have.

## How it works

### 1. Tell it about your move

Speak or type. "A sofa, a desk and ten boxes from Berlin, third floor without a lift, to Munich, any day between 15 and 19 January" is enough to fill in most of the form.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/dictate-en-dark.png">
  <img src="docs/images/dictate-en-light.png" alt="A box to describe the move in your own words, with a button to speak">
</picture>

### 2. Fill the gaps

Bundlemove asks only for what is missing: floors, lifts, dates, anything heavy or fragile, help with packing or taking furniture apart. You see the volume and a price estimate as you go.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/check-en-dark.png">
  <img src="docs/images/check-en-light.png" alt="The filled-in form with pick-up, delivery, dates, furniture and a price estimate">
</picture>

### 3. See exactly what leaves your computer

Name, phone number and addresses stay with you. Movers see a random number, a rough area, floors, dates and the list of things.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/privacy-en-dark.png">
  <img src="docs/images/privacy-en-light.png" alt="Two columns: what stays on this computer, and what goes to Bundlemove and movers">
</picture>

### 4. Get your share of one price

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

You need [Node.js](https://nodejs.org) 22.13 or newer. There is nothing else to install.

```bash
git clone https://github.com/OWNER/bundlemove.git
cd bundlemove
npm run demo
```

The demo opens in your browser with invented data. For your own move, run `npm start`.

> [!NOTE]
> There is no public Bundlemove service yet. Until there is one, the app does not send your request anywhere. You can look for a van yourself with the built-in tools, or [run a service](docs/hub.md) for others.

## Use it in Claude or ChatGPT

Open this folder in Claude Code and say what you need to move. For Claude desktop, or Codex on a ChatGPT plan, `npm run connect` prints the few lines to add.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/agent-en-dark.png">
  <img src="docs/images/agent-en-light.png" alt="Illustration of a chat in which Claude fills in a move with Bundlemove and asks two questions">
</picture>

*Illustration. The numbers come from the app; the wording is up to Claude.*

Your agent can start a move, add details and estimate a price. It cannot send a request or accept an offer. That stays with you, in the dashboard. What you say in the chat goes to Anthropic or OpenAI, so leave out your name and address there. Bundlemove does not need them.

## What it costs

The app is free. For the transport, these are guide figures for your share of a van:

<!-- prices -->
| Route | 3 m³ | 5 m³ | 10 m³ |
| --- | --- | --- | --- |
| Within Berlin | €150–170 | €150–175 | €225–285 |
| Berlin – Hamburg | €170–215 | €225–285 | €360–455 |
| Berlin – Munich | €195–250 | €270–340 | €450–570 |
| Cologne – Berlin | €195–245 | €265–335 | €440–560 |
| Berlin – Leipzig | €150–175 | €185–235 | €300–385 |
| Hamburg – Frankfurt | €185–235 | €250–315 | €410–520 |
| Stuttgart – Munich | €150–195 | €200–255 | €325–410 |
<!-- /prices -->

They are estimated from volume and distance and are not offers.

## Organise vans yourself

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/requests-en-dark.png">
  <img src="docs/images/requests-en-light.png" alt="All requests in one table with stage, days left and whether the person has been told">
</picture>

If you run a moving business, a student group or a Bundlemove service, switch on **Organise vans** in the settings. A **Customer | Owner** switch then appears at the top. The demo has it too: send a move as the customer, switch, and find it under **Requests**.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="docs/images/bundle-en-dark.png">
  <img src="docs/images/bundle-en-light.png" alt="A bundle with two loads in a van, two quotes and each load's share of the price">
</picture>

- **Requests** shows everything that came in, the most pressing first, who still needs an offer before the 14-day limit, and whether the notice has reached the person's app.
- **Bundles** are suggested from route, dates and space, with the kilometres they save.
- **Movers** come from a free OpenStreetMap search, or you add your own.
- **Emails to movers** are written for you in German. Nothing goes out until you approve it and send it from your own mail app.
- **Quotes** are compared side by side and split to the cent.

## Questions and answers

<!-- faq -->
### What is Beiladung?

Beiladung is the German word for sending your furniture as a part load: a van that is already going your way takes your things along, and everyone pays only for a share of the trip. It suits single pieces, student rooms and small flats. The price of sharing is some flexibility about the day.

### What does Bundlemove do?

Bundlemove is a free, open-source app for small furniture transports within Germany. You describe your move in your own words, it fills in the form, finds other loads on the same route and days, and splits a mover's quote fairly between them.

### How much does a shared furniture transport in Germany cost?

As a guide, 3 to 5 m³ of furniture cost about €150 to €175 within a city and about €195 to €340 between Berlin and Munich. Volume and distance decide the price. These are estimates from Bundlemove's guide prices, not offers; the mover sets the final price.

### Does Bundlemove see my name and address?

No. Your name, phone number, email and addresses are stored only on your computer. Bundlemove receives a random number, the first two or three digits of each postal code, floors, dates and the list of things. You send your address to the mover yourself after you accept an offer.

### What happens if no van is found?

If there is no offer 14 days before your move, your app tells you. You can then change the dates, keep looking or book a van of your own. If you send the request less than 14 days ahead, you hear the next day. The app has to be open for this, so it also offers a calendar reminder.

### Do I need a Claude or ChatGPT subscription?

No. The app works without AI, dictation included. If you have a Claude or ChatGPT plan, you can also use Bundlemove inside Claude Code, Claude desktop or Codex, or let them read your description. No API key is needed.

### Can I use it in the ChatGPT or claude.ai website?

Not yet. Those websites cannot reach an app on your own computer. Use Claude Code, Claude desktop or Codex, or simply the dashboard.

### Who is liable if something breaks?

The moving company you make the contract with. Bundlemove only introduces you. For removal goods, German law limits the carrier's liability to €620 per cubic metre (section 451e of the Commercial Code, HGB). Ask about extra cover for valuable things, and report visible damage no later than the day after delivery.

### How much can I send?

Bundlemove is made for loads of up to about 15 m³, roughly the contents of a small flat. Above that, a van of your own is often the better choice, and the app tells you so.

### Does it work outside Germany?

No. Pick-up and delivery must both be in Germany. Prices, postal codes and the legal notes are German.
<!-- /faq -->

## For developers

| Command | What it does |
| --- | --- |
| `npm start` | Opens your dashboard on port 5252 |
| `npm run demo` | The same with invented data, on port 5253 |
| `npm test` | All tests, including a click-through in a real Chrome if one is installed |
| `npm run screenshots` | Retakes every picture in this README |
| `npm run site` | Builds the website and refreshes the questions and prices here |

There are no dependencies and no build step. Start with [the architecture](docs/architecture.md) and [CONTRIBUTING.md](CONTRIBUTING.md).

## Good to know

Bundlemove introduces people and movers. It is not a moving company, and your contract is with the mover. The privacy design keeps personal details away from the service, but it does not replace legal advice for anyone who runs one.

Map data © [OpenStreetMap](https://www.openstreetmap.org/copyright) contributors. The structure of this project was inspired by [Sellbird](https://github.com/ethanplusai/sellbird); the code is its own.

[AGPL-3.0](LICENSE): use it, change it, share it. If you offer a changed version as a service, publish your changes too.
