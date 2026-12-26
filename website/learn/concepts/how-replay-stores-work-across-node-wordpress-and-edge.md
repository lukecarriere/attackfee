---
title: How replay stores work across Node, WordPress, and edge
description: Attackfee tracks single-use challenge ids and pass use counts in an atomic replay store. Node ships MemoryStore behind AttackfeeStore, WordPress uses atomic SQL rows, and the edge worker uses AttackfeeStoreDO.
hub: concepts
slug: how-replay-stores-work-across-node-wordpress-and-edge
type: concept
order: 760
related:
  - /learn/limits/fail-closed-behavior
  - /learn/concepts/two-requests-cannot-share-a-pass-use
  - /learn/concepts/how-to-run-the-edge-worker-locally
  - /learn/wordpress/what-uninstalling-the-wordpress-plugin-removes
  - /learn/concepts/what-is-inside-an-attackfee-pass
  - /docs/server
audience: owners
status: published
schema: WebPage
faq:
  - q: "Why does Attackfee need a replay store when passes are signed JWTs?"
    a: "Signatures prove authenticity and expiry, but only a store can enforce that a challenge id is redeemed once and that a pass does not exceed its use limit."
  - q: "Is Node's MemoryStore meant for multi-instance production?"
    a: "No. MemoryStore is an in-memory store for the local demo and tests. For multi-instance Node deployments, pass a shared AttackfeeStore implementation (such as Redis) to Attackfee.create."
  - q: "How does WordPress enforce atomic counts without an external cache?"
    a: "It writes options-table rows with autoload set to off and uses plain SQL INSERT for challenge first-use and conditional UPDATE for pass decrements, bypassing object caching."
  - q: "What happens if any replay store fails or is unreachable?"
    a: "All three implementations fail closed and refuse protected writes with 503 (store_unavailable). Reads stay free."
---

# How replay stores work across Node, WordPress, and edge

A signed challenge or pass proves who minted it and when it expires, but it cannot stop replay by itself. Every Attackfee issuer therefore backs `/v1/redeem` and pass verification with an atomic replay store that tracks two things: whether a `challenge.id` has already been claimed, and how many uses remain for a pass `jti`.

## Node (`@attackfee/server`)

`packages/server-node/src/stores.ts` defines the `AttackfeeStore` interface (`firstUse`, `consume`, `peek`, `setTag`, `getTag`, plus optional `consumeTagged`). By default `Attackfee.create` uses `MemoryStore`, which keeps entries in memory and sweeps expired keys as time advances. `MemoryStore` is built for local demos, tests, and single-process setups. If you run multiple Node processes behind a load balancer, pass a shared `AttackfeeStore` implementation (for example, backed by Redis or SQLite) in `Attackfee.create(config, { store })`.

## WordPress (`packages/wp-attackfee`)

The WordPress plugin stores replay and use-count entries directly in the `wp_options` table (`attackfee_wp_c_<exp+60>_<id>` and `attackfee_wp_u_<exp+60>_<jti>`, with `autoload = 'off'`). It queries the database directly with `INSERT` and conditional `UPDATE ... WHERE (option_value + 0) > 0` so concurrent requests cannot race or read stale object-cache answers. An hourly cron task (`attackfee_wp_cleanup`) drops expired rows in batches of up to `5000`.

## Edge worker (`packages/edge-cf`)

The edge worker routes all single-use state and pass decrements through one named SQLite-backed Durable Object (`AttackfeeStoreDO`, bound as `ATTACKFEE_STORE`). Because one Durable Object serializes writes, `consumeTagged` spends one use and reads the pass tag in a single round trip. KV cannot make atomic single-use decisions and is used only for the optional route list.

## Shared fail-closed rule

Across Node, WordPress, and the edge worker, any store error throws `store_unavailable` and refuses the protected write (`503`) rather than waving it through. Page views stay unaffected because reads never touch the replay store.

## Where Attackfee fits

Choose a shared replay store whenever more than one server instance verifies passes for the same site. See [What happens if the pass store is down?](/learn/limits/fail-closed-behavior) and [Two requests cannot share a pass use](/learn/concepts/two-requests-cannot-share-a-pass-use).
