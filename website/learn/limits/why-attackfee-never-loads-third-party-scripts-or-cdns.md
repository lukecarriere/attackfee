---
title: Why Attackfee never loads third-party scripts or CDNs
description: attackfee.js and its worker scripts are served from your own origin, and the widget build fails on any external URL or CDN host. Strict Content Security Policy works without third-party allowlists.
hub: limits
slug: why-attackfee-never-loads-third-party-scripts-or-cdns
type: philosophy
order: 180
related:
  - /learn/concepts/how-to-serve-attackfee-js-from-your-origin
  - /learn/concepts/what-happens-if-you-load-attackfee-js-from-another-host
  - /learn/limits/what-attackfee-keeps
  - /learn/concepts/self-hosting-attackfee
  - /learn/concepts/attackfee-js-widget
  - /docs/widget
  - /docs/self-hosting
audience: both
status: published
schema: WebPage
faq:
  - q: "Does attackfee.js phone home to attackfee.dev?"
    a: "No. All four widget files are served from your own origin, and checks talk only to your own issuer."
  - q: "How is the no-CDN rule enforced in the Attackfee codebase?"
    a: "The widget dist check fails the build if any absolute external URL or third-party CDN host appears in the built widget bundle."
  - q: "Does Attackfee work with a strict Content Security Policy?"
    a: "Yes. Because attackfee.js and its Web Workers load from your own origin, script-src 'self' and worker-src 'self' work without allowlisting external domains."
  - q: "What happens if attackfee.dev goes down while my site is running Attackfee?"
    a: "Nothing on your self-hosted site is affected. Your server serves the script and verifies passes locally."
---

# Why Attackfee never loads third-party scripts or CDNs

Many form-protection tools require embedding a script hosted on a vendor's CDN. Every page view then sends browser metadata to a third party, breaks when that vendor has an outage, and forces you to punch holes in your Content Security Policy.

Attackfee takes the opposite design: everything the browser executes is self-hosted on your own origin.

## What ships on your server

`@attackfee/server` (via `Attackfee.router()`) and the WordPress plugin serve four static files directly from your own origin:

- `/attackfee/v1/attackfee.js`
- `/attackfee/v1/attackfee.worker.js`
- `/attackfee/v1/attackfee.worker-argon2id.js`
- `/attackfee/v1/LICENSES.txt`

`attackfee.js` resolves both worker URLs relative to its own `<script src>` URL. Neither the browser nor your server calls `attackfee.dev` or any third-party host during a form check.

## Enforced at build time

This is not just a documentation promise. In `lukecarriere/attackfee`, the distribution check (`scripts/check-dist.mjs` and `docs/threat-model.md`) fails the widget build if any absolute URL or third-party CDN host appears in the compiled widget output.

Because nothing loads from another domain:

- Strict CSP rules (`script-src 'self'`, `worker-src 'self'`, `connect-src 'self'`) keep working without external allowlists.
- Browser tracking blockers do not break your forms by blocking a third-party domain.
- Your site has no runtime dependency on `attackfee.dev` staying online.

## Where Attackfee fits

Serve `attackfee.js` from the same origin as your forms to get both strict CSP compatibility and first-party pass cookies. See [How to serve attackfee.js from your origin](/learn/concepts/how-to-serve-attackfee-js-from-your-origin) and [What Attackfee keeps, and what it does not](/learn/limits/what-attackfee-keeps).
