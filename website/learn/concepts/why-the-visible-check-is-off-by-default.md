---
title: Why the visible check is off by default
description: The Verify before sending button is off unless you turn it on. The page script earns a work pass in the background so most visitors never have to click a check.
hub: concepts
slug: why-the-visible-check-is-off-by-default
type: intention
order: 490
related:
  - /learn/concepts/how-to-show-a-visible-check-on-a-form
  - /learn/concepts/why-browsers-earn-a-pass-in-the-background
  - /learn/concepts/what-the-visitor-sees-when-work-is-slow
  - /learn/concepts/attackfee-js-widget
  - /learn/concepts/how-to-add-attackfee-to-a-form
  - /docs/widget
audience: owners
status: published
schema: WebPage
faq:
  - q: "Do I have to show a button?"
    a: "No. The visible check is off by default. Most sites can leave it off."
  - q: "When does the button appear anyway?"
    a: "When a background check would take longer than the max solve time. The default is 8000 milliseconds."
  - q: "How do I turn the button on for one form?"
    a: "Set data-attackfee-checkbox to true on that form."
  - q: "Do people pay money if the button is hidden?"
    a: "No. People never pay money. The browser still earns a work pass in the background."
---

# Why the visible check is off by default

The "Verify before sending" button is off by default because a person should be able to fill in a form without clicking a check. The page script earns a work pass in the background while they read or type. Most sites can leave that work invisible.

You can still show the button on a form that needs a visible step. Set `data-attackfee-checkbox="true"` on that form. The button also appears when a background check would take longer than the max solve time, so the visitor is not left waiting. The default limit is 8000 milliseconds.

This is a choice about interruption, not a second product mode. The pass is the same either way, and people never pay money. The check never reads or sends what they type. For the attribute and the visitor-facing strings, see [How to show a visible check on a form](/learn/concepts/how-to-show-a-visible-check-on-a-form).

## Where Attackfee fits

Leave the button off unless you have a reason to show it. See [Why browsers earn a pass in the background](/learn/concepts/why-browsers-earn-a-pass-in-the-background) and the [widget docs](/docs/widget).
