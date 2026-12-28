# Privacy

[Deutsch](datenschutz.md)

Bundlemove is built so that the service never receives the details that identify you.

## What stays on your computer

Your name, phone number, email address, streets, full postal codes and cities are stored in one file, `data/private.db`. Only the dashboard on your computer reads it. Tests fail if the code that talks to the service, to your agent or to an AI starts to read it.

## What the service and movers receive

- A random number such as `BM-7K2M-Q4XT`, made for one move and tied to no account
- The first two or three digits of each postal code, and the region's name
- Floors, lifts, type of building, distance to the van
- Dates, the list of things, extra help you would like, and your note

The app shows this list before you send it, and asks for your consent. Names, streets, emails, phone numbers and links it recognises are removed from your note. It cannot recognise every one, so read the note once more.

The service also notes when your app picked up the message that no van was found.

The service stores no IP addresses. To limit floods, it counts requests per address in memory for one minute.

## When a mover learns who you are

After everyone in the bundle has accepted, you get the mover's contact details. The app writes an email with your address, and you send it from your own mailbox to the mover.

## Deleting

Deleting a move removes it from your computer and withdraws the request from the service, with any drafts about it. Requests are deleted by themselves 30 days after their last possible day. A confirmed transport can no longer be withdrawn from the service, but you can still delete your own copy.

## Where data can go to others

- **AI.** If you use *Fill in with Claude* or *ChatGPT*, your text goes to that provider after recognised names, streets, emails and numbers are removed. If you talk to Bundlemove in Claude Code, Claude desktop or Codex, the provider sees what you write there.
- **Speaking.** The app uses speech recognition on your computer where the browser offers it. Where it doesn't, the app tells you that the recording would go to the browser's maker, and asks first.
- **Searching for movers.** The area you search in goes to OpenStreetMap's Overpass service.

## If you run a service

A random number makes data harder to link to a person. It does not make the GDPR go away: a route, a date and a list of furniture can still point to someone, and movers' contact details can be personal data too. You will need a legal basis, a privacy notice, an imprint and contracts with your hosting company. Have them checked by a lawyer. This page describes the software and is not legal advice.
