---
title: How the widget triggers and hides background work
description: attackfee.js starts solving on idle or first form interaction inside dedicated Web Workers, stays hidden for the first 500 ms, and holds idle errors until a visitor touches the form.
hub: concepts
slug: how-the-widget-triggers-and-hides-background-work
type: concept
order: 750
related:
  - /learn/concepts/attackfee-js-widget
  - /learn/concepts/why-browsers-earn-a-pass-in-the-background
  - /learn/concepts/what-the-visitor-sees-when-work-is-slow
  - /learn/concepts/why-the-visible-check-is-off-by-default
  - /learn/concepts/how-to-configure-attackfee-js-script-attributes
  - /docs/widget
audience: owners
status: published
schema: WebPage
faq:
  - q: "When does attackfee.js start earning a pass?"
    a: "Either when the browser is idle (requestIdleCallback with a 2000 ms timeout) or on the visitor's first focusin, input, or pointerdown event inside the form."
  - q: "Why do most visitors never see the Checking message?"
    a: "The widget waits 500 ms after interaction before showing Checking, and typical standard-mode solves finish faster than that."
  - q: "What if an idle solve fails while the visitor is only reading the page?"
    a: "The widget stays silent and holds that state until the visitor actually interacts with the form, so readers never see an unexpected error banner."
  - q: "Does attackfee.js block the browser main thread or alter page styles?"
    a: "No. Hashing runs in dedicated Web Workers, and the <attackfee-check> element renders inside an open Shadow DOM root that inherits host font and color."
---

# How the widget triggers and hides background work

`attackfee.js` is built so visitors who only read a page never see a status box, and visitors who submit a form rarely wait.

## When solving starts

When `attackfee.js` binds a form (unless `data-attackfee-checkbox="true"` is set), it arms two triggers:

- **Idle trigger:** `requestIdleCallback` with a `2000` ms timeout (falling back to `setTimeout` where `requestIdleCallback` is unavailable).
- **Interaction trigger:** the first `focusin`, `input`, or `pointerdown` event inside the form.

Before fetching a new challenge, the widget checks its in-memory pass list and asks `GET /v1/status` whether an existing same-origin `attackfee_pass` cookie already covers the form's action class. If a valid pass is already available, no new work runs.

## Why the UI stays out of the way

- **Dedicated Web Workers:** All hashing runs inside Web Workers (`attackfee.worker.js` or `attackfee.worker-argon2id.js`), never on the page's main thread.
- **Shadow DOM isolation:** The `<attackfee-check>` custom element renders inside an open Shadow DOM root with `role="status"` and `role="alert"` spans so it inherits your font and color without clashing with your stylesheets.
- **500 ms grace period:** Even after a visitor interacts with the form, the widget waits `500` ms (`SHOW_AFTER_MS`) before showing "Checking…". Once visible, it stays visible for at least `400` ms (`MIN_VISIBLE_MS`) to avoid flicker, and hides the in-page "Verified" state after `3000` ms (`INPAGE_VERIFIED_HIDE_MS`).
- **Silent idle failures:** If an idle solve hits the time cap or a network error before the visitor ever touches the form, the widget keeps that state hidden until the visitor engages with the form.

## Where Attackfee fits

Leave the default invisible flow enabled on public forms so readers and fast submissions see no extra chrome. See [Why browsers earn a pass in the background](/learn/concepts/why-browsers-earn-a-pass-in-the-background) and [What the visitor sees when work is slow](/learn/concepts/what-the-visitor-sees-when-work-is-slow).
