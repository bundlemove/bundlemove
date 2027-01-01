# Help

[Deutsch](hilfe.md)

## It doesn't start

| What you see | What to do |
| --- | --- |
| `Bundlemove needs Node.js 22.13 or newer` | Install the current version from [nodejs.org](https://nodejs.org), then open a new terminal |
| `npm` is not recognised or not found | Node.js is missing, or the terminal was open while you installed it. Open a new one |
| PowerShell says running scripts is disabled | Type `npm.cmd run demo` instead of `npm run demo` |
| `Port 5252 is in use` | Another program uses it. Choose another port, see below |
| The browser doesn't open | Copy the address after `Open:` from the terminal |
| "This dashboard is locked" | Run `npm start` again. It opens the page with your key |
| `its key is not available here` | See [Data that cannot be opened](#data-that-cannot-be-opened) |

Another port, here 5260:

```bash
# macOS and Linux
PORT=5260 npm start
```

```powershell
# Windows PowerShell
$env:PORT=5260; npm start
```

The links your agent gives you always use port 5252.

## The agent doesn't know Bundlemove

1. Check that `node --version` shows 22.13 or newer.
2. Claude Code asks once whether it may use the server in this folder. `/mcp` shows whether it is connected.
3. In Cursor, look in the MCP settings and switch `bundlemove` on.
4. In Claude desktop and Codex, add the lines from `npm run connect`, then quit the program completely and start it again.
5. If you installed Node.js with a version manager, the agent may not find `node`. Put the full path to it in the configuration.
6. If you moved the folder, run `npm run connect` again, because the path has changed.

The links from your agent work only while the dashboard is running. Start it with `npm start`.

## My agent can't write to the movers

Bundlemove has no mailbox of its own. Your agent needs a connection to yours.

1. In Claude, open Settings, Connectors, and connect Gmail or Microsoft 365. Claude Code uses the same connectors if you are signed in with your Claude account. `/mcp` shows them.
2. For another mailbox, or in Cursor and Codex, add an MCP server for email that you trust.
3. For contact forms, the agent needs a browser, such as Claude in Chrome.
4. Without any of these, send the requests from the dashboard. Your agent can still note the prices if you tell it what the movers answered.

Bundlemove tells the agent to show you companies and text before it sends. Your agent may also ask before it uses the mailbox. Leave that question switched on.

## I can't send my request

Without a service, you ask movers yourself: the app finds companies nearby and writes the request, and you send it from your mailbox. If the search finds nobody, add a company by hand.

To bring your load together with other people's, the app needs a service. If you know the address of one, run `npm run service https://hub.example.com` with that address. `npm run service` without an address disconnects it again.

## Where is my data?

In the folder `.bundlemove` in your user folder, not in the program folder. The demo has its own folder inside it, `demo`. To delete everything, first delete requests you have sent in the app, so that they are withdrawn from the service. Then stop the app and delete the folder.

## Data that cannot be opened

The data is encrypted, and the key belongs to the computer and user account it was created on. Copied to another computer, it stays unreadable. Nobody can restore it for you.

To use your moves on another computer, choose **Save as a file** under **Your data** on the Today page of the old one, and **Load a file** on the new one. The file is not encrypted, so keep it safe.

If you don't need the old data, stop the app, rename the folder `.bundlemove` and start again. Bundlemove then creates a new one.

On Linux, the key goes into the secret service through `secret-tool`. If that is missing, the app says so at the start, and the key lies next to the data.

## Updating

Stop the app, run `git pull` in the folder and start it again. If you downloaded the ZIP, download the new one. Your data stays where it is.

## Something else

[Open an issue](https://github.com/bundlemove/bundlemove/issues/new/choose), in German or English, without real names or addresses. Or write to info@bundlemove.com.
