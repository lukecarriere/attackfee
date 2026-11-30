---
title: What the challenge rate limit means on a shared network
description: The Node issuer caps work-challenge minting at 60 per minute per network address by default. People who share an address can hit that cap together. A request over the cap gets 429.
hub: limits
slug: challenge-rate-limits-on-a-shared-network
type: edge-case
order: 130
related:
  - /learn/limits/how-to-set-the-challenge-rate-limit
  - /learn/limits/what-a-429-on-a-challenge-means
  - /learn/concepts/how-to-set-trusted-proxies
  - /learn/limits/network-floods-vs-request-pricing
  - /learn/concepts/what-attackfee-yaml-configures
  - /docs/server
  - /docs/ask
audience: owners
status: published
schema: WebPage
faq:
  - q: "What is the default cap?"
    a: "60 challenges per minute per network address, if you leave rate_limit.challenge_per_min out of the config."
  - q: "What does a client see when the cap is hit?"
    a: "HTTP 429, error rate_limited, and retry-after of 60 seconds."
  - q: "Does a person's browser usually hit this?"
    a: "No. A browser earns a work pass in the background and does not usually mint challenges at this rate. The cap matters more when many clients share one address, or when a script is minting quickly."
  - q: "How do I avoid counting everyone as the proxy?"
    a: "On Node, list trusted proxies if the issuer sits behind one. On WordPress, the challenge rate limit always uses REMOTE_ADDR."
---

# What the challenge rate limit means on a shared network

The Node issuer caps how many work challenges it will mint for one network address in a minute. The default is 60. If several people share an address, as they might on an office network, a campus, or a carrier-grade NAT, their challenge requests count toward the same cap. A request over the cap gets HTTP `429`, the error `rate_limited`, and `retry-after` of 60 seconds.

This cap protects the issuer's CPU. Minting a challenge costs work on the server. It is not a general flood filter, and it is not a judgment about who the caller is. A person's browser earns a work pass in the background and does not usually mint challenges at this rate. The cap shows up when many clients behind one address request challenges at once, or when a script is minting quickly.

Get the visitor address right if the issuer sits behind a reverse proxy. List that proxy in `ATTACKFEE_TRUSTED_PROXIES`. If you skip that, many visitors can look like one address, and honest traffic can hit `429` sooner. On WordPress, the challenge rate limit always uses `REMOTE_ADDR`. You can raise or lower `rate_limit.challenge_per_min` if you have a reason. People never pay money.

## Where Attackfee fits

See [How to set the challenge rate limit](/learn/limits/how-to-set-the-challenge-rate-limit), [What a 429 on a challenge means](/learn/limits/what-a-429-on-a-challenge-means), and [How to set trusted proxies](/learn/concepts/how-to-set-trusted-proxies).
