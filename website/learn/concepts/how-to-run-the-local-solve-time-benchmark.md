---
title: How to run the local solve-time benchmark
description: Run npm run bench from a clone to measure standard and hardened work solve times across desktop and cgroup-throttled mobile Chromium profiles. Results land under bench/results/.
hub: concepts
slug: how-to-run-the-local-solve-time-benchmark
type: how-to
order: 710
related:
  - /learn/concepts/how-to-run-the-test-suite-from-a-clean-checkout
  - /learn/concepts/why-phones-get-lighter-work-challenges
  - /learn/concepts/memory-hard-mode
  - /learn/concepts/what-the-visitor-sees-when-work-is-slow
  - /learn/limits/gpu-grinding
  - /docs
audience: owners
status: published
schema: WebPage
faq:
  - q: "What profiles does npm run bench measure?"
    a: "Four profiles: desktop-standard, desktop-hardened, phone-standard, and phone-hardened, running real /v1/challenge and /v1/redeem solves through headless Chromium."
  - q: "Why does the mobile profile use a Linux cgroup instead of DevTools CPU throttling?"
    a: "Chromium's CDP CPU throttle does not apply to dedicated web workers, and all Attackfee solving runs in dedicated workers."
  - q: "Does npm run bench replace testing on a real phone?"
    a: "No. The phone profiles are emulated with a CPU quota (45 percent of one core for standard, 180 percent for hardened). A real device still has to be measured separately."
  - q: "Can I run fewer solves for a quick local check?"
    a: "Yes. Set BENCH_SOLVES (default 210) and BENCH_WARMUP (default 10) in the environment."
---

# How to run the local solve-time benchmark

From a clone of the repository (after `npm ci` and `npm run setup`), run the benchmark harness to measure real `/v1/challenge` and `/v1/redeem` solve times on your machine:

```sh
npm run bench
```

The harness runs 10 warm-up solves followed by 210 counted solves per profile (every counted solve is kept) across four profiles:

- `desktop-standard` and `desktop-hardened`: headless Chromium at `1350x940` with no CPU throttling.
- `phone-standard` and `phone-hardened`: mobile viewport and user agent (so the issuer applies `device_mult: 0.6`), with every Chromium process placed in a Linux cgroup v2 CPU quota.

## Why cgroup v2 quotas are used

Chromium's DevTools CPU throttling does not reach dedicated web workers, and all browser work solving runs inside dedicated workers. The benchmark instead applies a cgroup quota matched to the cores each engine keeps busy:

- `45%` of one core for `phone-standard` (WebCrypto PBKDF2 keeps about one core busy even with four workers).
- `180%` (`4 x 45%`) for `phone-hardened` (WebAssembly Argon2id keeps all four workers busy).

Each run prints the measured `slowdown_vs_desktop` ratio rather than assuming a fixed slowdown. This is still an emulated phone profile; a real Android or iOS device is not measured by this script.

## Output files and environment variables

Each run writes a UTC-stamped folder under `bench/results/<timestamp>/` containing one CSV per profile (`took_ms`, `e2e_ms`, `tries`, `counter_max`, `expected_tries`), `results.json`, `summary.json`, and `summary.md` (with nearest-rank percentiles), and updates `bench/results/LATEST`.

You can tune run length with `BENCH_SOLVES` (default `210`), `BENCH_WARMUP` (default `10`), `BENCH_SOLVES_HARDENED_PHONE`, and `BENCH_CGROUP_QUOTA_PCT_STANDARD` (default `45`).

## Where Attackfee fits

Run `npm run bench` before changing `work.standard` or `work.hardened` defaults in `attackfee.yaml`. See [Why phones get lighter work challenges](/learn/concepts/why-phones-get-lighter-work-challenges) and [When to turn on memory-hard work](/learn/concepts/memory-hard-mode).
