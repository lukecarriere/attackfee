---
title: Protecting invite and referral forms
description: An invite or referral form is a write if it stores an invite or sends mail. Mark the form, let the page script earn a pass, and check the pass before you accept the request. Reading the page stays free.
hub: write-surfaces
slug: invite-and-referral-forms
type: use-case
order: 400
related:
  - /learn/write-surfaces/signup-and-registration
  - /learn/write-surfaces/waitlist-and-newsletter-forms
  - /learn/write-surfaces/contact-forms
  - /learn/concepts/how-to-add-attackfee-to-a-form
  - /learn/concepts/why-a-signed-in-write-is-still-a-write
  - /learn/wordpress/wordpress-theme-forms-the-plugin-does-not-wrap
  - /docs/widget
audience: owners
status: published
schema: WebPage
faq:
  - q: "Is an invite the same as a signup?"
    a: "No. A signup creates an account for the person filling the form. An invite or referral asks you to store a request or send mail to someone else, and it may or may not create an account later."
  - q: "Does the WordPress plugin wrap invite forms on its own?"
    a: "No. An invite form in a theme or another plugin is a form you mark and check, the same way as other theme forms."
  - q: "If the person is already signed in, do I still need a pass?"
    a: "If the request stores an invite or sends mail, yes. A login is not a pass."
  - q: "Do people pay to send an invite?"
    a: "No. People never pay money. Their browser earns a work pass in the background."
---

# Protecting invite and referral forms

An invite or referral form is a write if it stores an invite, records a referral, or sends mail. Each accepted request can create a row and a message you have to deliver. Mark the form, let the page script earn a pass, and check the pass before you accept the request. People never pay money. Reading the page stays free.

You can add this to a plain HTML page:

```html
<script src="/attackfee/v1/attackfee.js" async></script>
<form method="post" action="/invite" data-attackfee="write">
  <button type="submit">Send invite</button>
  <noscript>This form needs JavaScript.</noscript>
</form>
```

Serve that script from your own origin. The server that receives the post still has to check the pass. The WordPress plugin does not wrap a third-party invite form on its own. Mark the form and check it with `attackfee_wp_verify_request('write')`, the same path as other theme forms.

If the form also creates an account, treat the class as account, not only write. A pass does not mean the invite is genuine, and it does not replace your own rules about who may send one.

## Where Attackfee fits

See [Protecting signup and registration](/learn/write-surfaces/signup-and-registration), [Why a signed-in write is still a write](/learn/concepts/why-a-signed-in-write-is-still-a-write), and [How to add Attackfee to a form](/learn/concepts/how-to-add-attackfee-to-a-form).
