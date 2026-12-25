---
title: How to use the agent SDK with WordPress
description: On WordPress, the plugin serves /v1 under /wp-json/attackfee/v1/. Pass issuer alongside base in createAgent so @attackfee/agent solves work challenges and retries protected writes cleanly.
hub: agents
slug: how-to-use-the-agent-sdk-with-wordpress
type: how-to
order: 180
related:
  - /learn/agents/agent-sdk
  - /learn/wordpress/how-to-install-the-wordpress-plugin
  - /learn/wordpress/wordpress-what-is-covered
  - /learn/wordpress/wordpress-test-mode-is-work-only
  - /learn/wordpress/protecting-classic-woocommerce-checkout
  - /docs/agent
  - /docs/wordpress
audience: agents
status: published
schema: WebPage
faq:
  - q: "Why do I need to pass issuer for a WordPress site?"
    a: "By default createAgent expects /v1 at the base origin. The WordPress plugin serves /v1 under /wp-json/attackfee/v1/, so issuer must be set to <site>/wp-json/attackfee."
  - q: "What HTTP status does WordPress test mode return to an agent?"
    a: "403 with a work-only challenge. Test mode is work only, and the plugin takes no payments itself. A 402 appears only when usage payouts are configured."
  - q: "Does the agent SDK work on GET requests to WordPress?"
    a: "Yes, and no work runs. The WordPress plugin never gates a GET, so result.via is none."
  - q: "What does AgentError tell me if a step fails?"
    a: "AgentError includes step (which stage failed) and status (the HTTP status when one was returned)."
---

# How to use the agent SDK with WordPress

When you point `@attackfee/agent` at a Node issuer, `base` alone is enough because `/v1/challenge` and `/v1/redeem` live at the root of that origin. On a WordPress site, the Attackfee plugin serves the same `/v1` API under `/wp-json/attackfee/v1/`. Pass `issuer` alongside `base` so the client calls the WordPress REST path:

```js
import { createAgent } from "@attackfee/agent";

const agent = createAgent({
  base: "https://example.com",
  issuer: "https://example.com/wp-json/attackfee",
});

const result = await agent.fetch("/wp-comments-post.php", {
  method: "POST",
  headers: { "content-type": "application/x-www-form-urlencoded" },
  body: "comment_post_ID=1&author=Alex&email=alex@example.com&comment=Hello",
});
```

Every request sends `Attackfee-Client: agent`. When a protected WordPress write responds with `403` and a work challenge, `createAgent` solves the challenge in Node, redeems it at `<issuer>/v1/redeem`, and retries the write once with `Authorization: Attackfee <pass>`.

## Reading the result

- `result.response` is the final HTTP response from WordPress.
- `result.via` is `"work"` when the client solved a challenge and retried, or `"none"` when the first response was already final (such as any `GET` read, which WordPress never gates).
- `result.gate` is the status of the gate response before the retry (`403` in WordPress test mode).
- If a stage fails, the client throws `AgentError` with `step` and optional HTTP `status`.

## Which WordPress routes respond

The plugin covers comments and `wp-login.php` by default, plus optional coverage for registration, lost password, classic WooCommerce checkout, and Contact Form 7 when turned on under Settings, Attackfee. Theme forms that check `attackfee_wp_verify_request('write')` also accept the pass. The newer WooCommerce block checkout, XML-RPC, and application passwords are not covered.

## Where Attackfee fits

Use `issuer` whenever your automated client writes to a WordPress site running the Attackfee plugin. See [How to use the Attackfee agent SDK](/learn/agents/agent-sdk) and [WordPress test mode is work only](/learn/wordpress/wordpress-test-mode-is-work-only).
