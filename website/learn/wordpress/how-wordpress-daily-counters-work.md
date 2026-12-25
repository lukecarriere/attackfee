---
title: How WordPress daily counters work
description: The Attackfee WordPress plugin buffers per-UTC-day counters in memory and flushes them in one atomic database statement at shutdown. Reads write nothing, rows keep 90 days, and nothing is sent off-site.
hub: wordpress
slug: how-wordpress-daily-counters-work
type: concept
order: 130
related:
  - /learn/wordpress/how-to-install-the-wordpress-plugin
  - /learn/wordpress/what-uninstalling-the-wordpress-plugin-removes
  - /learn/concepts/how-to-read-attackfee-server-logs
  - /learn/limits/what-attackfee-keeps
  - /docs/wordpress
audience: owners
status: published
schema: WebPage
faq:
  - q: "Do page views write to the WordPress database for Attackfee counters?"
    a: "No. Reads count nothing and make zero counter writes."
  - q: "How long are WordPress daily counters kept?"
    a: "The hourly cleanup keeps 90 days of daily counter rows. Clicking Export counters exports the last 30 days."
  - q: "Are WordPress counters sent to attackfee.dev?"
    a: "No. Counters stay in your own WordPress options table and are exported only when you click Export counters."
  - q: "Can concurrent form posts lose a counter increment?"
    a: "No. Counts buffer per request and flush at shutdown in one atomic SQL INSERT ... ON DUPLICATE KEY UPDATE statement."
---

# How WordPress daily counters work

The Attackfee WordPress plugin tracks per-UTC-day totals in your WordPress database under the same counter names as the Node issuer (`packages/wp-attackfee/includes/counters.php`). Nothing is sent off-site.

## What is counted

Each counter is stored as one row per UTC day in the options table (`attackfee_wp_n_<YYYYMMDD>_<name>`):

- `pass_accept`, `pass_reject`, `pass_absent`, and `turned_away`
- `challenges_minted`
- `offer_shown`, `paid`, and `work_after_402`
- `manifest_fetch` and `agents_json_fetch`
- `page_view_gate_confirmed` (always `0` in WordPress because the plugin has no page-view gate switch)

The plugin also records `attackfee_wp_counting_since` as a UTC Unix timestamp when counting starts. No visitor IP addresses, user ids, or form contents are stored in any counter row.

## Atomic writes and zero read overhead

During a request, `attackfee_wp_count()` only increments an in-memory buffer. At PHP shutdown, the buffer flushes in one multi-row `INSERT ... ON DUPLICATE KEY UPDATE` statement so concurrent requests both land in the database without losing increments. Because ordinary page views count nothing, reads make zero counter database writes. If a flush fails, the plugin logs one line to the PHP error log and drops the buffer rather than retrying and double-counting.

## Retention and export

An hourly scheduled task (`attackfee_wp_cleanup`) removes counter rows older than 90 days. In Settings, Attackfee, clicking "Export counters" exports the most recent 30 days. Deleting the plugin removes all counter rows via `uninstall.php`.

## Where Attackfee fits

Use the WordPress counters screen to check whether automated traffic is arriving without passes (`pass_absent`) or failing checks (`pass_reject`). See [How to read Attackfee server logs](/learn/concepts/how-to-read-attackfee-server-logs) and [What uninstalling the WordPress plugin removes](/learn/wordpress/what-uninstalling-the-wordpress-plugin-removes).
