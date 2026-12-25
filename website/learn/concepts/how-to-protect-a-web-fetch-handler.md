---
title: How to protect a Web Fetch handler
description: @attackfee/server exports Attackfee.fetch (also named guardFetch) for standard Request to Response handlers outside Express. Reads pass through, and protected writes require a valid pass.
hub: concepts
slug: how-to-protect-a-web-fetch-handler
type: how-to
order: 660
related:
  - /learn/concepts/node-server-and-express
  - /learn/concepts/how-to-check-writes-on-your-server
  - /learn/concepts/how-to-set-trusted-proxies
  - /learn/concepts/how-to-mark-routes
  - /learn/concepts/how-to-install-attackfee-packages-from-npm
  - /docs/server
audience: owners
status: published
schema: WebPage
faq:
  - q: "Do I have to use Express with @attackfee/server?"
    a: "No. Attackfee.fetch (also exported as guardFetch) wraps any Web Fetch handler that takes a Request and returns a Response."
  - q: "What happens when a GET request hits Attackfee.fetch?"
    a: "If the route classifies as read, the handler runs directly with claims set to null and no pass check."
  - q: "Why should I pass remoteAddr to Attackfee.fetch?"
    a: "Standard Request objects do not carry a socket address. Passing remoteAddr (or info.remoteAddr) lets challenge rate limits and trusted proxy checks read the real peer address."
  - q: "Where does Attackfee.fetch read the pass from?"
    a: "From Authorization: Attackfee (or Bearer), or from the attackfee_pass cookie."
---

# How to protect a Web Fetch handler

If your Node server uses Web Fetch `Request` and `Response` handlers instead of Express, wrap your handler with `Attackfee.fetch` (also exported as `guardFetch`) from `@attackfee/server`.

```js
import { Attackfee, loadConfig } from "@attackfee/server";

const attackfee = Attackfee.create(loadConfig("attackfee.yaml"));

const handleContact = Attackfee.fetch(
  attackfee,
  async (req, claims) => Response.json({ ok: true }),
  {
    action: "write",
    remoteAddr: (_req, info) => info?.remoteAddr,
  },
);
```

## How it checks a request

- **Action lookup.** If you pass `{ action }`, that class is used. Otherwise `Attackfee.fetch` classifies `url.pathname` and `request.method` against your `attackfee.yaml` routes.
- **Free reads.** When the resolved action is `read`, your handler runs immediately with `claims` set to `null`.
- **Pass lookup.** For any write class, the wrapper reads `Authorization: Attackfee <pass>` (or `Bearer`) first, then falls back to the `attackfee_pass` cookie.
- **Refusal.** If no valid pass is present, `Attackfee.fetch` returns a JSON `403` (or `402` for automated callers when payments are on) with the challenge details and logs `pass_absent` or `pass_reject`.

## Passing the peer address

A standard Fetch `Request` does not carry the TCP socket address. Pass a `remoteAddr` callback or provide `{ remoteAddr }` as the second argument when calling the wrapped handler. Without a peer address, Attackfee logs a warning and cannot apply per-IP challenge rate limits or `ATTACKFEE_TRUSTED_PROXIES`.

## Where Attackfee fits

Use `Attackfee.fetch` when your stack exposes standard Fetch handlers rather than Express middleware. See [How to run the Node server and Express middleware](/learn/concepts/node-server-and-express) and [How to set trusted proxies](/learn/concepts/how-to-set-trusted-proxies).
