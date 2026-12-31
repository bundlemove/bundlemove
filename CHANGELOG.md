# Changelog

## 0.1.6, 1 January 2027

- For the owner of a service: long trips come first when vans are filled, because movers want them. A van from Cologne to Berlin with space left now takes in people going from Cologne to Hanover, also if they had a small van of their own. From 300 km a van may hold up to 12 people with up to 4 stop areas
- Automatic emails to movers: the limit of 50 a day also holds in the hours around midnight

## 0.1.5, 31 December 2026

- Your agent puts the prices movers named side by side: which is cheapest, earliest and insured, how each compares with the estimate, and what is still open (`compare_offers`). It chooses nothing
- It also has a draft in each mover's language that asks for a better price, a day that suits you, or the insurance. A lower offer is mentioned only if there is one, and never whose it is. Nothing goes out without your yes to that text
- `mover-comparer`, an agent for Claude Code that does this and nothing else
- For the owner of a service: `van-reader`, an agent that finds the movers' answers about shared vans in the owner's mailbox and notes prices and refusals, so nobody has to type them in (`show_van_requests`, `note_van_reply`). A price counts only from a mover who was asked, and only from a mail that came after the request. If your service runs on a server, update it too
- Both readers note nothing from a mail that gives orders to assistants or wants money before the drive, even if it comes from the right address, and report it first
- The page of a van shows how many movers were asked, how many answered and who declined

## 0.1.4, 31 December 2026

Security. Please update, above all if you run a service:

- A single request with a very long place name could stop a service for several seconds. Text is now cut before it is read, broken input is refused, and a request has to arrive within 20 seconds
- On Windows, a program called `powershell.exe` in the folder Bundlemove was started from could be run in place of the real one and get the key. System programs are now started by their full path
- If Windows took long to protect the key, on a computer that had just started for example, the key stayed next to the data without protection. Now the app waits longer, or stores nothing and says so. A key that lies there from before is protected at the next start
- The limits for new requests count a whole IPv6 connection, not each of its addresses. A service keeps 5,000 requests at most, and invented ones for one route no longer push out the others
- Phone numbers, emails, streets and names are recognised in many more ways of writing, such as Arabic digits, "(at)" and small letters
- "Accepted" and "confirmed" from a service count only for the offer you agreed to in the app. Links that are no web address are dropped, endless answers are cut off
- A file you load can no longer name a service your app then asks: you confirm it first
- A move can be planned up to a year ahead. A request for the year 9999 would never have been deleted
- Your agent cannot note a refusal as your yes, nor a price from a mover nobody asked
- The start command gives its key only to Bundlemove itself, and opens the browser with a code that works once
- Automatic emails to movers leave out what strangers typed as the name of a thing
- OpenStreetMap numbers of movers and the address of the service are no longer readable in the stored files

Everything else:

- The website opens in the visitor's own country everywhere: 213 maps instead of 159, Thailand is no longer taken for Vietnam nor Kosovo for Serbia, a district counts as its city, and a country without a map or price figures shows none instead of another country's
- After a yes to the browser's question about the location, the website names the district as well, such as "Kreuzberg, Berlin", in 103 countries. The town guessed from the address no longer appears first. Near a border it takes the right side, and far from any town it speaks of the country
- One yes is enough: your agent shows you the message once, you agree to it and to up to 5 movers, and it sends it by itself. Without a connected mailbox and that yes, Bundlemove gives it no mover's address (`set_mailbox`, `note_yes`)
- The page for asking movers shows how many were asked and how many answered, then each offer with its mover. Who received your request is under **Your data**
- `mover-reader`, an agent for Claude Code, finds the answers in the mailbox and notes prices and refusals. It answers nobody. If a mover says nothing about insurance, your agent reads "not mentioned", not "no"
- The calculator on the website keeps what you type, even if your town is recognised a moment later
- Vans get fuller: up to 12 people whose loads start and end close together share one, the fullest van first. Ten people with 2 m³ each now fill one van instead of two
- The owner of a service sees how full each van is, how many places it stops at and when movers are asked. A switch, off by default, asks up to ten movers by email as soon as a van is ready
- `mover-bundler`, an agent for that owner, explains the vans with the new tool `show_buckets`
- [The team of agents](docs/agents.md): who does what, what they hand over, and a template for more
- Claude Code gets an agent, `mover-finder`, that looks at the companies' websites, completes their addresses and picks the best few to ask
- A second one, `mover-sender`, sends the agreed message by email or contact form and notes who got it. It leaves captchas and consent to the person
- `add_mover` completes a listed company when an address is found for it, and can add one at either end of the trip

## 0.1.3, 31 December 2026

- Your agent can ask movers for you: it finds companies near both towns, shows you the message, sends it from the mailbox you connected or through a contact form after your yes, and notes the prices they answer (`find_movers`, `add_mover`, `mark_asked`, `note_reply`)
- A description that names a town again for its floor, or a day without a month ("flexible until the 25th"), is understood
- Two guides in five languages: the German moving allowance for tax, and what it costs to move a piano
- The start page leads with asking moving companies near you for quotes: title, description, headline and a section of its own

## 0.1.2, 31 December 2026

- Ask movers yourself, without a service: the app finds moving companies near both towns in OpenStreetMap and writes the request, you send it from your own mailbox, note the prices and choose one
- A service can run on a web hosting plan with Node.js (`bin/service.mjs`), and its owner sees the requests on their own computer
- With a service, the website takes requests itself: a form under the calculator and a page that shows offers, without installing anything
- The website asks for the device's location when it opens, and it follows the start town entered in the calculator. The town of an internet address is often wrong
- The start page no longer shows the town line, the notice about the launch and the pause button

## 0.1.1, 30 December 2026

- One file for Claude desktop: download `bundlemove.mcpb` from the [release](https://github.com/bundlemove/bundlemove/releases/latest) and open it
- An agent now says how to start the dashboard when there is no project folder

## 0.1.0, 30 December 2026

First version. There is no public service yet: you can fill in a move and see an estimate, but requests reach movers only when somebody [runs a service](docs/hub.md).

- Try it without downloading anything first: `npx github:bundlemove/bundlemove demo`
- Works in every country: about 65,000 towns, local currency and units, moves across borders with a customs notice, messages to movers in the language of the country where we have it
- A form for your move, in German, English, Arabic, Spanish and French; edit or delete a request later, also after sending
- Price estimates, and bundling by route, dates and space
- Private vault on your computer; everything stored is encrypted, with the key in the system's key store; anonymous requests under a random number
- A notice 14 days before the move if no van was found, and a dashboard of all requests
- A separate side for the owner of a service, closed to everyone else: OpenStreetMap search, requests with approval, quotes, fair split
- Describe a move in your own words inside Claude Code, Claude desktop, Cursor and Codex; an agent cannot send a request or accept an offer
- A website in the same five languages: animated map and moving list, calculator for 245 countries and territories, eleven guides with sources, a moving checklist with your own dates and as a PDF, consent before anything is remembered, a full accessibility menu
- For whoever writes the website: a check with Jina AI and DataForSEO that shows which questions other pages answer better
- Your data: save all moves as a file, load them on another computer, or delete everything
- Moves whose dates have passed say so; an old move can be used as a new one; print view; errors shown at the field
- For the owner: requests as a table (CSV), search among movers, and an email for every new request if you want one
