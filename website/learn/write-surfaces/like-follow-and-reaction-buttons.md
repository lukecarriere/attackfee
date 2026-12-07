---
title: Protecting like, follow, and reaction buttons
description: A like, follow, or reaction is a write if it stores a count or a record. Mark that route and check the pass. Reading the page stays free. Attackfee does not tally the votes.
hub: write-surfaces
slug: like-follow-and-reaction-buttons
type: use-case
order: 460
related:
  - /learn/concepts/why-a-one-click-action-is-still-a-write
  - /learn/write-surfaces/docs-feedback-and-helpful-buttons
  - /learn/write-surfaces/product-reviews-and-ratings
  - /learn/concepts/how-to-add-attackfee-to-a-form-created-in-javascript
  - /learn/concepts/how-to-check-writes-on-your-server
  - /learn/write-surfaces/when-a-get-changes-something
  - /docs/widget
audience: owners
status: published
schema: WebPage
faq:
  - q: "Is this the same as a docs helpful button?"
    a: "The rule is the same if the request stores a count. A docs helpful control is a feedback vote on an article. A like, follow, or reaction is usually a count or a list on the object itself."
  - q: "What if the button posts with JavaScript instead of a form?"
    a: "The route still needs a pass. Load attackfee.js and use the page script's fetch helper, or have the client present a pass another documented way. You still check on the server."
  - q: "Does Attackfee count the likes?"
    a: "No. The check never reads the body of the request. You still apply your own rules for counts and lists."
  - q: "Do people pay to click?"
    a: "No. People never pay money. Their browser earns a work pass in the background."
---

# Protecting like, follow, and reaction buttons

A like, follow, or reaction button is a write if it stores a count, adds a person to a list, or otherwise changes a record. Those controls look small, but an unprotected route can be called far faster than a person would press the button. Mark the write, check the pass, and leave the page itself free to read. Attackfee does not tally the votes and does not decide what the count means.

If the control is a form, add `data-attackfee="write"` and load `attackfee.js` from your own origin, then check the pass on the server before you record the change. If the control posts from JavaScript, the route is still a write. The page script can attach a pass to that request. You still have to check the pass on the server.

This is not the same job as a review form, which stores a rating or a comment, or a docs "Was this helpful?" control, which records feedback on an article. People never pay money. A funded sender who keeps paying the cost can still get through.

## Where Attackfee fits

See [Why a one-click action is still a write](/learn/concepts/why-a-one-click-action-is-still-a-write) and [How to add Attackfee to a form created in JavaScript](/learn/concepts/how-to-add-attackfee-to-a-form-created-in-javascript).
