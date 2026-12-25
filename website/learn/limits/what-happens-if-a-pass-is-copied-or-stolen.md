---
title: What happens if a pass is copied or stolen
description: An Attackfee pass is a bearer credential for its site and action class until it expires or its uses run out. Cookie flags and short caps limit exposure, and XSS already owns the page's forms.
hub: limits
slug: what-happens-if-a-pass-is-copied-or-stolen
type: edge-case
order: 150
related:
  - /learn/concepts/what-is-a-write-pass
  - /learn/concepts/why-short-lived-passes-matter
  - /learn/concepts/why-a-pass-is-not-a-login
  - /learn/concepts/passes-are-per-site
  - /learn/concepts/two-requests-cannot-share-a-pass-use
  - /learn/payments/paid-pass-reuse-and-expiry
  - /docs/server
audience: both
status: published
schema: WebPage
faq:
  - q: "Is an Attackfee pass bound to an IP address?"
    a: "No. A pass is a bearer credential for its site and action class until it expires or runs out of uses."
  - q: "What cookie flags does attackfee_pass use?"
    a: "Path=/, HttpOnly, SameSite=Lax, and Secure on HTTPS requests when cookie.secure is auto (the default)."
  - q: "Can XSS on my page read a pass?"
    a: "Yes. The widget holds a pass in memory for the hidden attackfee-pass field and attackfee.fetch. XSS already controls the page's forms, and the pass is capped at 20 actions for 15 minutes."
  - q: "Can a stolen pass be used on another site or action class?"
    a: "No. Passes are signed with the site secret and checked against site_id and action class."
---

# What happens if a pass is copied or stolen

An Attackfee pass is a bearer credential for one site and one action class. It is not bound to an IP address. Anyone who holds a valid pass string can spend its remaining uses on that site and class until it expires or runs out.

## How exposure is bounded

- **Short lifetime and use cap.** A default work pass covers at most 20 actions for 15 minutes (`pass_uses: 20`, `pass_ttl_s: 900`). A paid pass covers 1 action for at most 60 seconds and is sent in `Authorization: Attackfee`, not set as a cookie.
- **No double-spending.** The replay store tracks uses per pass id (`jti`), so two concurrent requests cannot spend the same use twice.
- **Scoped by site and class.** Each pass is signed with the site secret (HMAC-SHA256) and verified against `site_id` and the route's action class. A pass copied from one site will not verify on another.
- **Cookie attributes.** When the issuer sets the `attackfee_pass` cookie for a same-origin browser, it uses `Path=/`, `HttpOnly`, `SameSite=Lax`, and `Secure` on HTTPS (`cookie.secure: auto` by default). Cross-origin widget requests do not set a third-party cookie.

## What XSS can and cannot do

Because `attackfee.js` keeps a pass in memory to fill the hidden `attackfee-pass` field and to support `attackfee.fetch`, cross-site scripting (XSS) on your page can read that pass. XSS on your page already controls the page's forms and sessions. Even if a script copies the pass, it gets only the remaining uses within that 15-minute window, and a pass is never a login.

## Where Attackfee fits

Keep your site secret on the server only and use HTTPS so `attackfee_pass` carries the `Secure` flag. See [Why short-lived passes matter](/learn/concepts/why-short-lived-passes-matter) and [Two requests cannot share a pass use](/learn/concepts/two-requests-cannot-share-a-pass-use).
