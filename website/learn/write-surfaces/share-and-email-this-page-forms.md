---
title: Protecting share and email-this-page forms
description: A form that emails a page or a link to someone is a write. Mark it, let the page script earn a pass, and check the pass before you send the mail. Reading the page stays free.
hub: write-surfaces
slug: share-and-email-this-page-forms
type: use-case
order: 420
related:
  - /learn/write-surfaces/contact-forms
  - /learn/write-surfaces/invite-and-referral-forms
  - /learn/write-surfaces/why-writes-cost-the-site-owner
  - /learn/concepts/how-to-add-attackfee-to-a-form
  - /learn/wordpress/wordpress-theme-forms-the-plugin-does-not-wrap
  - /docs/widget
audience: owners
status: published
schema: WebPage
faq:
  - q: "Is this the same as a contact form?"
    a: "No. A contact form sends a message to you. A share or email-this-page form asks you to send a page or a link to an address the visitor supplies."
  - q: "Does Attackfee send the mail?"
    a: "No. It only checks that the write has a valid pass. Sending the message remains your job."
  - q: "Does the WordPress plugin wrap these forms on its own?"
    a: "No. A share form in a theme or another plugin is a form you mark and check, the same way as other theme forms."
  - q: "Do people pay to share a page?"
    a: "No. People never pay money. Their browser earns a work pass in the background."
---

# Protecting share and email-this-page forms

A form that emails a page or a link to an address the visitor supplies is a write. You pay for the send, and a script can file many of those requests. Mark the form, let the page script earn a pass, and check the pass before you send the mail. People never pay money. Reading the page stays free.

You can add this to a plain HTML page:

```html
<script src="/attackfee/v1/attackfee.js" async></script>
<form method="post" action="/share" data-attackfee="write">
  <button type="submit">Send link</button>
  <noscript>This form needs JavaScript.</noscript>
</form>
```

Serve that script from your own origin. The server that receives the post still has to check the pass. Attackfee does not send the mail and does not read the address. The WordPress plugin does not wrap a share form on its own. Mark the form and check it with `attackfee_wp_verify_request('write')`.

This is not a contact form, which forwards a message to you, and it is not an invite form, which usually asks you to admit someone. The cost is the outbound message. A pass does not mean the address is one the recipient wanted.

## Where Attackfee fits

See [Protecting a contact form](/learn/write-surfaces/contact-forms), [Protecting invite and referral forms](/learn/write-surfaces/invite-and-referral-forms), and [How to add Attackfee to a form](/learn/concepts/how-to-add-attackfee-to-a-form).
