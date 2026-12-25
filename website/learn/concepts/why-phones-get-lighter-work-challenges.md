---
title: Why phones get lighter work challenges
description: Attackfee applies a 0.6 device multiplier for mobile user agents so phones do 60 percent of desktop work, while capping worst-case work at 28 units and browser waits at 8 seconds.
hub: concepts
slug: why-phones-get-lighter-work-challenges
type: concept
order: 690
related:
  - /learn/concepts/what-the-visitor-sees-when-work-is-slow
  - /learn/concepts/memory-hard-mode
  - /learn/concepts/how-adaptive-velocity-raises-work-under-load
  - /learn/concepts/how-to-run-the-local-solve-time-benchmark
  - /learn/concepts/what-attackfee-yaml-configures
  - /docs/widget
audience: owners
status: published
schema: WebPage
faq:
  - q: "How much lighter is a mobile work challenge?"
    a: "By default device_mult is 0.6 for mobile user agents and 1.0 for desktop, so a mobile browser expects 60 percent of the desktop tries."
  - q: "How does the issuer decide whether a client is mobile?"
    a: "From the request User-Agent class (mobile or desktop). There is no device fingerprinting or bot score."
  - q: "What stops a slow phone from waiting too long?"
    a: "Two caps: work.max_units caps every challenge at 28 units worst case, and defaults.max_solve_ms stops the browser worker at 8 seconds and shows the Verify before sending button."
  - q: "Has Attackfee been benchmarked on a real phone?"
    a: "No. The published benchmark uses an emulated mobile profile with a Linux cgroup CPU quota. No real phone has been measured yet."
---

# Why phones get lighter work challenges

A phone CPU is slower than a desktop CPU, so the same number of background hashes takes longer on a phone. Attackfee's policy applies `work.device_mult` to keep mobile form checks fast without dropping the cost to zero.

## How the mobile multiplier works

In `docs/policy.md` and `attackfee.example.yaml`, the issuer computes expected tries from the mode's `unit_tries`, the action class multiplier, `device_mult`, and `velocity_mult`:

- `desktop`: `1.0`
- `mobile`: `0.6`

A phone browser receives 60 percent of the desktop expected tries for the same route class. The issuer picks the class from the request's `User-Agent` header alone; it does not run device fingerprinting or score the visitor.

## Three guardrails for slower devices

- **Standard mode by default.** Standard mode uses WebCrypto PBKDF2-SHA-256 (5,000 iterations per try). Hardened mode (Argon2id, 19 MiB per worker) is off by default because it is heavier on phones.
- **28-unit cap.** `work.max_units` holds `counter_max` to at most `28` units on any single challenge, even when adaptive velocity is enabled.
- **8-second wall-clock cap.** If a browser solve would exceed `max_solve_ms` (default `8000` ms, matched on the script tag with `data-max-solve-ms`), the widget stops waiting and shows the "Verify before sending" button.

## Benchmark caveat

The repository's published benchmark uses an emulated mobile profile under a Linux cgroup CPU quota (desktop median about 0.2 seconds, emulated phone median about 0.4 seconds on standard mode). No real Android or iOS phone has been measured yet.

## Where Attackfee fits

Keep `work.mode` on `standard` unless you have a specific reason to enable memory-hard mode. See [What the visitor sees when work is slow](/learn/concepts/what-the-visitor-sees-when-work-is-slow) and [How to run the local solve-time benchmark](/learn/concepts/how-to-run-the-local-solve-time-benchmark).
