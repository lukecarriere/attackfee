---
title: How longest-prefix route matching works
description: When several route rules in attackfee.yaml match a request path, classifyPath selects the longest matching prefix. Unmapped POST writes still default to write, and GET reads stay free.
hub: concepts
slug: how-longest-prefix-route-matching-works
type: concept
order: 730
related:
  - /learn/concepts/how-to-mark-routes
  - /learn/concepts/what-attackfee-yaml-configures
  - /learn/concepts/how-higher-action-classes-cover-lower-ones
  - /learn/concepts/how-to-leave-a-search-route-free
  - /learn/limits/why-page-view-gating-should-stay-off
  - /docs/server
audience: owners
status: published
schema: WebPage
faq:
  - q: "What happens if two routes in attackfee.yaml match the same URL?"
    a: "The rule with the longest matching prefix wins. For example, /api/account beats /api for a POST to /api/account/reset."
  - q: "Does a root read rule disable checks on unmapped POST routes?"
    a: "No. classifyPath skips { prefix: '/', class: 'read' } for non-GET methods, so any unmapped POST, PUT, PATCH, or DELETE stays write."
  - q: "How do I make a specific POST route free?"
    a: "Add a route entry for that prefix with cost: 0 (or class: read). Any other numeric cost value is rejected at config load."
  - q: "Does route order in attackfee.yaml matter when prefixes differ in length?"
    a: "No. Matching compares prefix length, not list order."
---

# How longest-prefix route matching works

Your `attackfee.yaml` file maps URL prefixes to action classes (`read`, `search`, `write`, `account`, `admin`). When a request arrives, `classifyPath` in `@attackfee/server` picks the matching rule with the longest prefix (`path.startsWith(r.prefix)`).

```yaml
routes:
  - { prefix: "/", class: read }
  - { prefix: "/api", class: write }
  - { prefix: "/api/account", class: account }
  - { prefix: "/search", class: search, cost: 0 }
```

In this configuration:

- A `POST` to `/api/account/reset` matches both `/api` and `/api/account`. `/api/account` is longer, so the request requires an `account` (`8x`) pass.
- A `POST` to `/api/comments` matches `/api` and requires a `write` (`4x`) pass.
- A `POST` to `/search` matches `/search` with `cost: 0`, which resolves to `read` (free).
- A `POST` to `/feedback` matches no write rule. The root `{ prefix: "/", class: read }` rule is ignored for non-GET methods, so the unmapped `POST` defaults to `write`.

## How GET, HEAD, and OPTIONS are handled

Page loads (`GET`, `HEAD`, and `OPTIONS`) always resolve to `read` unless the longest matching rule explicitly sets `get: true` with `cost` not equal to `0`. Because gating page views hides a site from readers and answer engines, `loadConfig` refuses any `get: true` rule unless `confirm_page_view_gating: true` is also set. Leave page views free.

## Where Attackfee fits

Use narrow prefixes for higher-cost routes like login, signup, and admin mutations while keeping `{ prefix: "/", class: read }` at the root. See [How to mark which routes are writes](/learn/concepts/how-to-mark-routes) and [How higher action classes cover lower ones](/learn/concepts/how-higher-action-classes-cover-lower-ones).
