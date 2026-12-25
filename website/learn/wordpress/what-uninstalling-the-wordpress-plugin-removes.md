---
title: What uninstalling the WordPress plugin removes
description: Deleting the Attackfee WordPress plugin runs uninstall.php, which removes its options, keys, daily counters, replay rows, transients, and scheduled cleanup hook.
hub: wordpress
slug: what-uninstalling-the-wordpress-plugin-removes
type: how-to
order: 120
related:
  - /learn/wordpress/how-to-install-the-wordpress-plugin
  - /learn/wordpress/wordpress-what-is-covered
  - /learn/wordpress/wordpress-theme-forms-the-plugin-does-not-wrap
  - /learn/limits/what-attackfee-keeps
  - /docs/wordpress
audience: owners
status: published
schema: WebPage
faq:
  - q: "Does deactivating the plugin delete its settings?"
    a: "No. Deactivating pauses coverage. uninstall.php runs only when you delete the plugin from WordPress."
  - q: "Are replay rows and daily counters removed on uninstall?"
    a: "Yes. uninstall.php deletes the plugin's option rows, replay and use-count rows, fixed transients, rate-limit transients, and the scheduled cleanup hook."
  - q: "What if my site uses a persistent object cache?"
    a: "Fixed-name transients are deleted by name so object caches drop them too. Per-key rate-limit and notice transients cannot be listed in an external cache, and they expire on their own within 60 to 120 seconds."
  - q: "What about theme forms that call attackfee_wp_verify_request?"
    a: "Remove those calls or guard them with function_exists before deleting the plugin, otherwise your theme handler will hit an undefined function error."
---

# What uninstalling the WordPress plugin removes

Deactivating Attackfee in WordPress stops write checks without removing settings. Deleting the plugin runs `packages/wp-attackfee/uninstall.php`, which cleans up the data the plugin stored in WordPress.

## What uninstall.php deletes

- **Plugin options:** `attackfee_wp_settings`, `attackfee_wp_site_key`, `attackfee_wp_secret`, `attackfee_wp_server_key`, `attackfee_wp_counters`, `attackfee_wp_counting_since`, and `attackfee_wp_test_ledger`.
- **Replay and use-count rows:** options table rows matching `attackfee_wp_c_*`, `attackfee_wp_u_*`, and `attackfee_wp_n_*`.
- **Fixed transients:** `attackfee_wp_price_cache`, `attackfee_wp_server_down`, and `attackfee_wp_site_url_warned`, deleted by name so a persistent object cache drops them too.
- **Per-key transients:** rate-limit (`attackfee_wp_rl_*`) and per-user admin notice (`attackfee_wp_notice_*`) rows and their timeout rows in the options table.
- **Scheduled hook:** removes the `attackfee_wp_cleanup` scheduled cron hook.

## Persistent object cache note

When a site uses an external persistent object cache, per-key transients cannot be listed by prefix. Those keys expire on their own within 60 to 120 seconds.

## Before you delete the plugin

If you added `attackfee_wp_verify_request('write')` to a custom theme form, remove that call or wrap it in `if (function_exists('attackfee_wp_verify_request'))` before deleting the plugin so the form handler does not fail with an undefined function error. Static `data-attackfee="write"` attributes left on HTML forms are harmless on their own.

## Where Attackfee fits

Use this checklist when retiring the plugin or moving a WordPress site to another issuer. See [How to install the Attackfee WordPress plugin](/learn/wordpress/how-to-install-the-wordpress-plugin) and [WordPress theme forms the plugin does not wrap](/learn/wordpress/wordpress-theme-forms-the-plugin-does-not-wrap).
