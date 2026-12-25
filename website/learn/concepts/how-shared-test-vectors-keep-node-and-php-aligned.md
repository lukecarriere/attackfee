---
title: How shared test vectors keep Node and PHP aligned
description: docs/vectors.json and docs/net-vectors.json pin canonical JSON, challenge and pass signatures, work verification, and coarse network prefixes so @attackfee/server and packages/server-php produce identical results.
hub: concepts
slug: how-shared-test-vectors-keep-node-and-php-aligned
type: concept
order: 720
related:
  - /learn/concepts/php-library
  - /learn/concepts/node-server-and-express
  - /learn/concepts/what-is-inside-an-attackfee-pass
  - /learn/concepts/how-to-run-the-test-suite-from-a-clean-checkout
  - /learn/wordpress/how-to-set-trusted-proxies-in-wordpress
  - /docs/server
audience: owners
status: published
schema: WebPage
faq:
  - q: "Which files hold the shared Node and PHP test vectors?"
    a: "docs/vectors.json covers protocol signing and verification, and docs/net-vectors.json covers coarse IPv4 and IPv6 network prefixing."
  - q: "How do I run the PHP vector checks locally?"
    a: "After npm run setup, run php tests/php/run-vectors.php and php tests/php/run-net-vectors.php (both also run as part of npm test)."
  - q: "What happens if PHP does not have ext-sodium installed?"
    a: "Standard PBKDF2 vectors still pass, while the Argon2id vector fails because PHP needs sodium_crypto_pwhash for memory-hard mode."
  - q: "Can a pass minted by Node be verified by PHP with the same secret?"
    a: "Yes. Both implementations use the same canonical JSON rules, HMAC-SHA256 signing inputs, and claim checks."
---

# How shared test vectors keep Node and PHP aligned

Attackfee ships two server implementations that speak the same `/v1` wire protocol: `@attackfee/server` in Node and `packages/server-php` in PHP (also bundled inside the WordPress plugin). Rather than trusting prose alone, the repository pins both implementations against shared JSON test vector files.

## What the vector files pin

- `docs/vectors.json`: canonical JSON serialization, challenge signing inputs, pass HS256 JWT signing and verification, and standard and hardened work verification.
- `docs/net-vectors.json`: coarse network key output for IPv4 (`/24`), IPv6 (`/48`), IPv4-mapped IPv6 (`::ffff:a.b.c.d`), and malformed address rejection, keeping Node's `coarseKey` and WordPress's `attackfee_wp_coarse_net` identical.

## Running the vector checks

From a clone after `npm ci` and `npm run setup`, `npm test` runs the Node and PHP vector suites together. You can also run the PHP runners directly:

```sh
php tests/php/run-vectors.php
php tests/php/run-net-vectors.php
php tests/php/run-issuer.php
```

If `packages/server-php/vendor/autoload.php` has not been installed yet, the PHP runners that load the library print a setup notice and exit `0` so `npm test` can finish.

## The ext-sodium requirement for Argon2id

Standard PBKDF2 vectors run on plain PHP 8.1+. Memory-hard Argon2id verification requires the `ext-sodium` extension (`sodium_crypto_pwhash`). Without `ext-sodium`, the Argon2id vector fails while the rest of the standard vectors still pass.

## Where Attackfee fits

If you verify passes in PHP against a Node issuer (or the reverse) using the same `site_id` and `secret`, the shared vectors guarantee wire compatibility. See [How to check passes in PHP](/learn/concepts/php-library) and [How to run the test suite from a clean checkout](/learn/concepts/how-to-run-the-test-suite-from-a-clean-checkout).
