# Privacy

[Deutsch](datenschutz.md)

Bundlemove is built so that the service never receives the details that identify you.

## What stays on your computer

Your name, phone number, email address, streets, full postal codes and cities are stored in one encrypted file, `private.db`, in the folder `.bundlemove` in your user folder. Only the dashboard on your computer reads it. Tests fail if the code that talks to the service or to your agent starts to read it.

## How it is protected

- **Stored encrypted.** Personal details, moves, requests, offers and movers' contact details are encrypted with AES-256-GCM. What stays readable are random numbers, stages, times, amounts and how many kilometres away a mover is.
- **The key stays with your computer.** Windows data protection, the macOS keychain or the Linux secret service guards it. A copy of the folder, from a backup or a stolen disk, cannot be read elsewhere. If a system has none of these, the app says so when it starts, and the key then lies next to the data.
- **Not in a cloud folder.** The data is kept apart from the program, because the desktop is often copied to OneDrive or iCloud.
- **Sent encrypted.** Requests go out over HTTPS only.

Encryption does not help against someone who uses your unlocked computer under your account. And if you move to a new computer, the old data cannot be opened there, unless you saved it as a file first.

**Your data** on the Today page saves all your moves as a file, for a backup or another computer, and loads such a file again. If the file names a service other than yours, the app asks you before it contacts it. The file holds names, addresses and the keys to requests you have sent, and it is not encrypted. Keep it somewhere safe and delete it when you no longer need it.

## What the service and movers receive

- A random number such as `BM-7K2M-Q4XT`, made for one move and tied to no account
- In Germany, the first two or three digits of each postal code and the region's name. In other countries, the town. If it has fewer than 50,000 people, the next larger one within 30 km is named instead; where there is none, the town itself
- Whether the move crosses a customs border, because the mover then needs papers. It follows from the two countries and tells nothing new about you
- Floors, lifts, type of building, distance to the van
- Dates, the list of things, extra help you would like, and your note

The app shows this list before you send it, and asks for your consent. Names, streets, emails, phone numbers and links it recognises are removed from your note. It cannot recognise every one, so read the note once more.

If you tick the extra box, the map on the website shows your request to everyone: the two regions in Germany or the two towns elsewhere, whole cubic metres, how many days would suit, and whether a van was found. Outside Germany, only towns with at least 50,000 people appear there. Without the tick it stays off the map. Deleting the move takes it off again.

Whoever runs the service can get an email about each new request. It holds the points above without your note, and it can stay in their mailbox after you withdraw the request.

To ask movers, the service sends them the loads of one van by email. Whoever runs it can do that by hand or let it happen by itself once the van is full enough. The email lists the rough areas, floors, dates and things, and no name. Your note is included only when a person sends it. Sent by itself, it goes to ten movers at most. It stays in their mailboxes and in the "sent" folder of the service after you withdraw the request.

The service also notes when your app picked up the message that no van was found.

The service stores no IP addresses. To limit floods, it counts calls per address in memory, for one hour at most.

## When you ask movers yourself

No service is involved. The app writes the request from the same list as above, so it holds no name, street or full postal code. You send it from your own mailbox, so the movers you write to see your email address and the name set there. Several movers in one email don't see each other. The answers and prices you note stay on your computer, encrypted, and go when you delete the move.

You send your address only after you have chosen a mover.

## When a mover learns who you are

With a service: after everyone in the bundle has accepted, you get the mover's contact details. The app writes an email with your address, and you send it from your own mailbox to the mover.

## Deleting

**Delete everything** on the Today page removes all your moves at once. Deleting a move removes it from your computer and withdraws the request from the service, with any drafts about it. Requests are deleted by themselves 30 days after their last possible day, and the log of what happened after 90 days. A confirmed transport can no longer be withdrawn from the service, but you can still delete your own copy.

## Where data can go to others

- **Your agent.** If you use Bundlemove in Claude Code, Claude desktop, Cursor or Codex, the provider sees what you write there. The dashboard itself uses no AI.
- **Asking movers through your agent.** Your agent shows you the request and asks for one yes. It covers that message and at most 5 movers. Only then does it get their addresses, send the request from the mailbox you connected and read the answers there. Bundlemove stores the kind of mailbox, such as Gmail, not its address, and when you said yes. Under **Your data** you see who received the request. The provider of your agent and of the connection sees these emails. The request names the rough area, floors, dates and furniture, not your name or street. Your mail account shows your name and address to the movers, as with every email. For a contact form, you decide which contact details go in. Bundlemove itself has no access to your mailbox.
- **Searching for movers.** The rough position of the two towns goes to OpenStreetMap's Overpass service, and as with any website it sees your internet address. It learns nothing else about the move. The app asks only when you press the search button or your agent searches for you.

## If you run a service

A random number makes data harder to link to a person. It does not make the GDPR go away: a route, a date and a list of furniture can still point to someone, and movers' contact details can be personal data too. You will need a legal basis, a privacy notice, an imprint and contracts with your hosting company. Have them checked by a lawyer. This page describes the software and is not legal advice.
