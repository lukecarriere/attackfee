---
title: How to serve attackfee.js from your origin
description: Serve attackfee.js, its workers, and the licenses file from your own origin. The Node issuer can do that through Attackfee.router, or you can copy the files from the widget package.
hub: concepts
slug: how-to-serve-attackfee-js-from-your-origin
type: how-to
order: 550
related:
  - /learn/concepts/how-to-add-attackfee-to-a-form
  - /learn/concepts/attackfee-js-widget
  - /learn/concepts/what-happens-if-you-load-attackfee-js-from-another-host
  - /learn/concepts/node-server-and-express
  - /learn/concepts/how-to-set-allowed-origins
  - /docs/widget
  - /docs/server
audience: owners
status: published
schema: WebPage
faq:
  - q: "What files do I have to serve?"
    a: "attackfee.js, attackfee.worker.js, attackfee.worker-argon2id.js, and LICENSES.txt, all under /attackfee/v1/ when you use the Node issuer paths."
  - q: "Can the Node issuer serve them for me?"
    a: "Yes. Attackfee.router() serves those files and the /v1 API."
  - q: "Can I copy the files out of the package?"
    a: "Yes. The widget package exports URLs for the script and the workers, plus the licenses text. Install it with npm install @attackfee/widget. A clone can install the package by path after npm install and npm run build."
  - q: "Should I load the script from a host I do not control?"
    a: "No. Serve it from your own origin so the check stays first-party."
---

# How to serve attackfee.js from your origin

The page script should come from your own origin. Serve `attackfee.js` yourself, then mark forms with `data-attackfee`. You still have to check the pass on the server.

`@attackfee/server` can serve the files through `Attackfee.router()` at these paths:

- `/attackfee/v1/attackfee.js`
- `/attackfee/v1/attackfee.worker.js`
- `/attackfee/v1/attackfee.worker-argon2id.js`
- `/attackfee/v1/LICENSES.txt`

You can also copy the files out of `@attackfee/widget`. The package exports `attackfeeJs`, `attackfeeWorker`, `attackfeeWorkerArgon2id`, and `licenses`. Those values are the URLs of the files and the third-party notices. Install it with `npm install @attackfee/widget`. A clone can install the package by path after `npm install` and `npm run build`.

```html
<script src="/attackfee/v1/attackfee.js" async></script>
```

Do not load the script from a host you do not control. The check never reads or sends what people type into the form. People never pay money.

## Where Attackfee fits

See [How to add Attackfee to a form](/learn/concepts/how-to-add-attackfee-to-a-form), [What does attackfee.js do?](/learn/concepts/attackfee-js-widget), and the [widget docs](/docs/widget).
