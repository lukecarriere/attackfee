---
title: Why browsers earn a pass in the background
description: A person's browser earns a work pass while they read or type, so the cost of a write does not have to be a step they click through. People never pay money.
hub: concepts
slug: why-browsers-earn-a-pass-in-the-background
type: intention
order: 500
related:
  - /learn/concepts/how-attackfee-works
  - /learn/concepts/why-the-visible-check-is-off-by-default
  - /learn/concepts/what-the-visitor-sees-when-work-is-slow
  - /learn/concepts/what-is-a-write-pass
  - /learn/concepts/why-attackfee-treats-people-and-programs-the-same
  - /docs/widget
  - /docs/quick-start
audience: owners
status: published
schema: WebPage
faq:
  - q: "When does the check start?"
    a: "The page script can start after the form is on the page, and it also starts when the visitor focuses the form, types, or presses the pointer on it."
  - q: "What if the work is still running when they send the form?"
    a: "The script holds the submit, finishes or starts the check, then sends the form once a valid pass is in place."
  - q: "Do people pay for this work?"
    a: "No. People never pay money. The browser earns a work pass. An automated client can do the same work, or pay when that path is on."
  - q: "Does the script read the form while it works?"
    a: "No. It never reads or sends the fields in the form. It only adds a hidden attackfee-pass field when a pass has to travel with the post."
---

# Why browsers earn a pass in the background

A person's browser earns a work pass in the background so the cost of a write does not have to be a step they click through. They can read or type while the check runs. People never pay money. One work pass covers 20 actions for 15 minutes, unless the site changed that.

The page script can start that work once the form is on the page. It also starts when the visitor focuses the form, types, or presses the pointer on it. If they send the form before a valid pass is ready, the script holds the submit, finishes the check, and then sends the post. If a check would take longer than the max solve time, the visitor gets a "Verify before sending" button instead of waiting. The default limit is 8000 milliseconds.

An automated client is not shut out of this path. It can do the same work, or, on attackfee.dev, pay per write over HTTP 402. The difference is that a person in a browser should not have to stop and run the check by hand.

## Where Attackfee fits

See [How does Attackfee work?](/learn/concepts/how-attackfee-works), [Why the visible check is off by default](/learn/concepts/why-the-visible-check-is-off-by-default), and [What the visitor sees when work is slow](/learn/concepts/what-the-visitor-sees-when-work-is-slow).
