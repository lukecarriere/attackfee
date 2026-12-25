---
title: How to run a local WordPress test site
description: From a clone, run packages/wp-attackfee/dev/setup-local-wp.sh to start a local WordPress site at http://127.0.0.1:8888 using PHP's built-in server and SQLite, with no MySQL or Docker required.
hub: wordpress
slug: how-to-run-a-local-wordpress-test-site
type: how-to
order: 150
related:
  - /learn/wordpress/how-to-install-the-wordpress-plugin
  - /learn/wordpress/wordpress-test-mode-is-work-only
  - /learn/concepts/how-to-run-the-local-demo
  - /learn/concepts/how-to-run-the-test-suite-from-a-clean-checkout
  - /learn/agents/how-to-use-the-agent-sdk-with-wordpress
  - /docs/wordpress
audience: owners
status: published
schema: WebPage
faq:
  - q: "Do I need MySQL or Docker to run the local WordPress test site?"
    a: "No. The script uses PHP's built-in web server and SQLite (requires PHP 8.1 or newer with pdo_sqlite, plus curl and unzip)."
  - q: "What URL does the local WordPress test site listen on?"
    a: "http://127.0.0.1:8888 by default. You can override the host and port with WP_HOST and WP_PORT."
  - q: "How do I stop the local WordPress server?"
    a: "Run packages/wp-attackfee/dev/setup-local-wp.sh stop."
  - q: "Where does the script store the local site and admin login?"
    a: "Under .wp-local/ inside the repo (or WP_LOCAL_DIR), with admin credentials written to .wp-local/ADMIN_CREDENTIALS.txt."
---

# How to run a local WordPress test site

To test the Attackfee WordPress plugin locally without setting up MySQL or Docker, run the dev script included in a clone of the repository (`packages/wp-attackfee/dev/setup-local-wp.sh`).

## Requirements

- PHP 8.1 or newer with the `pdo_sqlite` extension
- `curl` and `unzip`
- `npm run build` run in the repo first so the widget files exist

## Start and stop the site

```sh
packages/wp-attackfee/dev/setup-local-wp.sh
```

On the first run, the script downloads pinned versions of WordPress, the SQLite database integration plugin, and WP-CLI into `.wp-local/`, installs the site, links `packages/wp-attackfee`, and starts PHP's built-in server at `http://127.0.0.1:8888`. Admin credentials for local login are saved in `.wp-local/ADMIN_CREDENTIALS.txt`.

To stop the server:

```sh
packages/wp-attackfee/dev/setup-local-wp.sh stop
```

## Optional environment variables

- `WP_HOST` and `WP_PORT`: change the bind host and port (defaults `127.0.0.1` and `8888`).
- `WP_LOCAL_DIR`: store the throwaway WordPress install outside `.wp-local/`.

This script is for local development only. The plugin runs in work-only test mode against comments, login, and any optional surfaces you toggle under Settings, Attackfee.

## Where Attackfee fits

Use this local site to test theme forms, WordPress plugin options, or `@attackfee/agent` against `http://127.0.0.1:8888/wp-json/attackfee` before installing the official zip on a live WordPress site. See [How to install the Attackfee WordPress plugin](/learn/wordpress/how-to-install-the-wordpress-plugin) and [How to use the agent SDK with WordPress](/learn/agents/how-to-use-the-agent-sdk-with-wordpress).
