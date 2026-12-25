---
title: How higher action classes cover lower ones
description: Attackfee action classes are ordered from read (0) through search (1x), write (4x), account (8x), and admin (16x). A pass for a higher class is accepted on lower-class routes, never the reverse.
hub: concepts
slug: how-higher-action-classes-cover-lower-ones
type: concept
order: 680
related:
  - /learn/concepts/action-classes
  - /learn/concepts/how-to-configure-action-classes
  - /learn/concepts/how-to-mark-routes
  - /learn/concepts/what-is-inside-an-attackfee-pass
  - /learn/concepts/several-forms-on-one-page
  - /docs/server
audience: both
status: published
schema: WebPage
faq:
  - q: "What is the exact order of action classes?"
    a: "read (0, free), search (1x), write (4x), account (8x), and admin (16x)."
  - q: "Can an account pass be used on a write or search route?"
    a: "Yes. Higher classes cover lower ones on the same site until the pass expires or runs out of uses."
  - q: "Can a search pass be used on a comment or login route?"
    a: "No. A lower-class pass is rejected on any higher-class route."
  - q: "Does a root read route lower unmapped POST requests to read?"
    a: "No. { prefix: '/', class: 'read' } keeps GET, HEAD, and OPTIONS free without lowering unmapped POST writes, which stay write."
---

# How higher action classes cover lower ones

Every Attackfee action class has a fixed rank and cost multiplier in `docs/protocol.md` and `docs/policy.md`:

- `read`: `0` (free; page views and other GET, HEAD, and OPTIONS reads)
- `search`: `1x` (posted search forms)
- `write`: `4x` (comments, contact forms, votes, cart posts, and unmapped POST writes)
- `account`: `8x` (signup, login, password reset)
- `admin`: `16x` (staff mutations)

When your server verifies a pass for a route, it checks whether the pass's `cls` rank is greater than or equal to the route's required class.

## What this means in practice

- **Upgrading is rejected.** A visitor or automated client holding a `search` (`1x`) pass cannot spend it on a `write` (`4x`) or `account` (`8x`) route. The verifier refuses the request, and the client must earn a pass for the higher class.
- **Downgrading is allowed.** A pass minted for `account` (`8x`) is accepted on `write` (`4x`) and `search` (`1x`) routes on the same site, spending one use from its remaining count each time.
- **Root read rules stay safe.** The default route `{ prefix: "/", class: "read" }` keeps every page load free. It never lowers an unmapped `POST`, `PUT`, `PATCH`, or `DELETE` to `read`; unmapped writes default to `write`.

A route configured with `cost: 0` behaves as `read` (for example, when you choose to leave posted search free). Any other numeric `cost` value is rejected as a config error.

## Where Attackfee fits

Assign `account` to signup and login routes and `write` to ordinary forms so an automated caller cannot earn a cheap `search` pass and reuse it against higher-value routes. See [What are Attackfee action classes?](/learn/concepts/action-classes) and [How to choose action classes](/learn/concepts/how-to-configure-action-classes).
