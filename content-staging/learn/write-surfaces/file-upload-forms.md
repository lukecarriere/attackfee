---
title: Protecting file upload forms
description: A form that stores a file is a write. Mark it, let the page script earn a pass, and check the pass before you save the upload. Attackfee does not scan the file.
hub: write-surfaces
slug: file-upload-forms
type: use-case
order: 330
related:
  - /learn/concepts/what-is-a-write-surface
  - /learn/write-surfaces/public-write-apis
  - /learn/write-surfaces/why-a-write-api-costs-the-owner-when-called-at-volume
  - /learn/concepts/how-to-add-attackfee-to-a-form
  - /learn/concepts/how-to-check-writes-on-your-server
  - /learn/wordpress/wordpress-theme-forms-the-plugin-does-not-wrap
  - /docs/widget
  - /docs/server
audience: owners
status: published
schema: WebPage
faq:
  - q: "Does Attackfee inspect the file?"
    a: "No. The check never reads form fields or file contents. You still apply your own size limits and file checks."
  - q: "Does the WordPress plugin wrap the media library?"
    a: "No. An upload form in a theme or another plugin is a form you mark and check. The plugin's built-in coverage is the forms already listed in the WordPress docs."
  - q: "Is an upload a write even when there is no text field?"
    a: "Yes, if the route stores something. A file is a change on your site, so the route that accepts it needs a pass."
  - q: "Do people pay to upload a file?"
    a: "No. People never pay money. Their browser earns a work pass in the background."
---

# Protecting file upload forms

A form that stores a file is a write. The post can fill a disk, create a row, and leave you a file to review. Mark the form, let the page script earn a pass, and check the pass before you save the upload. People never pay money. Attackfee does not read the file and does not replace your size limits or file checks.

You can add this to a plain HTML page:

```html
<script src="/attackfee/v1/attackfee.js" async></script>
<form method="post" action="/upload" enctype="multipart/form-data" data-attackfee="write">
  <button type="submit">Upload</button>
  <noscript>This form needs JavaScript.</noscript>
</form>
```

Serve that script from your own origin. The server that receives the post still has to check the pass before it stores the file. The WordPress plugin does not wrap the media library or an arbitrary upload form on its own. Mark the form and check it with `attackfee_wp_verify_request('write')`.

If the upload is sent by a script to a write API instead of a form, protect that route the same way you protect other write APIs, and have the client present a pass.

## Where Attackfee fits

See [How to add Attackfee to a form](/learn/concepts/how-to-add-attackfee-to-a-form), [How to check writes on your own server](/learn/concepts/how-to-check-writes-on-your-server), and [Protecting public write APIs](/learn/write-surfaces/public-write-apis).
