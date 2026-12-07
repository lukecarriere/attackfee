# Contributing

- Run `npm ci`, then `npm run setup`, then `npm test` before opening a change. Node 22.18 or newer. PHP 8.1 or newer with the sodium, xml, and mbstring extensions. `npm run setup` installs the PHP library and the Chromium headless shell (`npx playwright install chromium --only-shell`). It does not build.
- Public wording follows `docs/copy.md`. The copy lint keeps vendor names off public surfaces.
- Edit a page and its sitemap date updates from git. `website/lastmod.json` is only the pre-release baseline, so do not hand-edit it.
- `docs/copy.md`, `docs/adapters.md`, `docs/positioning.md`, and `docs/catalogs.md` are contributor docs. They are not pages for the public site.
- Tests and local runs use the stub backend and local test mints only, never real money or a live mint.
- Do not deploy, publish, change DNS, or change repository visibility.
- Report security issues privately to the maintainers, not in a public issue. See [SECURITY.md](SECURITY.md).

The repository and the Node packages are MIT (`LICENSE`). The WordPress plugin (`packages/wp-attackfee`) and `packages/server-php` are GPL-2.0-or-later.
