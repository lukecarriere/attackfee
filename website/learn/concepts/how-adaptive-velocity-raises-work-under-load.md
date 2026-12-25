---
title: How adaptive velocity raises work under load
description: Adaptive velocity is off by default. When turned on, repeated redeems from the same coarse network prefix raise the work multiplier and, on standard mode, can escalate to memory-hard work.
hub: concepts
slug: how-adaptive-velocity-raises-work-under-load
type: concept
order: 650
related:
  - /learn/concepts/memory-hard-mode
  - /learn/concepts/action-classes
  - /learn/concepts/what-attackfee-yaml-configures
  - /learn/limits/gpu-grinding
  - /learn/limits/funded-attackers
  - /learn/limits/challenge-rate-limits-on-a-shared-network
  - /docs/server
audience: owners
status: published
schema: WebPage
faq:
  - q: "Is adaptive velocity on by default?"
    a: "No. adaptive.velocity defaults to false in attackfee.yaml."
  - q: "Does velocity block an IP address?"
    a: "No. The coarse key is used for cost only, never to block a caller."
  - q: "How coarse is the velocity key?"
    a: "Site id plus a /24 prefix for IPv4 or a /48 prefix for IPv6, plus the action class. If no client address is available, the multiplier stays 1."
  - q: "What are the default velocity steps?"
    a: "Over a 60-second window, 20 redeems gives 2x, 40 gives 4x, 80 gives 8x, and 160 gives 16x, capped at max_units (28 units)."
---

# How adaptive velocity raises work under load

By default, every work challenge for an action class costs the same number of tries (`adaptive.velocity: false`). When you turn adaptive velocity on, repeated redeems from the same coarse network prefix raise the work cost over a rolling window instead of blocking the caller.

## How the multiplier works

Attackfee keys velocity on `site_id`, a coarse network prefix (`/24` for IPv4 or `/48` for IPv6), and the action class. That key is used for cost only, never to block. If no usable client address is present, there is no shared fallback key and the multiplier stays `1`.

In `packages/protocol/src/policy.ts` and `packages/server-node/src/config.ts`, the default rolling window is 60 seconds (`velocity_window_s: 60`) with four steps:

- 20 recent redeems: `2x`
- 40 recent redeems: `4x`
- 80 recent redeems: `8x`
- 160 recent redeems: `16x`

Total work per check is still capped by `work.max_units` (default `28` units), and `device_mult` still applies (`0.6` on mobile, `1.0` on desktop). On an issuer with payments enabled, the same velocity multiplier scales the offer price so a paying burst also costs more per write.

## Automatic escalation to memory-hard work

When `work.mode` is `standard` and `adaptive.velocity` is `true`, the policy escalates to the hardened Argon2id engine once the velocity multiplier reaches `4x` (or for the `admin` class). Escalation runs on the Node issuer; the local edge worker runs the standard engine only.

## Limits to keep in mind

Because velocity uses `/24` and `/48` prefixes, heavy traffic from a shared network can raise work for other callers on that prefix until the 60-second window rolls over. A distributed flood spread across many prefixes will not trip a single prefix's velocity threshold.

## Where Attackfee fits

Leave `adaptive.velocity` off until you have observed real traffic, or test it locally first. See [When to turn on memory-hard work](/learn/concepts/memory-hard-mode) and [What attackfee.yaml configures](/learn/concepts/what-attackfee-yaml-configures).
