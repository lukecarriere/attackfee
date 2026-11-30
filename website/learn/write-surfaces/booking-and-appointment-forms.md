---
title: Protecting booking and appointment forms
description: A booking or appointment request is a write. Mark the form, let the page script earn a pass, and check the pass before you hold a slot or notify staff. Reading the calendar stays free.
hub: write-surfaces
slug: booking-and-appointment-forms
type: use-case
order: 310
related:
  - /learn/write-surfaces/a-booking-form-under-volume
  - /learn/write-surfaces/signup-and-registration
  - /learn/write-surfaces/waitlist-and-newsletter-forms
  - /learn/write-surfaces/contact-forms
  - /learn/concepts/how-to-add-attackfee-to-a-form
  - /learn/wordpress/wordpress-theme-forms-the-plugin-does-not-wrap
  - /docs/widget
audience: owners
status: published
schema: WebPage
faq:
  - q: "Is a booking form the same as a signup?"
    a: "No. A signup creates an account. A booking or appointment request asks for a time, a slot, or a hold, even if no account is created."
  - q: "Does Attackfee reserve the slot for you?"
    a: "No. It checks that the request has a valid pass. Holding stock, sending confirmations, and handling no-shows remain your job."
  - q: "Does the WordPress plugin wrap booking plugins on its own?"
    a: "No. A booking form in a theme or another plugin is a form you mark and check, the same way as other theme forms."
  - q: "Can people still view available times?"
    a: "Yes. Reading stays free. Only the route that requests or holds a slot needs a pass."
---

# Protecting booking and appointment forms

A booking or appointment request is a write: it asks you to hold a slot, notify staff, or start a confirmation. Mark the form, let the page script earn a pass while someone fills it in, and check the pass before you accept the request. People never pay money. Reading the calendar or the service page stays free.

You can add this to a plain HTML page:

```html
<script src="/attackfee/v1/attackfee.js" async></script>
<form method="post" action="/book" data-attackfee="write">
  <button type="submit">Request appointment</button>
  <noscript>This form needs JavaScript.</noscript>
</form>
```

Serve that script from your own origin. The server that receives the post still has to check the pass. The WordPress plugin does not wrap a third-party booking form on its own. Mark the form and check it with `attackfee_wp_verify_request('write')`, the same path as other theme forms.

Attackfee does not keep your calendar, prevent no-shows, or decide who gets a slot. It changes the price of submitting requests at volume. A funded sender who keeps paying that cost can still get through.

## Where Attackfee fits

See [A booking form under volume](/learn/write-surfaces/a-booking-form-under-volume), [How to add Attackfee to a form](/learn/concepts/how-to-add-attackfee-to-a-form), and [WordPress theme forms the plugin does not wrap](/learn/wordpress/wordpress-theme-forms-the-plugin-does-not-wrap).
