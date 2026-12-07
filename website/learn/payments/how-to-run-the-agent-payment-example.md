---
title: How to run the agent payment example
description: The repo ships a runnable client in examples/agent-pay-402. From a clone, run npm install, then use the example to pay one live offer, redeem a one-use pass, and retry the write. People never pay money.
hub: payments
slug: how-to-run-the-agent-payment-example
type: how-to
order: 120
related:
  - /learn/payments/how-does-a-paid-write-work
  - /learn/payments/what-kinds-of-payment-can-an-agent-use
  - /learn/agents/agent-sdk
  - /learn/agents/an-agent-that-pays-for-one-write
  - /learn/payments/how-to-test-an-agent-402-on-the-demo
  - /learn/payments/what-happens-if-a-payment-step-is-interrupted
  - /docs/agent
  - /demo
audience: agents
status: published
schema: WebPage
faq:
  - q: "Does the official agent SDK pay the offer for me?"
    a: "No. createAgent does the work and retries once. The payment path is this example, not the SDK itself."
  - q: "Do I need a separate build step to run the example scripts?"
    a: "No. After npm install, the scripts import the repo TypeScript sources. If you run the example test suite from a fresh checkout, the page-script package dist must exist first. The suite now builds that dist when it is missing."
  - q: "Where should I point the example?"
    a: "The hosted demo is the place to see a live 402. The default path is /demo/contact. The local demo uses a stub backend by default."
  - q: "Do people use this example?"
    a: "No. People never pay money. Their browser earns a work pass in the background."
---

# How to run the agent payment example

The official agent SDK does the work and retries once. It does not pay a 402 offer by itself. For that path, the repo ships a runnable client in `examples/agent-pay-402`. Use only payment methods the site lists as live in `/.well-known/attackfee.json`. People never pay money.

From a clone, run `npm install`. The example scripts import the repo's TypeScript sources and do not need a separate build step. Node 22.18 or later is required. If you run the example's test suite from a fresh checkout, `packages/widget/dist` must exist first, or the edge bundle used by that suite will not start. The suite now builds that dist when it is missing, and CI runs the suite before the project build.

The client posts a write with `Attackfee-Client: agent`, reads the 402, pays one live offer, redeems a pass, and sends the write again with `Authorization: Attackfee`. A paid pass covers one write and lasts at most 60 seconds. The example can refuse an offer above a cap you set, before anything is paid. Add `attackfee-test: 1` if you want the site to count the write in its test columns. Without that header, a paid write on a live site counts in the real daily counters.

Follow the example README in the repo for the exact flags and file setup. Do not hardcode a price; current prices are at `/v1/price`. Work at the challenge URL is always an allowed alternative. Typical self-hosted and WordPress installs do not take this payment themselves.

## Where Attackfee fits

See [How does a paid write work?](/learn/payments/how-does-a-paid-write-work), [How to use the Attackfee agent SDK](/learn/agents/agent-sdk), and the [agent docs](/docs/agent).
