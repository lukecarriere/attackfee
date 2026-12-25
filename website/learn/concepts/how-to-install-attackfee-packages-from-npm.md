---
title: How to install Attackfee packages from npm
description: Four Attackfee packages are published on npm at 0.1.0: @attackfee/widget, @attackfee/server, @attackfee/agent, and @attackfee/mcp. The WordPress plugin and PHP library use separate install paths.
hub: concepts
slug: how-to-install-attackfee-packages-from-npm
type: how-to
order: 620
related:
  - /learn/concepts/self-hosting-attackfee
  - /learn/concepts/node-server-and-express
  - /learn/concepts/php-library
  - /learn/agents/agent-sdk
  - /learn/agents/mcp-server
  - /learn/wordpress/how-to-install-the-wordpress-plugin
  - /docs/self-hosting
  - /download
audience: both
status: published
schema: WebPage
faq:
  - q: "Which Attackfee packages are on npm?"
    a: "Four packages at version 0.1.0: @attackfee/widget, @attackfee/server, @attackfee/agent, and @attackfee/mcp."
  - q: "Is the WordPress plugin or PHP library on npm or a PHP registry?"
    a: "No. Download the WordPress plugin zip and its SHA-256 from the download page. The PHP library ships inside that zip under lib/server-php, or from a clone of the repo."
  - q: "Which packages include command-line tools?"
    a: "@attackfee/mcp ships attackfee-mcp and @attackfee/agent ships attackfee-agent-pay. Both print usage and exit when passed -h or --help."
  - q: "Can I still install from a git clone?"
    a: "Yes. From a clone of the repository, run npm install and npm run build, then install a package by local path."
---

# How to install Attackfee packages from npm

Four Attackfee packages are published on npm at version 0.1.0 under the `@attackfee` scope. Install only the pieces your site or client needs. The Node packages are licensed MIT.

```sh
npm install @attackfee/widget
npm install @attackfee/server
npm install @attackfee/agent
npm install @attackfee/mcp
```

Each package has one job:

- `@attackfee/widget` is `attackfee.js`, its worker scripts, and `LICENSES.txt` for forms. Your server serves those files from your own origin.
- `@attackfee/server` is the Node issuer and Express middleware. It serves `/v1/*` and the widget files.
- `@attackfee/agent` is the client for automated callers in Node. It also ships the `attackfee-agent-pay` command for local demo tests.
- `@attackfee/mcp` is the local stdio MCP server (`attackfee-mcp`) with Attackfee's three write tools.

Both CLI binaries accept `-h` and `--help`. Passing either flag prints usage and exits 0 before reading stdin or contacting any site.

The WordPress plugin and the PHP library are not on npm and are not on a public PHP registry. Download the WordPress plugin zip and its SHA-256 from the [download page](/download). The `Attackfee\Protocol` PHP library ships inside that zip under `lib/server-php`, or you can install its dependencies with Composer from a clone in `packages/server-php`.

You can still work from a clone of the repository. Run `npm install` and `npm run build`, then install any package under `packages/` by path. A clone is also what runs the local demo (`npm run demo`) and the local edge worker (`packages/edge-cf`).

## Where Attackfee fits

Use npm install when adding Attackfee to an existing Node app, agent, or MCP host. See [How to self-host Attackfee](/learn/concepts/self-hosting-attackfee) and the [self-hosting docs](/docs/self-hosting).
