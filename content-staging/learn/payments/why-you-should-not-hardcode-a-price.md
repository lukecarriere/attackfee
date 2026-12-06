---
title: Why you should not hardcode a price
description: Read the current offer from /v1/price or from a fresh 402. The converted figure can be hidden when the rate is not fresh. Do not put a dollar amount in your client. People never pay money.
hub: payments
slug: why-you-should-not-hardcode-a-price
type: intention
order: 150
related:
  - /learn/payments/v1-price-endpoint
  - /learn/payments/what-fields-v1-price-returns
  - /learn/payments/when-the-converted-price-is-hidden
  - /learn/payments/how-does-a-paid-write-work
  - /learn/payments/what-to-do-if-a-payment-offer-expires-before-you-pay
  - /docs/ask
audience: agents
status: published
schema: WebPage
faq:
  - q: "Where should a client read the price?"
    a: "From /v1/price, from the 402 body, or from /.well-known/attackfee.json. Trust a fresh response, not a number in your source."
  - q: "What if the converted figure is missing?"
    a: "The issuer hides it when the rate is not fresh. Re-fetch /v1/price. Do not invent a stand-in dollar amount."
  - q: "Can I cache a price for a long time?"
    a: "No. Offers expire, and the current figure can change. Get a fresh 402 if the offer you held is no longer valid."
  - q: "Do people need this number?"
    a: "No. People never pay money. Their browser earns a work pass in the background."
---

# Why you should not hardcode a price

An automated client should read the current offer from the site, not from a number in its own source. On attackfee.dev, that means `GET /v1/price`, the body of a fresh HTTP 402, or `/.well-known/attackfee.json`. The figure can change, and an offer can expire. A hardcoded amount will go stale.

`/v1/price` also hides the converted figure when the rate is not fresh. In that case, re-fetch the endpoint. Do not invent a stand-in dollar amount, and do not paste a past figure into a client, a blog post, or a learn page.

People never pay money. Their browser earns a work pass in the background. The paid path is for automated clients that opt into it, when payments are on. Typical self-hosted and WordPress installs do not take that payment themselves.

## Where Attackfee fits

See [How to read /v1/price](/learn/payments/v1-price-endpoint), [What fields /v1/price returns](/learn/payments/what-fields-v1-price-returns), and [When the converted price is hidden](/learn/payments/when-the-converted-price-is-hidden).
