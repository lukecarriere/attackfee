---
title: What clock skew means for challenges and passes
description: Challenge checks allow 5 seconds of clock skew, and attackfee.js refreshes cached passes 5 seconds before expiry. Keep issuer and verifier clocks synced with NTP because challenges expire in 120 seconds and paid passes in 60.
hub: limits
slug: what-clock-skew-means-for-challenges-and-passes
type: edge-case
order: 170
related:
  - /learn/concepts/how-long-a-pass-lasts
  - /learn/concepts/what-happens-if-a-pass-expires-before-you-send
  - /learn/payments/paid-pass-reuse-and-expiry
  - /learn/payments/what-to-do-if-a-payment-offer-expires-before-you-pay
  - /learn/concepts/what-is-inside-an-attackfee-pass
  - /docs/server
audience: owners
status: published
schema: WebPage
faq:
  - q: "How much clock skew does Attackfee tolerate?"
    a: "Challenge checks allow 5 seconds of skew (skew = 5), and attackfee.js treats a cached pass as expired 5 seconds early (exp > now() + 5) to avoid boundary failures."
  - q: "What happens if my verifier server clock is 2 minutes ahead of my issuer?"
    a: "The verifier will see freshly minted paid passes (60 s TTL) and challenges (120 s TTL) as already expired and reject valid writes."
  - q: "Does a visitor's wrong laptop clock break server verification?"
    a: "The server compares exp against the server's own clock, not the browser's. A badly skewed browser clock can cause attackfee.js to think a cached pass is expired early and re-solve unnecessarily."
  - q: "How do I prevent clock-skew rejections?"
    a: "Run NTP time synchronization on every issuer and verifier host."
---

# What clock skew means for challenges and passes

Attackfee uses short Unix timestamps (`iat` and `exp`, in seconds) so leaked challenges and passes have small windows:

- Work challenges: at most `120` seconds (`challenge_ttl_s: 120`)
- Payment offers: at most `120` seconds (`offer_ttl_s: 120`)
- Paid passes: at most `60` seconds (`pass_ttl_s: 60`)
- Browser work passes: `900` seconds (`15` minutes) by default

## Built-in 5-second margins

Two small safety margins are built into the code:

- **Server challenge check:** `checkChallenge` allows `5` seconds of clock skew (`skew = 5`) so minor drift between hosts does not reject a fresh challenge.
- **Browser cache check:** `attackfee.js` requires `p.exp > now() + 5` before reusing a cached pass, preventing a pass from expiring while the form post is in flight.

## When clock drift causes failures

If your issuer and your verifier run on different machines and their clocks drift apart by more than a minute, freshly minted paid passes (`60` seconds) or challenges (`120` seconds) can be rejected as expired immediately. On a visitor's device, the server still validates against server time, but a skewed client clock can make `attackfee.js` discard a still-valid cached pass early and solve a new challenge.

Keep NTP enabled on every server that mints or verifies Attackfee challenges and passes.

## Where Attackfee fits

Time synchronization is especially important when running a separate Node or PHP verifier alongside an issuer. See [How long does an Attackfee pass last?](/learn/concepts/how-long-a-pass-lasts) and [Paid pass reuse and expiry](/learn/payments/paid-pass-reuse-and-expiry).
