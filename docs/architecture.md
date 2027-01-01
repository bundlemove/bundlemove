# Architecture

One Node.js process, SQLite from Node itself, and a dashboard in plain HTML, CSS and JavaScript. No dependencies and no build step.

```mermaid
flowchart LR
  subgraph PC["Your computer"]
    D[Dashboard] --> S[Local server]
    A[Claude or Codex] -->|MCP: fill in, estimate| M[(Moves, without names)]
    S --> V[(Private vault)]
    S --> M
    A -.->|write only| V
  end
  M -->|random number, area, dates, things| H[Hub]
  H -->|offer| M
  H --> O[Operator asks movers]
  S -->|the two towns, when you search| N[OpenStreetMap]
  S -.->|your own email: request, later your address| T[Mover]
```

## Files

| File | Job |
| --- | --- |
| `src/dictation.mjs` | Turns what you tell your agent, in German or English, into a move, by rules, on this computer |
| `src/scrub.mjs` | Finds and removes names, streets, phone numbers, emails and links |
| `src/move.mjs` | The allowlist for a move, volume, price estimate, open questions, and `toBrief`, the only thing that is ever sent |
| `src/vault.mjs` | The private vault in its own file |
| `src/seal.mjs` | Encrypts what is stored, and gets the key from the system's own key store |
| `src/match.mjs` | Which loads fit together, the order of stops, and the fair split |
| `src/places.mjs`, `src/geo.mjs` | Towns, countries, distances, customs borders, and which town is coarse enough to send |
| `src/moves.mjs` | Your own moves: draft, send, answer, delete, save to and load from a file |
| `src/stop.mjs` | The person's own off switch: ends sending, talks, reading and sharing, and withdraws what a service has |
| `src/asks.mjs` | Asking movers yourself, without a service: search, request, prices, comparison, choice |
| `src/check.mjs` | The verdict on a mover, from facts with a page behind each, and the points for an offer |
| `src/notice.mjs` | The 14-day rule, worked out the same way on both sides |
| `src/hub.mjs` | Receiving requests, and calling a hub |
| `src/operate.mjs` | Bundles, movers, requests, quotes |
| `src/alert.mjs` | Tells the owner of a service by email how many moves are new, without details, once `bundlemove alert` was run |
| `src/bundler.mjs` | Asks movers by itself once a van is ready, if the owner switched that on |
| `src/remote.mjs` | Lets the owner of a service on another computer see its requests at home, with a key of their own |
| `bin/service.mjs` | The service alone, for a server or a web hosting plan: no dashboard, settings from the environment |
| `src/messages.mjs` | All emails, in the five languages; the mover's country decides which |
| `src/server.mjs` | The dashboard's API and the hub's public API |
| `src/mcp.mjs` | Tools for your agent |
| `web/` | The dashboard. English and German texts are in `web/i18n.js`, Arabic, Spanish and French in `web/lang/` |
| `reference/` | Towns and countries, German postal areas, furniture volumes, guide prices |

## Decisions worth knowing

- **Random numbers instead of account IDs.** A number derived from a Claude account would link all of a person's moves. Each move gets its own.
- **The hub cannot leak what it never had.** Personal details are left out before sending. The hub checks again and drops anything not on the list.
- **The agent proposes, the person decides.** The MCP server has no tool to send, accept or approve. It finds movers, writes the request and notes prices. Sending is done by the agent with the person's own mail or browser tools. `find_movers` hands out no names or addresses of new movers until a mailbox is connected (`set_mailbox`) and the person's yes is noted (`note_yes`). The yes holds for one message and five movers and ends when the move changes. Whether the person really said it, the program cannot see. That and the rules for sending are instructions to the agent, so the texts in `src/mcp.mjs` matter.
- **The owner's side is closed by default.** Everyone's requests are answered only where `npm run owner` was run, and only with that computer's key. Nothing inside the app can switch it on, and the page doesn't mention it to anyone else.
- **Only this computer.** The server listens on `127.0.0.1`, checks the host name and origin, and needs a key.

## The agents for Claude Code

`.claude/agents/` holds one agent for each part of asking movers. The conversation with the person stays in charge: an agent cannot ask the person anything, so every yes is given there.

What each one hands to the next, the rules for full vans and a template for further agents are in [the team of agents](agents.md).

| Agent | What it does | What it cannot do |
| --- | --- | --- |
| `mover-finder` | Reads the list of companies and their websites, completes addresses, contact forms, services and ratings, picks three to five | Write to anybody, or note answers |
| `mover-evaluator` | Looks movers up in registers and on review pages, and notes whether they are real, licensed and insured | Set the verdict, write to anybody |
| `mover-sender` | Sends the agreed message by email or contact form, and notes who got it | Add companies, change the text, solve captchas, tick consent, note answers |
| `mover-reader` | Finds the answers in the mailbox and notes prices and refusals | Browse, add companies, note who was asked |
| `mover-comparer` | Puts prices and ratings side by side, with what is open and a draft that asks for a better price. | Pick a mover, or send |
| `mover-negotiator` | Asks each mover once for a better price, with the program's draft, in the same mail thread | Browse, change a draft, accept |
| `mover-bundler` | Tells the owner of a service how full each van is and which one needs a look | Anything but look |
| `van-reader` | Finds the answers about shared vans in the owner's mailbox and notes prices and refusals | Browse, choose a price, see a person's own moves |

The finder and the evaluator read the pages of strangers and get no tool to send with. Both readers and the negotiator need a mail tool, which can often send as well, so there the rule never to send is an instruction and not a lock. The sender opens only the websites of agreed companies. Its limits beyond its tools are instructions too. So leave the question your app asks before it sends switched on. `tests/agent.test.mjs` checks this.

## How loads are matched

Each load is a pick-up and a drop-off. Loads that start within 25 km of each other and end within 25 km of each other come first: the matcher picks the fullest van it can make of them, with up to 12 people. Movers want long trips, so of the vans that still have space, the one that carries most over the longest way then takes in loads on its way first. It can take in a whole smaller van too. All other loads go the other way: starting from every load, it adds whichever other load saves the most kilometres, as long as the days overlap, the van is never overfull and the detour stays reasonable. Such a van holds up to 6 people, or 12 on a trip of 300 km or more with at most 4 stop areas. The values are in `RULES` in `src/match.mjs`. Distances are straight lines between towns, or postal areas in Germany, times 1.18, so they are approximate. A quote is split in proportion to what each load would have been estimated at alone, to the cent.

Prices come from `reference/pricing.json`, fitted to the guide ranges Bundlemove published for Germany. In other countries the result is multiplied by the price level against Germany and the exchange rate, both from the World Bank (`reference/countries.json`), given a wider range and marked as rough. Where the figures are missing or contradict each other, there is no price. `scripts/build-places.mjs` makes these files from GeoNames, World Bank and Natural Earth data. Volumes in `reference/catalog.json` are typical values from German removal lists.
