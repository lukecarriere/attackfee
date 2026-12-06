---
title: Protecting survey and questionnaire forms
description: A survey or questionnaire that stores answers is a write. Mark the form, let the page script earn a pass, and check the pass before you save a response. Reading the survey page stays free.
hub: write-surfaces
slug: survey-and-questionnaire-forms
type: use-case
order: 350
related:
  - /learn/write-surfaces/a-survey-form-overnight
  - /learn/write-surfaces/contact-forms
  - /learn/write-surfaces/docs-feedback-and-helpful-buttons
  - /learn/concepts/how-to-add-attackfee-to-a-form
  - /learn/wordpress/wordpress-theme-forms-the-plugin-does-not-wrap
  - /docs/widget
audience: owners
status: published
schema: WebPage
faq:
  - q: "Is a survey the same as a contact form?"
    a: "No. A contact form forwards a message. A survey stores structured answers, often many times, and can change what you report."
  - q: "Does the WordPress plugin wrap survey plugins on its own?"
    a: "No. A survey form in a theme or another plugin is a form you mark and check, the same way as other theme forms."
  - q: "Can people still read the questions?"
    a: "Yes. Reading stays free. Only the route that stores a response needs a pass."
  - q: "Does a pass mean the answers are genuine?"
    a: "No. A pass means the write paid its cost. You still review what you accept."
---

# Protecting survey and questionnaire forms

A survey or questionnaire that stores answers is a write. Each accepted response can create a row, send a notification, and change a result you later publish. Mark the form, let the page script earn a pass while someone answers, and check the pass before you save the response. People never pay money. Reading the questions stays free.

You can add this to a plain HTML page:

```html
<script src="/attackfee/v1/attackfee.js" async></script>
<form method="post" action="/survey" data-attackfee="write">
  <button type="submit">Submit answers</button>
  <noscript>This form needs JavaScript.</noscript>
</form>
```

Serve that script from your own origin. The server that receives the post still has to check the pass. The WordPress plugin does not wrap a third-party survey form on its own. Mark the form and check it with `attackfee_wp_verify_request('write')`, the same path as other theme forms.

A pass does not mean the answers are genuine, and it does not replace your own limits on who may respond. It changes the price of submitting at volume.

## Where Attackfee fits

See [A survey form overnight](/learn/write-surfaces/a-survey-form-overnight) and [How to add Attackfee to a form](/learn/concepts/how-to-add-attackfee-to-a-form).
