---
title: What happens on a multi-step form
description: Each step that stores something is a write and needs a valid pass. A work pass can cover more than one step on the same site, up to 20 actions for 15 minutes. A paid pass covers one write.
hub: concepts
slug: what-happens-on-a-multi-step-form
type: edge-case
order: 580
related:
  - /learn/concepts/several-forms-on-one-page
  - /learn/concepts/how-long-a-pass-lasts
  - /learn/concepts/what-happens-if-a-pass-expires-before-you-send
  - /learn/concepts/how-to-add-attackfee-to-a-form
  - /learn/concepts/how-to-add-attackfee-to-a-form-created-in-javascript
  - /learn/payments/paid-pass-reuse-and-expiry
  - /docs/widget
audience: owners
status: published
schema: WebPage
faq:
  - q: "Does every step need its own work pass?"
    a: "No. A work pass is per site. It covers 20 actions for 15 minutes across marked writes, including later steps, until the uses or the time run out."
  - q: "What if a step only displays the next page?"
    a: "A GET that only reads should stay free. Price the routes that store or change something."
  - q: "What if the visitor takes longer than 15 minutes?"
    a: "The work pass is no longer valid. The page script earns a new one and then sends the post. They should not have to reload."
  - q: "Can a paid pass cover the whole wizard?"
    a: "No. A paid pass, when that path is on, is one write and at most 60 seconds. Each paid write needs a new payment, or the work path."
---

# What happens on a multi-step form

A multi-step form is a sequence of writes if each step stores or changes something. Mark each of those routes, and check the pass on the server before you keep the change. A step that only displays the next page is a read and should stay free.

This is not the same as several forms on one page, though the pass rules are the same. A work pass is per site, not per step. It covers 20 actions for 15 minutes unless the site changed that, so ordinary progress through a wizard can share one pass. If the pass expires or is used up before a later step is sent, the page script earns a new one and then sends the post. A paid pass, when that path is on, covers one write only.

If a later step is added with JavaScript, give that form `data-attackfee` as well. The page script binds forms that appear after the first load. You still have to check the pass on the server. People never pay money.

## Where Attackfee fits

See [Several forms on one page](/learn/concepts/several-forms-on-one-page), [What happens if a pass expires before you send](/learn/concepts/what-happens-if-a-pass-expires-before-you-send), and [How to add Attackfee to a form created in JavaScript](/learn/concepts/how-to-add-attackfee-to-a-form-created-in-javascript).
