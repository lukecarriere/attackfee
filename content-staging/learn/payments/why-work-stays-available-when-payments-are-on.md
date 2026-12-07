---
title: Why work stays available when payments are on
description: A paid path, when it is on, is an alternative for automated clients. Work remains an allowed way to earn a pass. People never pay money. Their browser uses the work path.
hub: payments
slug: why-work-stays-available-when-payments-are-on
type: intention
order: 160
related:
  - /learn/payments/why-a-paid-path-exists
  - /learn/payments/how-does-a-paid-write-work
  - /learn/payments/how-to-request-a-work-only-challenge
  - /learn/concepts/why-browsers-earn-a-pass-in-the-background
  - /learn/agents/how-agents-write-to-an-attackfee-site
  - /docs/agent
audience: both
status: published
schema: WebPage
faq:
  - q: "Can an agent still do the work when payments are on?"
    a: "Yes. A 402 includes a challenge URL for the work path. The agent can also request a work-only challenge."
  - q: "Do people have to pay when payments are on?"
    a: "No. People never pay money. Their browser earns a work pass in the background."
  - q: "What if I self-host and never turn payments on?"
    a: "A self-hosted issuer uses a stub backend by default. Agents can still write by doing the work. The WordPress plugin takes no payments itself."
  - q: "Is the work path a fallback only when payment fails?"
    a: "No. Work is an allowed path on a correctly configured issuer, not only an error case."
---

# Why work stays available when payments are on

A paid path exists so an automated client can pay per write over HTTP 402 instead of doing background work, when payments are on. It does not replace the work path. Work stays an allowed way to earn a pass. People never use the paid path and never pay money.

On attackfee.dev, a client that sends `Attackfee-Client: agent` and writes without a pass gets HTTP 402. That response includes a way to pay, and it includes a challenge URL for the work alternative. The client can also request a work-only challenge. A person's browser does not take the paid path. It earns a work pass in the background, good for 20 actions for 15 minutes unless the site changed that.

Payments are on for attackfee.dev. A self-hosted issuer uses a stub backend by default. The WordPress plugin takes no payments itself. In those installs, work is the path that is actually live. Even when payment is live, a correctly configured issuer still allows work. If a payment does not complete, redeem does not issue a pass, and the client can still earn one with work.

## Where Attackfee fits

See [Why a paid path exists alongside background work](/learn/payments/why-a-paid-path-exists), [How to request a work-only challenge](/learn/payments/how-to-request-a-work-only-challenge), and [Why browsers earn a pass in the background](/learn/concepts/why-browsers-earn-a-pass-in-the-background).
