# Security

Please report weaknesses privately, not in a public issue: through [GitHub's security form](https://github.com/bundlemove/bundlemove/security/advisories/new) or by email to info@bundlemove.com. German or English.

Say what you did, what happened and which version or commit you used. Please use invented data.

## What counts

- Anything that lets a name, phone number, email or address leave the computer, or reach the agent, before the person sends it
- Reading stored data without the key
- Another website or another computer getting into the dashboard
- Seeing or changing other people's requests on a service
- An agent sending a request or accepting an offer

## What we know about

- Someone who uses your unlocked computer under your account can open the app.
- If a system offers no key store, the key lies next to the data. The app says so when it starts.
- Free text is cleaned by rules, and they do not recognise every name. The app shows the text before it is sent. The usual ways of writing emails, phone numbers and streets are covered, a clever disguise may not be.
- A service cannot tell an invented request from a real one. It limits how many come from one connection and how many it keeps, but a large network of computers can still slow it down.
- The dashboard's key lies in your data folder and in your browser. Another program running under your account can read both.

`tests/attack.test.mjs` holds the attacks we tried ourselves.

[Privacy](docs/privacy.md) explains the design. Only the latest version gets fixes. Please test on your own installation and not on a service that belongs to someone else.
