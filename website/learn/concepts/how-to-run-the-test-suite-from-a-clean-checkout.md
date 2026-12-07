---
title: How to run the test suite from a clean checkout
description: From a clone, run npm ci, then npm run setup, then npm test. Setup installs the PHP library and the Chromium headless shell. It does not build. npm test builds first.
hub: concepts
slug: how-to-run-the-test-suite-from-a-clean-checkout
type: how-to
order: 600
related:
  - /learn/concepts/how-to-run-the-local-demo
  - /learn/concepts/try-the-demo
  - /learn/concepts/how-to-test-a-write-without-a-pass
  - /learn/concepts/how-to-run-the-express-contact-example
  - /learn/payments/how-to-run-the-agent-payment-example
  - /docs
audience: owners
status: published
schema: WebPage
faq:
  - q: "What does npm run setup install?"
    a: "The PHP library in packages/server-php, and the Chromium headless shell used by a homepage check. It does not build."
  - q: "What if I run npm test before setup?"
    a: "Checks that need the shell or the PHP library skip with a reason that tells you to run npm run setup. A checkout that already ran setup still runs those tests."
  - q: "Does setup build the project?"
    a: "No. npm test builds first. The payment example suite also builds the widget when packages/widget/dist is missing."
  - q: "What versions do I need?"
    a: "Node 22.18 or newer. PHP 8.1 or newer with the sodium, xml, and mbstring extensions."
---

# How to run the test suite from a clean checkout

From a clone of the project, install dependencies, run setup, then run the test suite. You need Node 22.18 or newer. For the PHP checks, you need PHP 8.1 or newer with the sodium, xml, and mbstring extensions. The npm packages install with `npm install @attackfee/widget`, and the same form for `@attackfee/server`, `@attackfee/agent`, and `@attackfee/mcp`.

```sh
npm ci
npm run setup
npm test
```

`npm run setup` installs the PHP library in `packages/server-php` and the Chromium headless shell used by a homepage check. It does not build. If installing system packages for that shell fails, setup still tries to download the shell on its own. `npm test` builds first, then typechecks, lints, and runs the tests, including the PHP checks. The payment example suite also builds the widget when `packages/widget/dist` is missing.

If you run `npm test` before setup, checks that need the shell or the PHP library skip with a reason that tells you to run `npm run setup`. PHP runners that load the library exit 0 with that same reason when it is absent, so the suite can finish. A checkout that already ran setup still runs those tests.

This is not the local demo. The demo is `npm run demo` and listens at `http://localhost:8787`. See [How to run the local demo](/learn/concepts/how-to-run-the-local-demo). Follow the project README if a later checkout changes the install steps.

## Where Attackfee fits

Use this sequence on a clean checkout before you open a change. The local demo remains the way to try the forms in a browser on your machine.
