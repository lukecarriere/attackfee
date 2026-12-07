---
title: Protecting checkout and place-order forms
description: A checkout or place-order post is a write. Mark the form, let the page script earn a pass, and check the pass before you create the order. Attackfee does not take the shop's payment.
hub: write-surfaces
slug: checkout-and-place-order-forms
type: use-case
order: 470
related:
  - /learn/write-surfaces/why-checkout-and-place-order-forms-attract-automated-volume
  - /learn/write-surfaces/a-person-places-an-order
  - /learn/wordpress/protecting-classic-woocommerce-checkout
  - /learn/wordpress/what-happens-if-the-card-is-declined-after-a-pass-is-spent
  - /learn/write-surfaces/booking-and-appointment-forms
  - /learn/concepts/how-to-add-attackfee-to-a-form
  - /learn/concepts/how-to-check-writes-on-your-server
  - /docs/widget
audience: owners
status: published
schema: WebPage
faq:
  - q: "Does Attackfee charge the customer for the order?"
    a: "No. People never pay money to Attackfee. The shop's own payment gateway, if it uses one, still charges for the order."
  - q: "Does the WordPress plugin cover this automatically?"
    a: "Only classic WooCommerce checkout, and only when you turn that option on. The newer block checkout is not covered. Other checkout forms you mark and check yourself."
  - q: "Can people still browse the catalog?"
    a: "Yes. Reading stays free. Only the route that places the order needs a pass."
  - q: "Does a valid pass mean you should create the order?"
    a: "No. Check the pass first, then apply your own cart, stock, and payment rules."
---

# Protecting checkout and place-order forms

A checkout or place-order post is a write: it asks you to create an order, hold stock, start a confirmation, or call your own payment gateway. Mark the form, let the page script earn a pass while someone checks out, and check the pass before you accept the order. People never pay money to Attackfee. Attackfee does not take the shop's payment. Reading the catalog stays free.

You can add this to a plain HTML page:

```html
<script src="/attackfee/v1/attackfee.js" async></script>
<form method="post" action="/checkout" data-attackfee="write">
  <button type="submit">Place order</button>
  <noscript>This form needs JavaScript.</noscript>
</form>
```

Serve that script from your own origin. The server that receives the post still has to check the pass, then apply your own cart, stock, and payment rules. On WordPress, classic WooCommerce checkout is an option in the plugin, not a default, and the newer block checkout is not covered. Marking a theme form does not change that. See [Protecting classic WooCommerce checkout](/learn/wordpress/protecting-classic-woocommerce-checkout).

Attackfee does not fulfill orders or decide whether a charge should succeed. It changes the price of submitting place-order requests at volume. A funded sender who keeps paying that cost can still get through.

## Where Attackfee fits

See [Why checkout and place-order forms attract automated volume](/learn/write-surfaces/why-checkout-and-place-order-forms-attract-automated-volume) and [A person places an order](/learn/write-surfaces/a-person-places-an-order).
