---
title: How to use attackfee.fetch for JavaScript requests
description: attackfee.js exposes window.attackfee.fetch and window.attackfee.getPass for JavaScript writes that do not submit an HTML form. It attaches a pass, solves on a 403, and retries once.
hub: concepts
slug: how-to-use-attackfee-fetch-for-javascript-requests
type: how-to
order: 700
related:
  - /learn/concepts/attackfee-js-widget
  - /learn/concepts/how-to-add-attackfee-to-a-form-created-in-javascript
  - /learn/concepts/how-to-handle-a-refused-write-in-your-own-client
  - /learn/write-surfaces/docs-feedback-and-helpful-buttons
  - /learn/write-surfaces/like-follow-and-reaction-buttons
  - /docs/widget
audience: owners
status: published
schema: WebPage
faq:
  - q: "When should I use window.attackfee.fetch instead of data-attackfee?"
    a: "Use data-attackfee on HTML forms. Use window.attackfee.fetch when your page sends a POST, PUT, PATCH, or DELETE directly from JavaScript."
  - q: "What happens if no pass is cached yet when attackfee.fetch runs?"
    a: "If the server returns 403 with attackfee_required and a challenge, attackfee.fetch solves the challenge in a worker, attaches Authorization: Attackfee, and retries the request once."
  - q: "Can I obtain a pass ahead of time in JavaScript?"
    a: "Yes. Call await window.attackfee.getPass('write') to earn or reuse a pass and read { pass, cls, exp, took_ms }."
  - q: "Does attackfee.fetch replace server-side verification?"
    a: "No. Your server must still check the pass on every protected write route."
---

# How to use attackfee.fetch for JavaScript requests

When a button, editor, or single-page app sends a write with JavaScript instead of submitting an HTML `<form>`, load `attackfee.js` from your own origin and call `window.attackfee.fetch` instead of plain `fetch`.

```html
<script src="/attackfee/v1/attackfee.js" async></script>
```

```js
const res = await window.attackfee.fetch("/api/feedback", {
  method: "POST",
  headers: { "content-type": "application/json" },
  body: JSON.stringify({ helpful: true }),
});
```

## What attackfee.fetch does

- **Picks the best cached pass.** If `attackfee.js` already holds a valid, unexpired pass with remaining uses, it sets `Authorization: Attackfee <pass>` (unless you already set an `Authorization` header) and defaults `Accept` to `application/json`.
- **Handles a 403 automatically.** If the server responds with HTTP `403` and a JSON body containing `error: "attackfee_required"` plus a `challenge`, `attackfee.fetch` solves that challenge in the background worker, attaches the new pass, decrements its local count, and retries the request once.
- **Leaves other responses alone.** Any response other than a `403` with `attackfee_required` and a challenge is returned directly to your code.

## Earning a pass explicitly

`window.attackfee` also exports `getPass(action, options)`:

```js
const { pass, cls, exp, took_ms } = await window.attackfee.getPass("write");
```

Pass `{ fresh: true }` as the second argument if you want to force a new challenge instead of reusing a cached pass.

Your server still has to verify the pass on the route. `attackfee.js` never reads or sends your request payload to any third-party host.

## Where Attackfee fits

Use `window.attackfee.fetch` for helpful votes, reactions, draft saves, and custom JavaScript writes. See [What does attackfee.js do?](/learn/concepts/attackfee-js-widget) and [How to add Attackfee to a form created in JavaScript](/learn/concepts/how-to-add-attackfee-to-a-form-created-in-javascript).
