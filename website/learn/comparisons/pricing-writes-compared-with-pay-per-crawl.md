---
title: Pricing writes compared with pay-per-crawl
description: Pay-per-crawl charges or blocks GET requests from crawlers and answer engines. Attackfee leaves reads, docs, and Markdown twins free and prices only write routes like comments, forms, logins, and write APIs.
hub: comparisons
slug: pricing-writes-compared-with-pay-per-crawl
type: comparison
order: 40
related:
  - /learn/concepts/why-reads-should-stay-free
  - /learn/concepts/open-to-read-priced-to-write
  - /learn/limits/why-page-view-gating-should-stay-off
  - /learn/agents/how-crawlers-and-answer-engines-are-treated
  - /learn/agents/a-docs-site-open-to-crawlers
  - /learn/limits/what-attackfee-is-not-for
  - /learn/comparisons/rate-limiting-vs-pricing-writes
audience: both
status: published
schema: WebPage
faq:
  - q: "Does Attackfee charge AI crawlers to read my pages?"
    a: "No. Attackfee leaves GET page views, docs, and Markdown twins free. Its own manifest lists page views, crawler blocking, and citation licensing under not_for."
  - q: "What is the main difference between pay-per-crawl and Attackfee?"
    a: "Pay-per-crawl gates the read side (GET requests for content). Attackfee leaves the read side open and prices only the write side (POST, PUT, PATCH, DELETE routes that store or change something)."
  - q: "Why not put a gate on page views too?"
    a: "Gating page views hides your site from new readers, search engines, and answer engines. Attackfee is built so reads stay open and writes carry a small cost."
  - q: "Can an automated client still read my site and then pay or do work to write?"
    a: "Yes. Reading stays free with no pass. Only when the client submits a comment, form, login, or write API call does it earn a work pass or pay an HTTP 402 offer where payments are on."
---

# Pricing writes compared with pay-per-crawl

Pay-per-crawl systems and Attackfee both use HTTP responses to put a cost on automated traffic, but they act on opposite halves of a website.

## What pay-per-crawl targets

Pay-per-crawl targets the **read side** (`GET` requests for articles, documentation, product pages, and feeds). Its goal is to meter or block crawlers and answer engines from fetching public pages unless they pay or hold a license. The trade-off is visibility: blocking or gating `GET` requests can hide your content from new readers, search indexes, and answer engines.

## What Attackfee targets

Attackfee targets the **write side** (`POST`, `PUT`, `PATCH`, and `DELETE` requests that store data, send mail, trigger staff review, or hit a paid backend). `GET`, `HEAD`, and `OPTIONS` page views stay free by default, and Attackfee's own `/.well-known/attackfee.json` explicitly lists `page views`, `crawler blocking`, and `citation licensing` under `not_for`.

- **Reads stay open:** People, search crawlers, and AI answer engines fetch HTML pages and `.md` twins with no pass and no gate.
- **Writes carry a small cost:** Comments, contact forms, signups, logins, posted search, and write APIs require a valid pass earned through background work (people never pay money) or, on sites with payments enabled such as `attackfee.dev`, through an HTTP 402 offer.
- **No caller scoring:** Attackfee prices the action rather than trying to guess whether a `GET` visitor is a crawler or a person.

## When to choose which

If your goal is to license or restrict scraping of articles, that is a read-side problem outside Attackfee's scope. If your goal is to stay fully discoverable on the open web while making automated form and API abuse expensive, price writes and leave reads free.

## Where Attackfee fits

Use Attackfee when you want open documentation and public pages paired with priced write surfaces. See [Open to read, priced to write](/learn/concepts/open-to-read-priced-to-write) and [What Attackfee is not for](/learn/limits/what-attackfee-is-not-for).
