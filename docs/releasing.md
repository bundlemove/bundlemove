# Releasing

For maintainers. A release is a tag and a GitHub release with one file, `bundlemove.mcpb`. There is no npm package.

1. Set the version in `package.json` and `CITATION.cff`, there with the date. The app takes it from `package.json`.
2. In `CHANGELOG.md`, give the version its date. Say what changed for people who use the app, and what someone who runs a service has to do.
3. Run `npm run site`, so that the questions and prices in the READMEs are current, and `npm run screenshots` if the look has changed.
4. Run `npm run bundle`. It packs `_bundle/bundlemove.mcpb` and writes its checksum into `server.json`. Commit that, and change nothing in `bin`, `src`, `web` or `reference` afterwards, or the checksum no longer fits.
5. Run `npm test`. Merge to `main` and wait until the tests pass on Windows, macOS and Linux.
6. Tag it and publish:

   ```bash
   git tag v0.1.0
   git push origin v0.1.0
   gh release create v0.1.0 --title "Bundlemove 0.1.0" --notes "See CHANGELOG.md" _bundle/bundlemove.mcpb
   ```

7. Tell the directories, see below.

Before 1.0, a new middle number can mean that stored data or the protocol in [hub.md](hub.md) has changed. The changelog says so.

## Directories

- **[MCP Registry](https://registry.modelcontextprotocol.io)**: `server.json` is the entry. The release with `bundlemove.mcpb` must be public first. Then `mcp-publisher login github` as `bundlemove`, and `mcp-publisher publish`. A version can't be changed later, only replaced by a newer one.
- **[Glama](https://glama.ai/mcp/servers)**: reads this repository. `glama.json` names who maintains it, and `Dockerfile` starts the server for its checks. Add the server there once. Later versions are found by themselves, but its own "release" is made under Admin, Dockerfile.

The website is published separately and by hand, see [website.md](website.md).

## When the repository goes public

`node scripts/set-repo.mjs` prints the commands that set the description, topics and private vulnerability reporting from `package.json`. The link in [SECURITY.md](../SECURITY.md) works only after the last one. Then:

- Protect `main`: require the test workflow and forbid force pushes.
- Under Settings, General, upload `docs/images/social-en.png` as the social preview.
