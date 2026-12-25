---
title: What is inside an Attackfee pass
description: An Attackfee pass is a compact HS256 JWT signed with your site secret. Its payload carries site, action class, expiry, use limit, and a random id, and never contains visitor identity or form data.
hub: concepts
slug: what-is-inside-an-attackfee-pass
type: concept
order: 670
related:
  - /learn/concepts/what-is-a-write-pass
  - /learn/concepts/how-long-a-pass-lasts
  - /learn/concepts/passes-are-per-site
  - /learn/concepts/two-requests-cannot-share-a-pass-use
  - /learn/limits/what-happens-if-a-pass-is-copied-or-stolen
  - /learn/limits/what-attackfee-keeps
  - /docs/server
audience: both
status: published
schema: WebPage
faq:
  - q: "What format is an Attackfee pass?"
    a: "A compact HS256 JWT: base64url header, dot, base64url payload, dot, base64url HMAC-SHA256 signature computed with the site secret."
  - q: "Does a pass contain an email address, IP address, or form input?"
    a: "No. The payload holds only protocol fields: version, site id, action class, use limit, issued-at, expiry, and random pass ids."
  - q: "How does the server know how many uses are left?"
    a: "The pass carries its starting use limit (n) and a 32-hex id (jti). The replay store tracks remaining uses per jti starting from n."
  - q: "Can a browser forge a pass?"
    a: "No, as long as the site secret stays on your server. Signatures are verified in constant time with HMAC-SHA256."
---

# What is inside an Attackfee pass

An Attackfee pass is a compact HMAC JWT (`HS256`) signed with your site secret. Header and payload are serialized as canonical JSON and encoded as base64url without padding.

```text
header  = {"alg":"HS256","typ":"JWT"}
payload = {"cls":"write","exp":1790000901,"iat":1790000001,"jti":"...32 hex...","n":20,"site":"site_abc123","sub":"pass_...16 hex...","v":1}
```

The third segment is `b64url(HMAC-SHA256(secret, b64url(header) + "." + b64url(payload)))`.

## What each claim means

- `v`: protocol version (`1`).
- `site`: the `site_id` that minted the pass. A verifier rejects passes minted for another site.
- `cls`: the action class (`search`, `write`, `account`, or `admin`).
- `n`: maximum uses granted when the pass was minted (default `20` for a work pass, `1` for a paid pass).
- `iat` and `exp`: issued-at and expiry Unix timestamps in seconds (default `iat + 900` for work passes, at most `60` seconds for paid passes).
- `jti`: a 32-hex unique id used as the key in the replay store to count remaining uses.
- `sub`: a random pass subject string (`pass_` plus 16 hex characters).

No visitor IP address, user id, browser fingerprint, or form field is ever placed inside a pass.

## How a verifier checks it

The verifier checks the signature in constant time, verifies that `exp` has not passed, confirms `site` matches `site_id`, confirms `cls` covers the route's required class, and atomically decrements the remaining uses for `jti` in the replay store.

## Where Attackfee fits

You do not need to parse passes by hand when using `@attackfee/server` or `Attackfee\Protocol::verifyPass` in PHP. See [What is an Attackfee pass?](/learn/concepts/what-is-a-write-pass) and [How higher action classes cover lower ones](/learn/concepts/how-higher-action-classes-cover-lower-ones).
