---
title: How to use Attackfee alongside rate limits
description: Keep a request ceiling if you need one. Put Attackfee on the writes. A valid pass is not a license to flood the handler. The two controls solve different problems and can be used together.
hub: limits
slug: how-to-use-attackfee-alongside-rate-limits
type: how-to
order: 140
related:
  - /learn/comparisons/rate-limiting-vs-pricing-writes
  - /learn/limits/what-a-429-on-a-challenge-means
  - /learn/limits/how-to-set-the-challenge-rate-limit
  - /learn/limits/network-floods-vs-request-pricing
  - /learn/concepts/how-to-check-writes-on-your-server
  - /learn/write-surfaces/how-to-protect-a-write-api
  - /docs/server
audience: owners
status: published
schema: WebPage
faq:
  - q: "Does Attackfee replace my API rate limit?"
    a: "No. Keep a ceiling if you need one. A valid pass is not a license to flood the handler."
  - q: "Is a 402 a rate limit?"
    a: "No. HTTP 402 means payment is required. HTTP 429 means too many requests."
  - q: "What about Attackfee's own 429?"
    a: "That cap is on challenge minting, to protect the issuer's CPU. It is not a substitute for a limit on your write handler."
  - q: "Will this stop a flood of GET traffic?"
    a: "No. Reads stay free, and Attackfee does not filter network floods. Keep that defense in front of the site."
---

# How to use Attackfee alongside rate limits

Rate limiting and pricing writes solve different problems. You can use both. Keep a request ceiling if you need one, and put Attackfee on the routes that change something. A valid pass means the write paid its cost. It is not a license to flood the handler.

Check the pass on your server first, or in the same gate as your other checks, and fail closed if the pass store is down. Then apply your own rate limit, account rules, and handler logic as you already do. Attackfee does not replace those controls. It does not cap ordinary reads, and it does not stop a network flood.

Attackfee also has a narrow 429 on challenge minting. The default is 60 challenges per minute per network address. That protects the issuer's CPU. It is not the ceiling you put on your own write API. For the difference between a cap and a priced write, see [Rate limiting compared with pricing writes](/learn/comparisons/rate-limiting-vs-pricing-writes). People never pay money.

## Where Attackfee fits

See [How to set the challenge rate limit](/learn/limits/how-to-set-the-challenge-rate-limit), [Why Attackfee does not stop network floods](/learn/limits/network-floods-vs-request-pricing), and [How to check writes on your own server](/learn/concepts/how-to-check-writes-on-your-server).
