# Running a Bundlemove service

You may run one for any purpose that is not commercial. For a commercial one, ask first at info@bundlemove.com, see the [license](../LICENSE). The service at api.bundlemove.com uses an extended version that is not in this repository. This page describes what you find here.

A service, called a hub in the code, is the same app on a server. It collects requests without names, suggests bundles and passes offers back. The person running it asks the movers.

## Set it up

1. Rent a server in the EU and turn on its disk encryption if offered. Make a key with `openssl rand -hex 32`, keep a copy in your password manager, and give it to the service as `BUNDLEMOVE_KEY`, for example through a systemd `EnvironmentFile` only root can read. The stored data is encrypted with it. Without it, the data is lost for good.
2. On that server, with Node.js 22.13 or newer, clone the repository and run `node bin/bundlemove.mjs owner --host=hub.example.com --no-open`, with the public host name of your service. From then on it takes requests from other people's apps. This switches on the owner's side, which nobody else gets to see: there is no button for it in the app. Keep it running with systemd or a similar tool. It listens on `127.0.0.1:5252` only.
3. Open the dashboard from your own computer through an SSH tunnel: `ssh -L 5252:127.0.0.1:5252 you@server`, then the link the server printed.
4. Put an HTTPS proxy in front that passes on **only** `/hub/v1/`. With Caddy:

   ```caddy
   hub.example.com {
     handle /hub/v1/* {
       reverse_proxy 127.0.0.1:5252
     }
     respond 404
   }
   ```

   The dashboard also refuses requests under a public host name, so it stays closed if the proxy is set up wrongly. The proxy must set `X-Forwarded-For`; Caddy does. The limits against floods count by it: 60 calls a minute and 20 new requests an hour for one connection. A service keeps 5,000 requests at most.
5. Turn off or shorten the proxy's access log. Otherwise it keeps the IP addresses the app avoids storing.
6. Senders run `npm run service https://hub.example.com` once. To make your service the default for everyone, set `hub_url` in `src/settings.mjs`.

## On a web hosting plan with Node.js

A plan that runs Node.js apps is enough; you need no server of your own. The start file is `bin/service.mjs`. It answers only `/hub/v1/` and has no dashboard. It takes its settings from the environment:

| Variable | Meaning |
| --- | --- |
| `BUNDLEMOVE_HOST` | The public host name, for example `hub.example.com` |
| `BUNDLEMOVE_HOME` | Folder for the encrypted data, outside the website's folder |
| `BUNDLEMOVE_KEY_FILE` | File for the key, outside the website's folder and the data folder. The first start makes it. Keep a copy: without it, the data is lost for good. |
| `BUNDLEMOVE_OWNER` | The line the next step prints |
| `PORT` | Usually set by the hosting company |

On your own computer, run this once and give the service the line it prints:

```sh
node bin/bundlemove.mjs owner --service=https://hub.example.com
```

Your dashboard then shows the requests on the server under **Owner**. The key for it is made on your computer and stays there, encrypted. The server knows only its hash. `node bin/bundlemove.mjs alert …` also sets up the emails on the server; your mailbox password goes there over HTTPS and is stored encrypted. `owner --off` disconnects this computer.

## Check it

Check it from outside: `curl https://hub.example.com/hub/v1/briefs/BM-AAAA-AAAA` should answer `{"error":"not_found"}`, and `https://hub.example.com/api/moves` should answer 404. `https://hub.example.com/hub/v1/health` answers `{"ok":true}` while everything works.

## The owner's side

`npm run owner` opens your dashboard with a **Customer | Owner** switch at the top. `npm run owner -- --off` hides it again. To try it with invented requests, run `npm run owner:demo`.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/requests-en-dark.png">
  <img src="images/requests-en-light.png" alt="All requests in one table with stage, days left and whether the person has been told">
</picture>

The code of this version is public, so anyone can run a non-commercial service of their own. They see the requests sent to theirs, never the ones sent to yours. Keep the link with your key to yourself: whoever has it, and access to the server, sees everything.

## The daily work

Start with **Requests**. It lists everything with its deadline, 14 days before the earliest moving day. A week before the deadline a request shows up under *Today*. If there is still no offer on that day, the notice goes out by itself; *Tell them now* sends it sooner. You cannot reach people directly, because you don't know who they are: their app asks the hub once an hour while it runs. The table shows whether it has picked the notice up.

