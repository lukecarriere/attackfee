---
title: What happens when cookies are blocked
description: A write can still present a pass without the attackfee_pass cookie. The page script adds a hidden attackfee-pass field, and automated clients send Authorization: Attackfee.
hub: concepts
slug: what-happens-when-cookies-are-blocked
type: edge-case
order: 520
related:
  - /learn/concepts/how-a-pass-is-presented
  - /learn/concepts/attackfee-js-widget
  - /learn/limits/javascript-disabled-browsers
  - /learn/limits/what-attackfee-keeps
  - /learn/concepts/how-to-check-writes-on-your-server
  - /docs/server
  - /privacy
audience: both
status: published
schema: WebPage
faq:
  - q: "Does Attackfee require the cookie?"
    a: "No. The cookie is one way to present a work pass from the same origin. The hidden attackfee-pass field and the Authorization: Attackfee header are the other two."
  - q: "What does the page script do if the cookie is not there?"
    a: "It still earns a work pass and, when the pass has a token, adds a hidden attackfee-pass field to the form."
  - q: "Do automated clients need the cookie?"
    a: "Usually no. Send Authorization: Attackfee and the pass. The cookie is not set for a paid or agent pass."
  - q: "What if JavaScript is off as well?"
    a: "The browser path needs JavaScript. Blocking cookies is a separate case from turning the script off."
---

# What happens when cookies are blocked

The first-party `attackfee_pass` cookie is only one way to present a work pass. If the visitor blocks cookies, a browser can still complete a priced write. The page script earns a work pass and, when that pass has a token, adds a hidden `attackfee-pass` field to the form. Your server should accept that field, then check the pass.

The cookie is HttpOnly, first-party, and used for a work pass from the same origin. The Node issuer skips the cookie when the check comes from another origin, and it does not set the cookie for a paid or agent pass. In those cases the pass already travels in the hidden field or in the `Authorization: Attackfee` header. Automated clients should send the header and not rely on the cookie.

This is not the same as turning JavaScript off. The browser widget still needs the page script. People never pay money. Form contents never leave the page through Attackfee.

## Where Attackfee fits

See [How a pass is presented](/learn/concepts/how-a-pass-is-presented), [What happens when JavaScript is off](/learn/limits/javascript-disabled-browsers), and the [privacy statement](/privacy).
