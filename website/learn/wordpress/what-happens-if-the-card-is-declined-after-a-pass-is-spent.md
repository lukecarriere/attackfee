---
title: What happens if the card is declined after a pass is spent
description: On classic WooCommerce checkout, the pass is used only after field and cart checks pass. A use spent at checkout stays spent if the shop's payment gateway then declines the card. People never pay money to Attackfee.
hub: wordpress
slug: what-happens-if-the-card-is-declined-after-a-pass-is-spent
type: edge-case
order: 110
related:
  - /learn/wordpress/protecting-classic-woocommerce-checkout
  - /learn/wordpress/woocommerce-and-wordpress-gaps
  - /learn/write-surfaces/checkout-and-place-order-forms
  - /learn/concepts/two-requests-cannot-share-a-pass-use
  - /learn/payments/paid-pass-reuse-and-expiry
  - /learn/wordpress/wordpress-test-mode-is-work-only
  - /docs/wordpress
audience: owners
status: published
schema: WebPage
faq:
  - q: "When is the pass used at checkout?"
    a: "Only after WooCommerce field and cart checks pass. A rejected try can be submitted again with the same pass."
  - q: "What if the shop's payment gateway declines the card?"
    a: "A use spent at checkout stays spent. The plugin takes no payments itself. People never pay money to Attackfee."
  - q: "Does this apply to the block checkout?"
    a: "No. The option covers the classic checkout only. The newer block checkout is not covered."
  - q: "Is this on by default?"
    a: "No. Turn on the WooCommerce checkout option under Settings, Attackfee."
---

# What happens if the card is declined after a pass is spent

Classic WooCommerce checkout is an option in the Attackfee WordPress plugin, not a default. When that option is on, the checkout post is checked for a pass. The pass is used only after WooCommerce field and cart checks pass, so a rejected try can be submitted again with the same pass.

A use spent at checkout stays spent if the shop's payment gateway then declines the card. Attackfee does not retry the pass, and it does not take the shop's payment. The plugin takes no payments itself. People never pay money to Attackfee. The shop's own payment gateway still charges for the order when the charge succeeds.

The newer block checkout is not covered, for people or for automated clients. Marking a theme form does not change that. No order is created without a valid pass. In test mode, an automated client that sends `Attackfee-Client: agent` gets a work-only 403 on the classic checkout. A 402 appears only when usage payouts are configured.

## Where Attackfee fits

See [Protecting classic WooCommerce checkout](/learn/wordpress/protecting-classic-woocommerce-checkout) and [WordPress and WooCommerce gaps](/learn/wordpress/woocommerce-and-wordpress-gaps).
