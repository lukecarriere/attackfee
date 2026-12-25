---
title: How to set trusted proxies in WordPress
description: List your reverse proxies in wp-config.php with ATTACKFEE_TRUSTED_PROXIES so the WordPress plugin derives the visitor's coarse /24 or /48 network safely. Challenge rate limits still use REMOTE_ADDR.
hub: wordpress
slug: how-to-set-trusted-proxies-in-wordpress
type: how-to
order: 140
related:
  - /learn/concepts/how-to-set-trusted-proxies
  - /learn/wordpress/how-to-install-the-wordpress-plugin
  - /learn/concepts/how-shared-test-vectors-keep-node-and-php-aligned
  - /learn/limits/challenge-rate-limits-on-a-shared-network
  - /docs/wordpress
audience: owners
status: published
schema: WebPage
faq:
  - q: "Where do I configure trusted proxies in WordPress?"
    a: "In wp-config.php using define('ATTACKFEE_TRUSTED_PROXIES', '...'); with comma-separated IP addresses or CIDR ranges."
  - q: "Does the plugin read X-Forwarded-For by default?"
    a: "No. If ATTACKFEE_TRUSTED_PROXIES is unset or empty, or if REMOTE_ADDR is not in that list, X-Forwarded-For is never read."
  - q: "Does the plugin store or log the visitor's full IP address?"
    a: "No. It computes only a coarse /24 (IPv4) or /48 (IPv6) network prefix per request and never stores, logs, or caches it."
  - q: "Does ATTACKFEE_TRUSTED_PROXIES change the WordPress challenge rate limit?"
    a: "No. In packages/wp-attackfee/includes/network.php, the challenge rate limit continues to use REMOTE_ADDR."
---

# How to set trusted proxies in WordPress

On Node, trusted reverse proxies are listed in the `ATTACKFEE_TRUSTED_PROXIES` environment variable. In WordPress, list them in `wp-config.php` as a PHP constant (`packages/wp-attackfee/includes/network.php`):

```php
define('ATTACKFEE_TRUSTED_PROXIES', '10.0.0.0/8, 192.0.2.10, 2001:db8::/32');
```

## How the plugin reads X-Forwarded-For

- **Off by default.** When `ATTACKFEE_TRUSTED_PROXIES` is unset or empty, `X-Forwarded-For` is never read.
- **Right-to-left parsing.** Only when `REMOTE_ADDR` matches one of your listed proxies or CIDR ranges does the plugin walk `X-Forwarded-For` from right to left, skipping listed proxies and taking the first entry that is not a listed proxy.
- **Strict rejection of bad headers.** If that entry is missing, empty, or not a plain IPv4 or IPv6 address, no visitor network is derived. The plugin never falls back to the proxy's own address and never trusts an entry further left. IPv4-mapped IPv6 addresses (`::ffff:a.b.c.d`) are treated as IPv4.

## Coarse network only, and rate-limit caveat

The plugin reduces any derived visitor address to a coarse `/24` (IPv4) or `/48` (IPv6) prefix for load pricing on an optional payment server, matching Node's `coarseKey` output in `docs/net-vectors.json`. That prefix is computed per request and is never stored, logged, or cached.

Note one important detail documented in `network.php`: the plugin's per-minute challenge rate limit still uses `REMOTE_ADDR`. Keep your proxy and rate-limit settings aligned if all requests arrive from one upstream proxy address.

## Where Attackfee fits

Configure `ATTACKFEE_TRUSTED_PROXIES` in `wp-config.php` only if WordPress sits behind a reverse proxy you control and you use an optional payment server. For Node servers, see [How to set trusted proxies](/learn/concepts/how-to-set-trusted-proxies).
