# Releasing

For maintainers. A release is a tag and a GitHub release. There is no npm package.

1. Set the version in `package.json`, `CITATION.cff`, `src/mcp.mjs` (`serverInfo`) and `src/operate.mjs` (user agent, first two parts).
2. In `CHANGELOG.md`, give the version its date. Say what changed for people who use the app, and what someone who runs a service has to do.
3. Run `npm run site`, so that the questions and prices in the READMEs are current, and `npm run screenshots` if the look has changed.
4. Run `npm test`. Merge to `main` and wait until the tests pass on Windows, macOS and Linux.
5. Tag it and publish:

   ```bash
   git tag v0.1.0
   git push origin v0.1.0
   gh release create v0.1.0 --title "Bundlemove 0.1.0" --notes "See CHANGELOG.md"
   ```

Before 1.0, a new middle number can mean that stored data or the protocol in [hub.md](hub.md) has changed. The changelog says so.

The website is published separately and by hand, see [website.md](website.md).

## When the repository goes public

`node scripts/set-repo.mjs` prints the commands that set the description, topics and private vulnerability reporting from `package.json`. The link in [SECURITY.md](../SECURITY.md) works only after the last one. Then:

- Protect `main`: require the test workflow and forbid force pushes.
- Under Settings, General, upload `docs/images/social-en.png` as the social preview.
