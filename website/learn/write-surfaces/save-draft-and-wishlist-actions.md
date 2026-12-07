---
title: Protecting save, draft, and wishlist actions
description: A save, draft, or wishlist action is a write if it stores a record. Mark that route and check the pass before you keep the change. Reading the list or the draft stays free.
hub: write-surfaces
slug: save-draft-and-wishlist-actions
type: use-case
order: 410
related:
  - /learn/write-surfaces/profile-and-account-update-forms
  - /learn/concepts/why-a-signed-in-write-is-still-a-write
  - /learn/concepts/what-is-a-write-surface
  - /learn/concepts/how-to-add-attackfee-to-a-form
  - /learn/concepts/how-to-add-attackfee-to-a-form-created-in-javascript
  - /learn/wordpress/wordpress-theme-forms-the-plugin-does-not-wrap
  - /docs/widget
audience: owners
status: published
schema: WebPage
faq:
  - q: "Is saving a draft really a write?"
    a: "Yes, if the request stores or updates a record. A GET that only reads the draft or the list is not a write and should stay free."
  - q: "What if the control is a button that posts with JavaScript?"
    a: "The route still needs a pass. Load attackfee.js and use the page script's fetch helper, or have the client present a pass another documented way. You still check on the server."
  - q: "The person is already signed in. Do I still need a pass?"
    a: "If the request stores a change, yes. A login is not a pass."
  - q: "Do people pay to save a draft?"
    a: "No. People never pay money. Their browser earns a work pass in the background."
---

# Protecting save, draft, and wishlist actions

A save, draft, or wishlist action is a write if it stores a record. The control can look small, but an unprotected route can be called far faster than a person would press Save, and each accepted post still costs you a row to keep. Mark the write, check the pass, and leave reading the list or the draft free.

If the control is a form, add `data-attackfee="write"` and load `attackfee.js` from your own origin, then check the pass on the server before you store the change. If the control posts from JavaScript, the route is still a write. The page script can attach a pass to that request. You still have to check the pass on the server.

A signed-in session does not replace the pass. A work pass covers 20 actions for 15 minutes by default, so ordinary saving on one site can share one pass until the uses or the time run out. A paid pass, when that path is on, covers one write only. People never pay money. The WordPress plugin does not wrap an arbitrary save or wishlist control on its own. Mark the form and check it with `attackfee_wp_verify_request('write')`.

## Where Attackfee fits

See [Why a signed-in write is still a write](/learn/concepts/why-a-signed-in-write-is-still-a-write), [Protecting profile and account update forms](/learn/write-surfaces/profile-and-account-update-forms), and [How to add Attackfee to a form created in JavaScript](/learn/concepts/how-to-add-attackfee-to-a-form-created-in-javascript).
