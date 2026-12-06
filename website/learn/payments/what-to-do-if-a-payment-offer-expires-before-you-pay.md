---
title: What to do if a payment offer expires before you pay
description: If a 402 offer expires before you complete the payment, get a fresh 402 and use the new offer. Do not complete the old one. This is not the same as a paid pass expiring after redeem.
hub: payments
slug: what-to-do-if-a-payment-offer-expires-before-you-pay
type: edge-case
order: 140
related:
  - /learn/payments/how-does-a-paid-write-work
  - /learn/payments/paid-pass-reuse-and-expiry
  - /learn/payments/how-to-run-the-agent-payment-example
  - /learn/payments/what-happens-if-a-payment-step-is-interrupted
  - /learn/payments/v1-price-endpoint
  - /learn/payments/what-is-http-402
  - /docs/agent
audience: agents
status: published
schema: WebPage
faq:
  - q: "Is this the same as a paid pass expiring?"
    a: "No. This is the offer in the 402, before redeem. A paid pass, once issued, lasts at most 60 seconds and covers one write."
  - q: "What does the official example do?"
    a: "If the offer expires first, it fetches a fresh 402 and uses the new offer. It does not complete the old one."
  - q: "Where do I read a current price?"
    a: "At /v1/price, and in a fresh 402 body. Do not hardcode the figure."
  - q: "Do people face an expiring offer?"
    a: "No. People never pay money. Their browser earns a work pass in the background."
---

# What to do if a payment offer expires before you pay

An HTTP 402 offer is only good until it expires. If you have not completed the payment by then, do not finish the old offer. Ask for a fresh 402 and use the new offer. Current prices are also at `/v1/price`. Do not hardcode the figure.

The official example in `examples/agent-pay-402` does this: if the offer expires first, it fetches a fresh 402 and continues from that response. It does not complete the old offer.

This is not the same as a paid pass expiring after redeem. Once a payment has been redeemed, the pass covers one write and lasts at most 60 seconds. An expired offer never issued that pass. If the payment does not complete, redeem does not issue a pass, and the write is refused. Work at the challenge URL remains an allowed path. People never pay money.

## Where Attackfee fits

See [Paid pass reuse and expiry](/learn/payments/paid-pass-reuse-and-expiry) and [How to run the agent payment example](/learn/payments/how-to-run-the-agent-payment-example).
