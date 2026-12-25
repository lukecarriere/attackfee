---
title: How Attackfee protects the issuer itself
description: Verifying a solution costs one HMAC check, each challenge id is single-use and expires in 120 seconds, bodies are capped at 1 MB, and challenge minting is rate-limited. Distributed floods still cost CPU.
hub: limits
slug: how-attackfee-protects-the-issuer-itself
type: edge-case
order: 160
related:
  - /learn/limits/network-floods-vs-request-pricing
  - /learn/limits/what-a-429-on-a-challenge-means
  - /learn/limits/how-to-set-the-challenge-rate-limit
  - /learn/limits/fail-closed-behavior
  - /learn/concepts/memory-hard-mode
  - /docs/server
audience: owners
status: published
schema: WebPage
faq:
  - q: "Can an attacker flood /v1/redeem with fake solutions to burn my CPU?"
    a: "Verifying a solution costs one HMAC check on the fast path, so bad solutions are cheap to reject. Each challenge id is claimed before the work check and is single-use."
  - q: "How long does a challenge stay valid?"
    a: "At most 120 seconds (challenge_ttl_s: 120). Replaying a challenge id after first use is refused."
  - q: "Does Attackfee cap request body size?"
    a: "Yes. The Node middleware caps parsed request bodies at 1 MB and rejects larger bodies as malformed."
  - q: "Can a distributed flood still spend issuer CPU?"
    a: "Yes. Minting a challenge costs one KDF call per request, which is heavier in hardened Argon2id mode. Attackfee does not filter network floods."
---

# How Attackfee protects the issuer itself

If an issuer spent heavy CPU verifying bad requests, an attacker could target `/v1/challenge` or `/v1/redeem` instead of your forms. Attackfee limits issuer work with four server-side rules, and states the remaining limit plainly.

## Built-in issuer safeguards

- **Cheap verification, bounded minting.** Minting a challenge costs the issuer one KDF call: one 5,000-iteration PBKDF2 call in standard mode, or one Argon2id call (19 MiB, `t=2`) in hardened mode. Verifying a returned solution costs one HMAC check, so a flood of bogus solutions is cheap to reject.
- **Single-use challenges with a 120-second cap.** Every challenge carries a fresh 16-byte id, is signed with the site secret (HMAC-SHA256), and expires in at most 120 seconds. Its id is claimed in the replay store before the work check runs, so one signed challenge costs at most one server-side verify.
- **Per-IP challenge minting cap.** `GET /v1/challenge` and the inline challenge attached to a `403` share a per-IP limit (default `60` per minute via `rate_limit.challenge_per_min`). Over the limit, `GET /v1/challenge` returns `429`, and a gate `403` carries no challenge.
- **1 MB body cap.** The Node middleware caps parsed JSON and urlencoded request bodies at 1 MB (`1 << 20` bytes) and rejects larger payloads as `malformed`.

## The honest limit

A distributed flood across many IP addresses can still make the issuer spend CPU minting challenges, and that cost is much higher in hardened Argon2id mode than in standard mode. Attackfee does not filter network floods. Keep your host's flood defense in front of the site, and fail closed (`503`) if the replay store is unreachable.

## Where Attackfee fits

Use these rules to size your issuer and configure your proxy. See [Why Attackfee does not stop network floods](/learn/limits/network-floods-vs-request-pricing) and [How to set the challenge rate limit](/learn/limits/how-to-set-the-challenge-rate-limit).
