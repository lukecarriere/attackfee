---
title: How to verify passes with the PHP Protocol class
description: Attackfee\Protocol in packages/server-php verifies pass signatures, expiry, site id, and action class in PHP 8.1+. Pair it with single-use replay tracking or /v1/siteverify to enforce use limits.
hub: concepts
slug: how-to-verify-passes-with-the-php-protocol-class
type: how-to
order: 780
related:
  - /learn/concepts/php-library
  - /learn/concepts/how-shared-test-vectors-keep-node-and-php-aligned
  - /learn/concepts/how-to-check-a-pass-with-siteverify
  - /learn/concepts/what-is-inside-an-attackfee-pass
  - /learn/concepts/what-attackfee-error-codes-mean
  - /docs/server
audience: owners
status: published
schema: WebPage
faq:
  - q: "Where do I get the Attackfee\Protocol PHP class?"
    a: "It ships inside the WordPress plugin zip under lib/server-php, or in packages/server-php in a clone of the repo after running composer install. It is not on a public PHP registry."
  - q: "What does Protocol::verifyPass check, and what does it not check?"
    a: "It checks the HS256 signature, expiry, site_id, and action class rank. It is stateless, so your app must also decrement uses by jti in a replay store or call POST /v1/siteverify."
  - q: "What exception does a bad pass throw?"
    a: "Attackfee\AttackfeeError, whose public readonly property codeName holds the Attackfee error code string."
  - q: "Which PHP version and extensions are required?"
    a: "PHP 8.1 or newer with xml and mbstring; ext-sodium is also required if you use hardened Argon2id mode."
---

# How to verify passes with the PHP Protocol class

`packages/server-php/src/Attackfee.php` provides the `Attackfee\Protocol`, `Attackfee\Policy`, and `Attackfee\AttackfeeError` classes (licensed GPL-2.0-or-later). The same library ships inside the official WordPress plugin zip under `lib/server-php`, or you can install its Composer autoloader from a clone in `packages/server-php`. It is not published on a public PHP registry.

## Verifying a pass in PHP

```php
<?php
require __DIR__ . '/vendor/autoload.php';

use Attackfee\AttackfeeError;
use Attackfee\Protocol;

try {
    $claims = Protocol::verifyPass($secret, $pass, time(), $siteId, 'write');
} catch (AttackfeeError $e) {
    http_response_code(403);
    echo json_encode(['error' => $e->codeName]);
    exit;
}
```

`Protocol::verifyPass` validates the compact HS256 JWT format, checks the HMAC-SHA256 signature in constant time, verifies that `exp` is not in the past, confirms `site` matches `$siteId`, and confirms `cls` covers the required action class (`'write'` above). On success it returns the decoded claims array (`jti`, `cls`, `n`, `exp`, `site`, `sub`, `v`).

## Stateless check vs replay enforcement

`Protocol::verifyPass` is stateless. It proves the pass is authentic and unexpired, but it does not track how many times `jti` has been spent. In production, enforce the use limit one of two ways:

- **Call `POST /v1/siteverify`** on your issuer (Node or WordPress) with your secret and the pass, which verifies and atomically spends one use.
- **Track `jti` in your own database or Redis** before accepting the write, failing closed if the store is unavailable.

On WordPress, you do not need to call `Protocol::verifyPass` directly on theme forms; call `attackfee_wp_verify_request('write')` instead, which handles both verification and atomic database replay tracking.

## Other methods in `Protocol` and `Policy`

`Protocol` also exposes `mintChallenge`, `checkChallenge`, `verifySolution`, `newPassClaims`, and `signPass` for building a custom PHP issuer, and `Policy::workParams` computes the standard or hardened work parameters. Hardened Argon2id mode requires PHP `ext-sodium`.

## Where Attackfee fits

Use `Attackfee\Protocol` when integrating Attackfee into a non-WordPress PHP backend. See [How to check passes in PHP](/learn/concepts/php-library) and [How to check a pass with /v1/siteverify](/learn/concepts/how-to-check-a-pass-with-siteverify).
