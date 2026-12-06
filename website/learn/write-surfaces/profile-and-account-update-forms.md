---
title: Protecting profile and account update forms
description: A profile or account update is a write, even when the person is already signed in. Mark the form, check the pass before you save the change, and leave profile reading free.
hub: write-surfaces
slug: profile-and-account-update-forms
type: use-case
order: 380
related:
  - /learn/concepts/why-a-signed-in-write-is-still-a-write
  - /learn/concepts/why-a-pass-is-not-a-login
  - /learn/write-surfaces/signup-and-registration
  - /learn/write-surfaces/login-and-password-reset
  - /learn/concepts/how-to-add-attackfee-to-a-form
  - /learn/wordpress/wordpress-theme-forms-the-plugin-does-not-wrap
  - /docs/widget
audience: owners
status: published
schema: WebPage
faq:
  - q: "The person is already logged in. Do I still need a pass?"
    a: "If the request changes a profile, a setting, or another stored record, yes. A login is not a pass."
  - q: "Does this replace account permissions?"
    a: "No. Check the pass, then apply your own account rules. A pass does not mean the change is allowed."
  - q: "Does the WordPress plugin wrap profile forms on its own?"
    a: "The plugin's built-in coverage is the forms already listed in the WordPress docs. A custom profile form in a theme is a form you mark and check."
  - q: "Can people still view a profile?"
    a: "Yes. Reading stays free. Only the route that saves a change needs a pass."
---

# Protecting profile and account update forms

A profile or account update is a write, even when the person is already signed in. Saving a new display name, an email, or another stored field changes something on your site. Mark the form, let the page script earn a pass, and check the pass before you save the change. People never pay money. Reading the profile stays free.

You can add this to a plain HTML page:

```html
<script src="/attackfee/v1/attackfee.js" async></script>
<form method="post" action="/account/profile" data-attackfee="write">
  <button type="submit">Save changes</button>
  <noscript>This form needs JavaScript.</noscript>
</form>
```

Serve that script from your own origin. The server that receives the post still has to check the pass, and it still has to apply your own account rules. A pass is not a login. The WordPress plugin's built-in coverage is the forms already listed in the WordPress docs. A custom profile form in a theme uses `data-attackfee` and `attackfee_wp_verify_request('write')`.

## Where Attackfee fits

See [Why a signed-in write is still a write](/learn/concepts/why-a-signed-in-write-is-still-a-write), [Why a pass is not a login](/learn/concepts/why-a-pass-is-not-a-login), and [How to add Attackfee to a form](/learn/concepts/how-to-add-attackfee-to-a-form).
