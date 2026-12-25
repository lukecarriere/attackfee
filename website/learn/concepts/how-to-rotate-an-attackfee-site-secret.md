---
title: How to rotate an Attackfee site secret
description: Attackfee signs challenges and passes with one configured HMAC-SHA256 secret. Rotating that secret immediately invalidates in-flight challenges and passes; browsers and agents automatically re-solve and retry.
hub: concepts
slug: how-to-rotate-an-attackfee-site-secret
type: how-to
order: 770
related:
  - /learn/concepts/what-attackfee-yaml-configures
  - /learn/concepts/self-hosting-attackfee
  - /learn/concepts/what-is-inside-an-attackfee-pass
  - /learn/concepts/why-staging-and-production-need-their-own-site-ids
  - /learn/limits/what-happens-if-a-pass-is-copied-or-stolen
  - /docs/self-hosting
audience: owners
status: published
schema: WebPage
faq:
  - q: "What happens to existing passes when I change the site secret?"
    a: "Every pass and challenge signed with the old secret fails HMAC verification immediately. Work passes normally last at most 15 minutes and challenges at most 120 seconds."
  - q: "Will visitors be locked out during a secret rotation?"
    a: "No. attackfee.js and @attackfee/agent automatically fetch a new challenge signed with the new secret and retry. Reads stay free throughout."
  - q: "How long must the new secret be?"
    a: "At least 16 characters, stored in an environment variable (such as ATTACKFEE_SECRET) or Worker secret (SITE_SECRET). Never commit or print it."
  - q: "What if I run multiple Node servers behind a load balancer?"
    a: "Update the secret across all issuer and verifier instances together so one server does not mint passes that another rejects."
---

# How to rotate an Attackfee site secret

Attackfee signs every challenge and every pass with one configured HMAC-SHA256 secret (`secret` in `attackfee.yaml`, usually `env:ATTACKFEE_SECRET`, or `SITE_SECRET` on a Worker). The secret must be at least 16 characters long, must stay on your server, and must never be committed or printed.

## What happens when you rotate it

Because Attackfee verifies against the single active secret, replacing it immediately invalidates:

- Outstanding work challenges (which already expire in at most `120` seconds)
- Existing browser work passes (which normally expire in `15` minutes)
- Existing paid passes (which expire in at most `60` seconds)

This makes rotation fast when responding to a leaked secret: stolen passes stop working right away.

## How to rotate with minimal disruption

- **Generate a fresh secret** of at least 16 random characters (for example, 32 random bytes encoded as hex or base64url).
- **Update every instance together.** If you run separate issuer and verifier servers (or multiple Node replicas), deploy the new environment variable to all of them in the same rollout so a pass minted by one node is not rejected by another. On a Cloudflare Worker, set the secret with `npx wrangler secret put SITE_SECRET`.
- **Expect one automatic retry.** Browsers running `attackfee.js` and automated clients using `@attackfee/agent` recover automatically by fetching a fresh challenge signed with the new secret. Custom scripts that cache a pass should handle a `403` by dropping the old pass and requesting a new challenge.

Page views and other `GET` reads never check the secret and stay available throughout rotation.

## Where Attackfee fits

Rotate your secret immediately if it was ever logged, committed, or shared across environments. See [Why staging and production need their own site ids](/learn/concepts/why-staging-and-production-need-their-own-site-ids) and [What happens if a pass is copied or stolen](/learn/limits/what-happens-if-a-pass-is-copied-or-stolen).
