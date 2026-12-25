---
title: How to run the edge worker locally
description: packages/edge-cf is a local-only Worker that serves /v1/* and gates writes in front of any origin without origin changes. Reads proxy straight through, and single-use state runs in one Durable Object.
hub: concepts
slug: how-to-run-the-edge-worker-locally
type: how-to
order: 640
related:
  - /learn/concepts/self-hosting-attackfee
  - /learn/concepts/how-to-run-the-local-demo
  - /learn/concepts/memory-hard-mode
  - /learn/limits/fail-closed-behavior
  - /learn/limits/why-page-view-gating-should-stay-off
  - /docs/self-hosting
audience: owners
status: published
schema: WebPage
faq:
  - q: "Does packages/edge-cf deploy to a live domain?"
    a: "No. Its wrangler.toml has no account, route, or zone. It is local-only and runs under wrangler dev --local."
  - q: "What happens to GET requests on the edge worker?"
    a: "GET, HEAD, and OPTIONS outside /v1/ and /attackfee/v1/ are proxied to ORIGIN before any Attackfee code runs. The edge worker never gates a GET."
  - q: "Where does single-use pass state live?"
    a: "In one named Durable Object instance, AttackfeeStoreDO, bound as ATTACKFEE_STORE. KV holds the optional route list only, and binding KV without the Durable Object throws before handling requests."
  - q: "Does the edge worker support memory-hard mode?"
    a: "No. Standard engine only. Runtime WebAssembly compilation is disallowed in Workers, so Argon2id escalation and hardened mode are off there."
---

# How to run the edge worker locally

`packages/edge-cf` is a local-only Worker that acts as both the `/v1/*` issuer and the write gate in front of any `ORIGIN`, with no changes required on the origin server. Its `wrangler.toml` has no account, route, or zone on purpose, so nothing in that package deploys or requires a login.

## Start it against the local demo

From a clone of the repository, start the local demo (`npm run demo` on `http://127.0.0.1:8787`), then build the widget files and start the edge worker:

```sh
npm run build
cp packages/edge-cf/.dev.vars.example packages/edge-cf/.dev.vars
npm run dev -w packages/edge-cf
```

The worker listens on `http://127.0.0.1:8789` and fronts `http://127.0.0.1:8787` by default. You can test `/v1/health` and an unpaid POST to `/contact` against port `8789`:

```sh
curl -s http://127.0.0.1:8789/v1/health
curl -s -X POST -H 'accept: application/json' http://127.0.0.1:8789/contact -d '{}'
```

The POST returns HTTP 403 with `attackfee_required` and an inline work challenge. An HTML browser POST without a pass gets a 403 interstitial with a `data-attackfee` form that re-sends urlencoded fields up to 16 KB after the check.

## Behavior and limits

- **Reads stay free.** `GET`, `HEAD`, and `OPTIONS` outside `/v1/` and `/attackfee/v1/` are proxied to `ORIGIN` before any Attackfee code runs, even if Attackfee config is broken. The edge worker never gates a `GET`.
- **Single-use state.** Challenge first-use and pass use counts run in one named Durable Object (`AttackfeeStoreDO`, bound as `ATTACKFEE_STORE`). `ATTACKFEE_KV` holds only the optional `attackfee_routes` JSON list. Binding KV without `ATTACKFEE_STORE` throws before handling requests because KV cannot enforce single-use state on its own.
- **Work-only and standard engine.** `packages/edge-cf` is work-only (`/v1/price` returns stub status and paid redeems return `400 unsupported`). It runs the standard PBKDF2 engine only, because Workers disallow runtime WebAssembly compilation for Argon2id.

## Where Attackfee fits

Use `packages/edge-cf` locally to test an edge gate in front of an existing app without modifying origin code. See [How to run the local demo](/learn/concepts/how-to-run-the-local-demo) and [How to self-host Attackfee](/learn/concepts/self-hosting-attackfee).
