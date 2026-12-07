---
title: Why staging and production need their own site ids
description: An Attackfee pass is for one site. Give a staging or preview origin its own issuer, secret, and site id, just as you would for a second production site. A pass from one will not authorize a write on the other.
hub: concepts
slug: why-staging-and-production-need-their-own-site-ids
type: edge-case
order: 590
related:
  - /learn/concepts/passes-are-per-site
  - /learn/concepts/what-attackfee-yaml-configures
  - /learn/concepts/what-is-a-write-pass
  - /learn/concepts/how-to-check-writes-on-your-server
  - /learn/concepts/self-hosting-attackfee
  - /docs/server
  - /docs/self-hosting
audience: owners
status: published
schema: WebPage
faq:
  - q: "Can staging and production share one site id?"
    a: "No. Each site needs its own issuer, its own secret, and its own passes. A pass is checked for that site."
  - q: "Does this apply to a preview origin too?"
    a: "Yes. A different origin that accepts writes is a different site for this purpose."
  - q: "Will a pass cookie from production work on staging?"
    a: "It should not. The server check includes the site id. The cookie still only works for the site that issued it."
  - q: "Do people pay on staging?"
    a: "No. People never pay money. A self-hosted issuer uses a stub backend by default, including on a staging host you run yourself."
---

# Why staging and production need their own site ids

An Attackfee pass is for one site. If you run a staging or preview origin as well as production, treat them as different sites. Each one needs its own issuer, its own secret, and its own site id. A pass minted on one will not authorize a write on the other.

This is the same rule as any two origins you operate. The server check includes the site id. If you copy a pass to the other host, that host should refuse it. The `attackfee_pass` cookie still only works for the site that issued it.

Do not share the production secret with staging. `site_id` and `secret` are set in `attackfee.yaml` on a Node issuer (the secret is at least 16 characters and should come from the environment). A self-hosted issuer uses a stub backend by default, so a staging host you run yourself does not take live payments unless you configure that path separately. People never pay money.

## Where Attackfee fits

See [Do passes work across sites?](/learn/concepts/passes-are-per-site) and [What attackfee.yaml configures](/learn/concepts/what-attackfee-yaml-configures). The first of those pages owns the definition; this page applies it to staging and preview origins.
