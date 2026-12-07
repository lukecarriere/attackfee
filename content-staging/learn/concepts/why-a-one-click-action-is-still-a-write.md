---
title: Why a one-click action is still a write
description: If a request stores or changes a count, it is a write, even when the control is a single click. The size of the control does not decide. Reading the page stays free.
hub: concepts
slug: why-a-one-click-action-is-still-a-write
type: intention
order: 610
related:
  - /learn/write-surfaces/like-follow-and-reaction-buttons
  - /learn/write-surfaces/docs-feedback-and-helpful-buttons
  - /learn/concepts/why-a-signed-in-write-is-still-a-write
  - /learn/concepts/what-is-a-write-surface
  - /learn/concepts/price-the-action-not-the-caller
  - /learn/concepts/volume-should-cost-volume
  - /learn/write-surfaces/when-a-get-changes-something
audience: owners
status: published
schema: WebPage
faq:
  - q: "Is a like or a follow a write?"
    a: "Yes, if the request stores or changes a count or a record. Viewing the page is not a write and should stay free."
  - q: "What if the control is a JavaScript button, not a form?"
    a: "The route is still a write. The page script can attach a pass to that request. You still check the pass on the server."
  - q: "Does a pass mean the click was genuine?"
    a: "No. A pass means the write paid its cost. Attackfee does not tally votes or decide what the count means."
  - q: "Do people pay to click?"
    a: "No. People never pay money. Their browser earns a work pass in the background."
---

# Why a one-click action is still a write

A like, follow, reaction, or "helpful" control can look too small to treat as a write. If the request stores or changes a count, a list, or another record, it is still a write. The size of the control does not decide. A GET that only reads the page is not a write and should stay free.

This is the same rule as any other write surface. Attackfee prices the action, not the caller, and it does not ask who clicked. A signed-in click is still a write if it changes something. A script can press the control far faster than a person, and an unprotected route lets that volume stay free for the sender.

Mark the route, let the page script earn a pass, and check the pass on your server before you record the change. People never pay money. A pass does not mean the click was allowed, and it does not replace your own rules for counts or lists. Reading the page stays free.

## Where Attackfee fits

See [Protecting like, follow, and reaction buttons](/learn/write-surfaces/like-follow-and-reaction-buttons) and [Protecting docs feedback and helpful buttons](/learn/write-surfaces/docs-feedback-and-helpful-buttons).
