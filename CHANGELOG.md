# Changelog

## 0.1.11, 2 January 2027

- What you change in the form at the very moment it is being saved is no longer lost. Before, a box added in that split second could be missing from the request

## Website, 1 January 2027

- A blog about one real move, from Berlin to Cologne: why Bundlemove exists, six ways to move without a driver's license, and an invitation to share the van
- A story of the week: 52 small films made of dots, each with eight scenes, subtitles in five languages and a tip at the end. The dots fly apart and come together between the scenes, and a film begins again by itself as long as it is in view. The story changes by itself every Monday, the sky and the invitation below it every day. All of them are made up, and the page says so
- One page with all 52 stories in each language
- New guide in five languages: how to get moving quotes, with six steps, a message to copy and the rules for quotes in France, Spain, the USA and Australia
- The guide to moving costs has a section on small moves, with the prices of four German sources
- The start page says how to find small movers nearby, with the visitor's town in the heading. City pages have a section on finding a mover there
- Titles and descriptions say "small moves" and "movers near you"
- A search engine that may not look up its own country now sees the country and currency a page starts with. With a clock in California it used to get dollars and American towns on the German and French pages
- Every price the website calculates is marked as a rough estimate that can be wrong, at the calculator and above every table. Each mover sets its own price

## 0.1.10, 1 January 2027

Every price now comes from a mover:

- The app no longer calculates prices. Until now it showed an estimate before anybody had been asked, and that looked like an offer. Now it shows only what movers have answered, with the name of the mover and the day
- The page "Ask movers for a price" has a field for your email address. It goes into the request, so movers know where to answer. It is stored encrypted on your computer, and nobody is written to without it
- The list of movers says that nobody on it has been asked yet
- A price stands apart as doubtful if it is less than half of what the other movers ask, no longer against an estimate
- The tool `estimate_price` for agents is gone. Agents are told to name no price of their own
- [TERMS.md](TERMS.md) says that movers get your email address. So the app asks for your permission once more

Adding furniture is easier:

- Typing "moving box", "10 boxes" or "Kartons" in the furniture field now counts up the moving boxes, and other words such as "couch" find the right piece. Before, they became a thing of your own
- After you choose a piece of furniture, the list stays shut, so you see what you added

## 0.1.9, 1 January 2027

- Each tool for your agent now says in its first sentence what it saves. Directories such as mcprush show only that sentence

## 0.1.8, 1 January 2027

Your agent finds more movers:

- It now searches Google as well as OpenStreetMap, or Bing if Google does not work, and looks for at least ten different movers. It still asks five at most for each move
- Only the name of the town goes into that search, never your name, your address or what you are moving
- Movers with the same email address, phone number or website count as one company, even under two names
- The finder reads the imprint and leaves out agencies and portals. It works in a browser tab of its own
- Adding a company no longer repeats the whole list, so a search uses far less of your plan with Claude

If a real company says on its website that it is insured, Bundlemove takes its word for it, also in the offers. The company is responsible for what it says. [TERMS.md](TERMS.md) says so now, so the app asks for your permission once more.

Found while trying the app as somebody who has just downloaded it:

- The start page no longer promises to look for others on the same route if no service is connected. It says what the app does then
- **Ask movers for a price** shows two ways side by side: send the request yourself, or let Claude do it
- Movers count as asked only after you say that the email went out, not when your mail program opens
- "From Cologne to Berlin, second floor, in Berlin ground floor" no longer swaps the two floors
- The download command fetches only the current files and takes a fraction of the time

If you run a service, there is nothing to change. The scheduled check on GitHub now asks from a second machine before it opens an issue.

## 0.1.7, 1 January 2027

If OpenStreetMap does not answer, `find_movers` now still shows the request and the next step, and you can add a mover yourself.

The service can be watched:

- `GET /hub/v1/health` says whether a service can answer. A scheduled check on GitHub asks the website and the service every 15 minutes and opens an issue if one of them is silent
- The service at api.bundlemove.com keeps a step by step record of each request for its owner, encrypted and deleted together with the request. [docs/privacy.md](docs/privacy.md) says what is in it

Movers are checked before anybody writes to them:

- `mover-evaluator`, a new agent, looks movers up in public registers, on their websites and on review pages: is the company real, licensed and insured, and are there signs of a scam or a mere broker? The program works out the verdict from these facts (`note_mover_check`). A mover with a warning is never asked
- `mover-finder` also notes whether a mover wants an email or its contact form, how people rate it, and what else it offers. Help with painting, cleaning the old flat and the kitchen can now be part of a request

One permission instead of a yes for every message:

- You can allow Bundlemove once to ask movers in your name for all your moves, and to ask each of them once for a better price. What you allow and what you accept stands in [TERMS.md](TERMS.md). You can take it back at any time. A yes for a single message still works
- `mover-negotiator`, a new agent, asks for the better price. `compare_offers` puts price and rating together, with points out of 100

What movers get, and what they don't:

- Movers now get the town, in Germany with the full postal code, because the way and the price depend on it. Before, they got only the region. Name, street, house number, phone and email stay with you until you have accepted an offer
- Your own notes no longer go along. They stay on your computer
- The agents that read mail are stopped before they can send, move or delete any, if your app supports that (`scripts/read-only.mjs`, Claude Code)

For every country:

- The website and the READMEs say first what Bundlemove is and that it works in every country a van can drive in. They say what works today and what does not
- A new page shows an example route, the distance and a rough price in local money for 215 countries and territories, in five languages
- Messages to movers are requests for a quote and nothing else. Those of a service now say for whom it writes. A test checks all five languages for links and advertising

Less data on the side of a service, and an off switch for you:

- **Stop everything** on the page Today ends requests, talks about prices, the search for answers and shared vans with one press, withdraws what a service still has, and ends the permission. Your assistant can stop for you (`stop_everything`), but only you can switch on again, and then you are asked anew
- The names you type for your own things no longer go to a service, only their size and number
- A service deletes requests 7 days after their last possible day instead of 30, and the log after 30 days instead of 90. Once a transport is agreed, the list of things, the texts to movers and the other prices go at once
- The owner's email about new moves says only how many there are
- A load that fills a van on its own does not need a service: the app suggests asking movers with your own assistant. It also does when no shared van was found
- Requests to movers say that their contact details come from public sources
- Next to each check of a mover stands what it is worth: what public pages said on that day, and no promise

License:

- From this version on, Bundlemove is under the [PolyForm Noncommercial License 1.0.0](LICENSE): free for private and other non-commercial use, and the source can be read. Commercial use needs an agreement. Versions up to 0.1.6 stay under the AGPL-3.0. Data from others keeps its own license, see [NOTICE](NOTICE)
- The service at api.bundlemove.com uses an extended version that is not in this repository. What it does with your data is in [Privacy](docs/privacy.md)

For the owner of a service: requests now bring the postal code and no note. If yours runs on a server, update it too. It takes requests from older apps as before.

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