<picture>
  <source media="(prefers-color-scheme: dark)" srcset="images/bundle-en-dark.png">
  <img src="images/bundle-en-light.png" alt="A bundle with loads in a van, two quotes and each load&apos;s share of the price">
</picture>

1. **Bundles** suggests loads that fit together. Create a bundle.
2. Pick movers. Drafts appear in the **Outbox**. Approve them and send them from your mail app. A mover with a running offer or a confirmed transport cannot be removed.
3. Enter the quotes that come back and choose one. Each sender sees their share.
4. If everyone accepts, the bundle is confirmed and a confirmation for the mover waits in the Outbox. If someone declines, the loads go back to waiting.

Movers found on OpenStreetMap have not asked for your email. Many countries have strict rules about emails nobody asked for, to businesses as well. Get advice before writing to companies you have no contact with, or call or sign up partners first.

## An email for every new move

Your service can email you when somebody posts a move. Run this on the server, with your address and your mail provider's server for outgoing mail:

```sh
node bin/bundlemove.mjs alert you@example.com smtp.example.com
```

It asks for the mailbox password without showing it, sends an example, and stores the password encrypted only if that worked. The connection is encrypted (port 465). `--lang=de`, `es`, `fr` or `ar` changes the language, `--to=` sends to another address, `--show` prints an example without sending anything, and `--off` ends the emails and deletes the password.

Several moves within a minute come in one email. If the mail server cannot be reached, the service tries again every five minutes. The email says how many moves are new and nothing about them, so that nothing about other people stays in your mailbox. The details are in your dashboard.

With an agent connected to your mailbox, you don't have to type the prices in: ask it "Any answers about my vans?". It notes what the asked movers wrote, and you choose. It counts only requests marked as sent in the Outbox. Conditions in a mail, such as an extra charge for stairs, are told to you and not stored.

## Asking movers by itself

On the page **Bundles** you see each van that is filling up: route, days, people, volume, how full it is and when movers are asked. A van is ready at 80% of its volume, or 21 days before its first possible day with two people or more. Long, well filled trips stand first, because movers like them best, and they take in moves on their way.

Without the switch, you bundle the loads and approve each request yourself. With it, the service does this: it bundles the loads as soon as a van is ready and emails the request from the same mailbox to at most ten movers from your list within 120 km of the route, licensed and insured ones first. You get an email each time.

- It is off until you press **Switch on**. Switched off, what has not gone out becomes a draft again.
- Each mover gets one email per van, and the service sends at most 50 a day. Movers marked "do not contact" get none.
- It asks only movers in your list that have an email address. Look for them on the page **Movers** first.
- If somebody declines or you undo a bundle, its loads wait for you and are not sent round again by themselves.
- The senders' own notes never reach the service. The emails hold town, in Germany with the postal code, floors, dates and things.
- Answers come to your mailbox. Enter the prices in the dashboard and choose one there.

The email asks for a quote and nothing else. If a mover does not want such emails, mark it "do not contact".

## The protocol

All bodies are JSON. The sender's app makes a secret and sends only its SHA-256 hash as `key`. Later calls carry the secret as `Authorization: Bearer <secret>`.

| Call | Purpose |
| --- | --- |
| `POST /hub/v1/briefs` with `{brief, key}` | Hand in a request |
| `GET /hub/v1/briefs/:id` | Status, offer, and `notice: true` once no van was found in time |
| `POST /hub/v1/briefs/:id/answer` with `{accept}` | Accept or decline |
| `DELETE /hub/v1/briefs/:id` | Withdraw |
| `…/hub/v1/owner/…` | The owner's pages, only with the owner's key |
| `GET /hub/v1/health` | `{"ok": true}` while the service can answer, for a program that watches it |
| `GET /hub/v1/map` | For the map on the website: requests whose sender agreed to it, with region (Germany) or town (elsewhere, from 50,000 people), whole cubic metres, number of days and stage |

Fields outside the allowlist in `readBrief` (`src/move.mjs`) never get stored. Each address may make 60 calls a minute and hand in 20 requests an hour. Any website may call the public part, so a form on your own site works. The owner's part answers no website.

## Before you open it to the public

You need an imprint, a privacy notice, terms that say you only introduce people, and hosting in line with data protection rules. See [privacy](privacy.md). That includes a data processing agreement with your hosting company, a record of processing and a plan for data breaches. The request to movers says that their contact details come from public sources. Back up the folder `~/.bundlemove`, and keep the key somewhere else.
