---
title: How to configure attackfee.js script attributes
description: Configure attackfee.js through HTML data attributes on the script tag (data-issuer, data-site, data-max-solve-ms) and on forms (data-attackfee, data-attackfee-action, data-attackfee-checkbox).
hub: concepts
slug: how-to-configure-attackfee-js-script-attributes
type: how-to
order: 740
related:
  - /learn/concepts/attackfee-js-widget
  - /learn/concepts/how-to-add-attackfee-to-a-form
  - /learn/concepts/how-to-show-a-visible-check-on-a-form
  - /learn/concepts/what-the-visitor-sees-when-work-is-slow
  - /learn/concepts/how-to-serve-attackfee-js-from-your-origin
  - /docs/widget
audience: owners
status: published
schema: WebPage
faq:
  - q: "Which attributes belong on the script tag?"
    a: "data-issuer (defaults to the script URL's origin), data-site (optional explicit site id), and data-max-solve-ms (defaults to 8000)."
  - q: "Which attributes belong on a form?"
    a: "data-attackfee (or data-attackfee-action) sets the action class (such as write, search, or account), and data-attackfee-checkbox='true' enables the visible button."
  - q: "Where does attackfee.js load its worker files from?"
    a: "Relative to the script tag's own src URL: attackfee.worker.js for standard mode and attackfee.worker-argon2id.js for hardened mode."
  - q: "How many browser workers does attackfee.js spawn?"
    a: "Between 1 and 4 workers, computed from navigator.hardwareConcurrency (falling back to 2 if unavailable). Workers terminate after the solve finishes."
---

# How to configure attackfee.js script attributes

`attackfee.js` reads its configuration directly from `data-*` attributes on its `<script>` tag and on marked `<form>` elements. No separate JavaScript bootstrap call is needed for HTML forms.

```html
<script
  src="/attackfee/v1/attackfee.js"
  data-max-solve-ms="8000"
  async
></script>
<form method="post" action="/contact" data-attackfee="write">
  <button type="submit">Send</button>
  <noscript>This form needs JavaScript.</noscript>
</form>
```

## Script tag attributes

- `data-issuer`: base origin of the `/v1` issuer API. Defaults to the origin of the `<script src>` URL. Keep `attackfee.js` on your own origin so the default works without cross-origin cookies.
- `data-site`: optional `site_id` passed when fetching a challenge. Usually omitted when the issuer serves one site.
- `data-max-solve-ms`: wall-clock cap in milliseconds before the widget stops the background solve and shows the "Verify before sending" button. Defaults to `8000`; set it to match `defaults.max_solve_ms` on your server.

Worker URLs (`attackfee.worker.js` and `attackfee.worker-argon2id.js`) are resolved relative to the `<script src>` URL, so serving all four files from `/attackfee/v1/` keeps everything same-origin. Concurrency is clamped to between `1` and `4` workers based on `navigator.hardwareConcurrency` (defaulting to `2`), and workers are terminated once the solve finishes.

## Form and element attributes

- `data-attackfee` (or `data-attackfee-action`): sets the route's action class (`search`, `write`, `account`, or `admin`). Invalid or empty values default to `write`.
- `data-attackfee-checkbox="true"`: turns on the visible "Verify before sending" button instead of the invisible background check. Off by default.

A `MutationObserver` watches the document and automatically binds forms added later by JavaScript frameworks.

## Where Attackfee fits

Use these attributes to keep integration declarative in HTML. See [What does attackfee.js do?](/learn/concepts/attackfee-js-widget) and [How to use attackfee.fetch for JavaScript requests](/learn/concepts/how-to-use-attackfee-fetch-for-javascript-requests).
