---
title: How to configure and run attackfee-mcp
description: Configure attackfee-mcp as a local stdio MCP server, check usage with --help, and control request timeouts and daily counter files with environment variables.
hub: agents
slug: how-to-configure-and-run-attackfee-mcp
type: how-to
order: 170
related:
  - /learn/agents/mcp-server
  - /learn/agents/well-known-attackfee-json
  - /learn/concepts/how-to-install-attackfee-packages-from-npm
  - /learn/payments/v1-price-endpoint
  - /learn/concepts/how-to-check-a-pass-with-siteverify
  - /docs/mcp
audience: agents
status: published
schema: WebPage
faq:
  - q: "Does attackfee-mcp open a network port?"
    a: "No. It speaks JSON-RPC 2.0 on stdin and stdout, one message per line, and runs no network service of its own."
  - q: "What happens if I run npx attackfee-mcp --help?"
    a: "It prints usage and exits 0 before reading stdin. No tool call and no site request run."
  - q: "Can a site manifest redirect attackfee-mcp to another host?"
    a: "No. Fetches set redirect to error, and if the manifest's api field points to another origin, the tool call fails."
  - q: "How long does attackfee-mcp cache a site manifest?"
    a: "60 seconds per origin. Default request timeout is 5000 ms, overridable with ATTACKFEE_MCP_TIMEOUT_MS."
---

# How to configure and run attackfee-mcp

`@attackfee/mcp` ships the `attackfee-mcp` command. It is a local stdio MCP server that speaks JSON-RPC 2.0 on stdin and stdout, one message per line (protocol version `2025-06-18`). It does not listen on a port.

## Install and verify

Install the package from npm and check the binary with `--help`:

```sh
npm install @attackfee/mcp
npx attackfee-mcp --help
```

Passing `-h` or `--help` prints usage and exits `0` before reading stdin, so no site request runs. To register it in an MCP host config:

```json
{
  "command": "npx",
  "args": ["attackfee-mcp"]
}
```

From a clone of the repository, you can point `args` at `packages/mcp/src/server.ts` (or `packages/mcp/dist/index.js` after `npm run build`).

## Origin and network rules

Every tool call (`price_write_action`, `gate_form_write`, `verify_write_pass`) requires a `site` argument that is an absolute `http:` or `https:` origin. The server reads `<site>/.well-known/attackfee.json`, caches its `api` base for 60 seconds per origin, and calls only that origin's `/v1` API.

Two safeguards run on every outbound call:

- HTTP redirects are refused (`redirect: "error"`).
- If the manifest's `api` URL resolves to a different origin than `site`, the tool returns an error instead of calling the other host.

## Environment variables

- `ATTACKFEE_MCP_TIMEOUT_MS`: outbound fetch timeout in milliseconds. Defaults to `5000`.
- `ATTACKFEE_MCP_COUNTERS_FILE`: optional file path where per-UTC-day counters are written as JSON in addition to the JSON lines written to stderr.

Counters contain no caller ids. Nothing about the caller is sent to the target site or kept by the server.

## Where Attackfee fits

Use `attackfee-mcp` when an agent host needs standard MCP tools to check write prices, request a pass, or verify a pass against a site. For the conceptual overview, see [How the Attackfee MCP server works](/learn/agents/mcp-server) and the [MCP docs](/docs/mcp).
