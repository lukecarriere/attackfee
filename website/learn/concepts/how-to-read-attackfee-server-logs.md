---
title: How to read Attackfee server logs
description: The Node issuer and local edge worker emit JSON-line events to stdout. Separate pass_absent from pass_reject when measuring rejections, and note that visitor bodies, cookies, and IPs are never logged.
hub: concepts
slug: how-to-read-attackfee-server-logs
type: how-to
order: 630
related:
  - /learn/concepts/node-server-and-express
  - /learn/concepts/how-to-read-v1-health
  - /learn/concepts/what-attackfee-error-codes-mean
  - /learn/limits/what-attackfee-keeps
  - /learn/concepts/how-to-run-the-edge-worker-locally
  - /docs/server
audience: owners
status: published
schema: WebPage
faq:
  - q: "What is the difference between pass_absent and pass_reject?"
    a: "pass_absent is first contact, when a gated request carried no pass at all. pass_reject counts real rejections only: expired, replayed, invalid, wrong site, wrong class, or exhausted passes."
  - q: "Do server logs contain form fields, cookies, or IP addresses?"
    a: "No. Form bodies, cookies, Authorization values, pass strings, IP addresses, and invoices are never logged."
  - q: "How do I see browser solve times in the logs?"
    a: "Each redeem_ok event includes took_ms for work redeems. Counter snapshots also report avg_took_ms, took_ms_p50, and took_ms_p95."
  - q: "Are discovery fetches logged?"
    a: "Yes. manifest_fetch counts GET /.well-known/attackfee.json and agents_json_fetch counts GET /.well-known/agents.json, with no visitor fields."
---

# How to read Attackfee server logs

The Node issuer (`@attackfee/server`) and the local edge worker (`packages/edge-cf`) write JSON-line events to stdout. Each line has an ISO timestamp (`ts`), an `event` name, and event fields.

## Key events

- `challenge_minted`: a work challenge was issued, with `cls`, `client`, `mode`, `alg`, `counter_max`, and `velocity_mult`.
- `redeem_ok` and `redeem_fail`: a challenge solution or payment was redeemed, or failed with a `reason`. Work redeems include `took_ms` and `verify_ms`.
- `pass_accept`: a protected write passed verification, with `cls`, `action`, and `remaining` uses.
- `pass_absent`: a gated request arrived with no pass at all (first contact), with `action` and the gate `status` (`402` or `403`).
- `pass_reject`: a real pass failure (`expired`, `replayed`, `invalid`, wrong site, wrong class, or exhausted), with `reason` and `action`.
- `offer_shown` and `work_after_402`: a 402 response carried at least one offer, or an automated client followed a 402's `challenge_url` to do the work instead of paying.
- `manifest_fetch` and `agents_json_fetch`: a client read `/.well-known/attackfee.json` or `/.well-known/agents.json`.
- `settlement_degraded`: the payment path degraded to work-only, with a `reason`.
- `counters`: a periodic snapshot of totals, including `turned_away` (gate 403s) plus `avg_took_ms`, `took_ms_p50`, and `took_ms_p95` computed from recent work redeems.

Keep `pass_absent` separate from `pass_reject`. First-contact writes with no pass are expected for automated callers discovering the check. Real rejection rates should be computed from `pass_reject`.

## What is never logged

Attackfee never writes form bodies, cookies, `Authorization` headers, pass strings, client IP addresses, or invoices to logs. Discovery events carry no visitor fields at all.

## Where Attackfee fits

Use these JSON lines to monitor solve times, rejection reasons, and whether automated callers choose work or payment. See [What Attackfee keeps, and what it does not](/learn/limits/what-attackfee-keeps) and [What Attackfee error codes mean](/learn/concepts/what-attackfee-error-codes-mean).
