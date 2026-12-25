---
title: How subdomains and multiple sites handle passes
description: The attackfee_pass cookie is host-only (no Domain attribute) and cross-origin widget calls skip setting cookies. Give each distinct origin its own site_id and secret unless hosts intentionally share one issuer.
hub: concepts
slug: how-subdomains-and-multiple-sites-handle-passes
type: edge-case
order: 790
related:
  - /learn/concepts/passes-are-per-site
  - /learn/concepts/why-staging-and-production-need-their-own-site-ids
  - /learn/concepts/how-to-set-allowed-origins
  - /learn/concepts/what-happens-if-you-load-attackfee-js-from-another-host
  - /learn/concepts/how-a-pass-is-presented
  - /docs/server
audience: owners
status: published
schema: WebPage
faq:
  - q: "Does the attackfee_pass cookie work across subdomains like www.example.com and app.example.com?"
    a: "No. The issuer sets Path=/ without a Domain attribute, so the cookie is host-only and stays on the exact origin that issued it."
  - q: "What happens if my browser page on www.example.com posts to api.example.com?"
    a: "The issuer skips setting a third-party cookie for cross-origin requests. List https://www.example.com in allowed_origins on the API issuer and send the pass via Authorization: Attackfee or the hidden attackfee-pass field."
  - q: "Should two unrelated sites share a site_id and secret?"
    a: "No. Sharing a site_id and secret lets a pass minted on one site be spent on the other, and mixes their velocity and replay namespaces."
  - q: "When is sharing one issuer across subdomains reasonable?"
    a: "Only when one application intentionally serves its browser pages and its write API under the same trust boundary and wants one shared replay store."
---

# How subdomains and multiple sites handle passes

Every Attackfee pass carries a `site` claim (`site_id`) and is signed with that site's `secret`. How that pass travels across subdomains (`www.example.com`, `app.example.com`, `api.example.com`) depends on both cookie scope and `allowed_origins`.

## Why cookies stay on one host

When a Node issuer sets the `attackfee_pass` cookie, it sends `Path=/; HttpOnly; SameSite=Lax` (plus `Secure` on HTTPS) with no `Domain` attribute. Browsers treat that as a host-only cookie: a cookie set on `www.example.com` is not sent to `app.example.com` or `api.example.com`.

When a browser page calls an issuer on a different origin, the Node issuer skips setting `Set-Cookie` altogether so it never attempts to set a third-party cookie. In that cross-origin layout:

- Add the browser page's exact origin (such as `https://www.example.com`) to `allowed_origins` in the API issuer's `attackfee.yaml`.
- Let `attackfee.js` carry the pass in memory and present it via the hidden `attackfee-pass` form field or `Authorization: Attackfee <pass>` (through `window.attackfee.fetch`).

## Choosing one site_id vs separate site_ids

- **Separate sites or environments (recommended default):** Give each distinct site, subdomain app, or staging environment its own `site_id`, `secret`, and replay store. A pass earned on a low-value form on one subdomain cannot then be spent on another site.
- **One frontend + one API for the same app:** If `app.example.com` posts directly to `api.example.com`, run the issuer on `api.example.com` (or behind the same origin path `/api/*` on `app.example.com` so the cookie stays first-party and no CORS configuration is needed).

## Where Attackfee fits

Keeping the issuer on the same origin as your forms is the simplest setup because first-party cookies work with zero CORS configuration. See [Do passes work across sites?](/learn/concepts/passes-are-per-site) and [How to set allowed origins](/learn/concepts/how-to-set-allowed-origins).
