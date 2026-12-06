---
title: What happens if you load attackfee.js from another host
description: The page script should be served from your own origin. If the check runs from another origin, the Node issuer skips the pass cookie and uses CORS. List that origin in allowed_origins.
hub: concepts
slug: what-happens-if-you-load-attackfee-js-from-another-host
type: edge-case
order: 560
related:
  - /learn/concepts/how-to-serve-attackfee-js-from-your-origin
  - /learn/concepts/how-to-set-allowed-origins
  - /learn/concepts/how-a-pass-is-presented
  - /learn/concepts/what-happens-when-cookies-are-blocked
  - /learn/concepts/passes-are-per-site
  - /docs/widget
  - /docs/server
audience: owners
status: published
schema: WebPage
faq:
  - q: "What is the recommended setup?"
    a: "Serve attackfee.js from the same origin as the form, through your own issuer. That keeps the check first-party."
  - q: "What if the script talks to an issuer on another origin?"
    a: "The Node issuer skips the attackfee_pass cookie. The pass has to travel in the hidden attackfee-pass field or in the Authorization header. List the page origin in allowed_origins."
  - q: "Does a pass work across sites?"
    a: "No. Passes are per site. A different site id or a different origin is a different check."
  - q: "Do people pay if the script is on another host?"
    a: "No. People never pay money."
---

# What happens if you load attackfee.js from another host

Serve `attackfee.js` from your own origin. That is the setup the widget docs describe, and it keeps the check first-party. Loading the script from a host you do not control is not the recommended path.

If the page and the issuer are on different origins, the Node issuer skips the `attackfee_pass` cookie. The pass is sent in a hidden `attackfee-pass` field or in the `Authorization: Attackfee` header instead. The issuer also applies CORS only when the page's `Origin` is on `allowed_origins`. If that list does not include the page, the browser check can fail even when the issuer is up.

A pass is still per site. It does not follow a visitor from one site id to another. People never pay money. The script never reads or sends the fields in the form.

## Where Attackfee fits

See [How to serve attackfee.js from your origin](/learn/concepts/how-to-serve-attackfee-js-from-your-origin), [How to set allowed origins](/learn/concepts/how-to-set-allowed-origins), and [How a pass is presented](/learn/concepts/how-a-pass-is-presented).
