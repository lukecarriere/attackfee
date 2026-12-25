---
title: How to use the attackfee-agent-pay CLI
description: attackfee-agent-pay is the test command shipped in @attackfee/agent for sending repeated writes against a local demo. It supports --writes, --base, --path, --no-work, --json, and --help.
hub: payments
slug: how-to-use-the-attackfee-agent-pay-cli
type: how-to
order: 180
related:
  - /learn/agents/agent-sdk
  - /learn/payments/how-to-run-the-agent-payment-example
  - /learn/concepts/how-to-run-the-local-demo
  - /learn/concepts/how-to-install-attackfee-packages-from-npm
  - /learn/payments/how-to-test-an-agent-402-on-the-demo
  - /docs/agent
audience: agents
status: published
schema: WebPage
faq:
  - q: "Does attackfee-agent-pay spend real money?"
    a: "No. It runs against a local demo and uses the demo's local test payer. It is for tests."
  - q: "How is this different from examples/agent-pay-402?"
    a: "attackfee-agent-pay is the test CLI shipped inside @attackfee/agent for exercising a local demo. examples/agent-pay-402 is the separate runnable example in the repo for paying a live 402."
  - q: "How do I print the flags without sending a request?"
    a: "Run npx attackfee-agent-pay --help or -h. It prints usage and exits 0."
  - q: "What does --no-work do?"
    a: "It turns off the automatic fallback to background work when no paid offer is available."
---

# How to use the attackfee-agent-pay CLI

`@attackfee/agent` ships the `attackfee-agent-pay` command for exercising a local demo from the terminal. It sends repeated writes against a local server using the demo's local test payer. No real funds are used.

## Run it against the local demo

Start the local demo first (`npm run demo` on `http://localhost:8787`), then run the CLI from an npm install or from a repo clone:

```sh
npx attackfee-agent-pay --help
npx attackfee-agent-pay --writes 5
```

From a clone of the repository, the package script runs the same command:

```sh
npm run agent-pay -- --writes 5
```

## Available flags

- `--writes N`: how many writes to send (default `5`, max `100`).
- `--base URL`: site origin (default `http://localhost:8787`).
- `--path PATH`: protected route path (default `/contact`).
- `--issuer URL`: issuer root (defaults to `--base`).
- `--pay-url URL`: local test payer origin (defaults to `--base`).
- `--stats URL`: origin for `/demo/stats` (defaults to `--base`).
- `--form BODY`: URL-encoded form fields.
- `--field NAME`: field that receives unique text per write (default `message`).
- `--no-work`: skip the work path when no offer is available.
- `--json`: print the final report as JSON instead of formatted lines.
- `-h`, `--help`: print usage and exit `0` without sending any request.

People never pay money. When a real person opens the demo in a browser, their browser earns a work pass in the background.

## Where Attackfee fits

Use `attackfee-agent-pay` to test your local demo or local issuer setup. For the separate runnable example against a live 402, see [How to run the agent payment example](/learn/payments/how-to-run-the-agent-payment-example) and [How to use the Attackfee agent SDK](/learn/agents/agent-sdk).
