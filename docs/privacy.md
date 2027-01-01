# Privacy

[Deutsch](datenschutz.md)

Bundlemove is built so that the service never receives the details that identify you.

## What stays on your computer

Your name, phone number, email address, streets, house numbers and your own notes are stored encrypted in the folder `.bundlemove` in your user folder. Name, contact details and streets have a file of their own, `private.db`, which only the dashboard on your computer reads. Your notes lie with the move, so your agent can read them if you use one. Tests fail if the code that talks to the service or to your agent starts to read it.

## How it is protected

- **Stored encrypted.** Personal details, moves, requests, offers and movers' contact details are encrypted with AES-256-GCM. What stays readable are random numbers, stages, times, amounts and how many kilometres away a mover is.
- **The key stays with your computer.** Windows data protection, the macOS keychain or the Linux secret service guards it. A copy of the folder, from a backup or a stolen disk, cannot be read elsewhere. If a system has none of these, the app says so when it starts, and the key then lies next to the data.
- **Not in a cloud folder.** The data is kept apart from the program, because the desktop is often copied to OneDrive or iCloud.
- **Sent encrypted.** Requests go out over HTTPS only.

Encryption does not help against someone who uses your unlocked computer under your account. And if you move to a new computer, the old data cannot be opened there, unless you saved it as a file first.

**Your data** on the Today page saves all your moves as a file, for a backup or another computer, and loads such a file again. If the file names a service other than yours, the app asks you before it contacts it. The file holds names, addresses and the keys to requests you have sent, and it is not encrypted. Keep it somewhere safe and delete it when you no longer need it.

## What the service and movers receive

- A random number such as `BM-7K2M-Q4XT`, made for one move and tied to no account
- The town of the pick-up and the delivery, in Germany with the postal code. A mover needs it to work out the way and name a price that holds. In other countries the postal code stays with you, because in some of them it names a single street
- Whether the move crosses a customs border, because the mover then needs papers. It follows from the two countries and tells nothing new about you
- Floors, lifts, type of building, distance to the van
- Dates, the list of things, and extra help you would like. The names you type for your own things do not go to a service. It gets only their size and number, and movers read "other piece of furniture"

The app shows this list before you send it, and asks for your consent. Your own notes are not in it and stay on your computer.

If you tick the extra box, the map on the website shows your request to everyone: the two regions in Germany or the two towns elsewhere, never the full postal code, whole cubic metres, how many days would suit, and whether a van was found. Outside Germany, only towns with at least 50,000 people appear there. Without the tick it stays off the map. Deleting the move takes it off again.

Whoever runs the service can get an email when there are new requests. It says how many, and nothing about them.

To ask movers, the service sends them the loads of one van by email. Whoever runs it can do that by hand or let it happen by itself once the van is full enough. The email lists each load by its number, with postal code and town, floors, dates and things, and no name. The people in a van do not learn who the others are. Sent by itself, it goes to ten movers at a time at most. It stays in their mailboxes and in the "sent" folder of the service after you withdraw the request.

Of the movers' answers, the service stores price, day and insurance, never the email itself.

### The service at api.bundlemove.com

It runs with an extended version of Bundlemove whose code is not public. It receives exactly what is listed above, because your app decides that, and its code is public. With these details it does a little more:

- It is a messenger: it passes your request on and brings the offers back. A load that fills a van on its own can go to movers at once. For any other, it looks for a shared van first. If there is none 21 days before your first possible day, it asks movers for your load alone
- Every request is approved by a person for now. Later it may send by itself, and only to movers for whom public pages showed a real company that says it insures the load. If they decline, it can ask others, and it can ask a mover once for a better price. That email names the van and a price, and nothing about you
- If a mover has a question about your load, it passes a short summary on to your app, without the mover's phone number, email or links. If it is not clear whose load is meant, the question waits for us
- It keeps figures about finished vans for one year: volume, kilometres, number of people, countries and price. No number of a request, no town and no name is among them. We use them to fill vans better
- It stores what public pages say about a mover: rating, services, whether the company is real and insured

The service also notes when your app picked up the message that no van was found.

The service stores no IP addresses. To limit floods, it counts calls per address in memory, for one hour at most.

## When you ask movers yourself

No service is involved. The app writes the request from the same list as above, so it holds no name, no street and none of your notes. Before it can go out, you enter the email address where movers should answer. It is stored encrypted in `private.db` on your computer and stands in the request. Only the movers you write to see it, along with the name set in your mailbox. Several movers in one email don't see each other. The answers and prices you note stay on your computer, encrypted, and go when you delete the move.

You send your address only after you have chosen a mover.

## When a mover learns who you are

With a service: after everyone in the bundle has accepted, you get the mover's contact details. The app writes an email with your address, and you send it from your own mailbox to the mover.

## Deleting

**Delete everything** on the Today page removes all your moves at once. Deleting a move removes it from your computer and withdraws the request from the service, with any drafts about it. Requests, with the prices, questions and messages about them, are deleted by themselves 7 days after their last possible day, and the log of what happened after 30 days. While a request is there, the service at api.bundlemove.com also keeps a step by step record of it: what arrived, what was answered, what was written to movers and when. Nothing is in it that was not in the request or in those messages, it is encrypted, only the owner of the service can open it, and it is deleted with the request. The service counts how many calls it answered and which errors occurred, without who made them, for 30 days. As soon as a transport is agreed, the service deletes the list of things, the floors and the extra help, the texts to movers and the other prices. A confirmed transport can no longer be withdrawn from the service, but you can still delete your own copy.

**Stop everything** on the same page ends all of it with one press: no more requests, no talks about prices, no search for answers, no shared van. Requests at a service are withdrawn and your permission ends. What has been sent cannot be called back; the page shows how many movers have a request. Your assistant can press it for you, but only you can switch on again.

## Where data can go to others

- **Your agent.** If you use Bundlemove in Claude Code, Claude desktop, Cursor or Codex, the provider sees what you write there. The dashboard itself uses no AI.
- **Asking movers through your agent.** Your agent shows you the request and asks for your yes. It covers that message and at most 5 movers, or, if you choose so, all your moves until you take it back ([the permission](../TERMS.md)). Only then does it get their addresses, send the request from the mailbox you connected and read the answers there. Bundlemove stores the kind of mailbox, such as Gmail, not its address, and when you said yes. Under **Your data** you see who received the request. The provider of your agent and of the connection sees these emails. The request names town, postal code in Germany, floors, dates and furniture, not your name or street. Your agent does not see the email address you entered in the dashboard. Movers answer to the mailbox the request came from. Your mail account shows your name and address to the movers, as with every email. For a contact form, you decide which contact details go in. Bundlemove itself has no access to your mailbox.
- **Checking movers.** Your agent looks companies up on public pages, by company name and town. It puts nothing about you or your move into a search. Bundlemove stores what it found, encrypted: rating, services, whether the company is real and insured, and the addresses of the pages.
- **Searching for movers.** The rough position of the two towns goes to OpenStreetMap's Overpass service, and as with any website it sees your internet address. It learns nothing else about the move. The app asks only when you press the search button or your agent searches for you. Your agent also searches Google or Bing, and opens the websites of the companies. Only the name of the town goes into that search, never your name, your address or what you are moving.

## If you run a service

A random number makes data harder to link to a person, but data protection rules still apply: a route, a date and a list of furniture can still point to someone, and movers' contact details can be personal data too. You will need a legal basis, a privacy notice, an imprint and contracts with your hosting company. Have them checked by a lawyer. This page describes the software and is not legal advice.
