---
title: A person places an order
description: Example. A person submits a checkout form. Their browser earns a work pass in the background. The server checks the pass, then applies the shop's own order and payment rules. Not a customer story.
hub: write-surfaces
slug: a-person-places-an-order
type: example
order: 500
related:
  - /learn/write-surfaces/checkout-and-place-order-forms
  - /learn/write-surfaces/why-checkout-and-place-order-forms-attract-automated-volume
  - /learn/wordpress/protecting-classic-woocommerce-checkout
  - /learn/wordpress/what-happens-if-the-card-is-declined-after-a-pass-is-spent
  - /learn/write-surfaces/a-person-sends-a-contact-form
  - /learn/concepts/how-to-add-attackfee-to-a-form
  - /docs/widget
audience: owners
status: published
schema: WebPage
faq:
  - q: "Is this a real customer?"
    a: "No. This is a worked example. It does not name a site, quote a person, or invent a traffic number."
  - q: "Does the person pay Attackfee at checkout?"
    a: "No. People never pay money to Attackfee. The shop's own payment gateway, if it uses one, still charges for the order."
  - q: "Can they still browse the catalog without a pass?"
    a: "Yes. Reading stays free. Only the route that places the order needs a pass."
  - q: "Does a valid pass create the order?"
    a: "No. The server checks the pass first, then applies its own cart, stock, and payment rules."
---

# A person places an order

Example. This is a worked example, not a customer story. It does not name a site, quote a person, or invent a traffic number.

A person is ready to place an order on a public checkout form. The page loaded `attackfee.js` from the site's own origin and marked the form as a write. While they review the cart, the browser earns a work pass in the background. That pass covers 20 actions for 15 minutes. They never pay money to Attackfee.

When they place the order, the script presents the pass with the post. The server checks the pass first. If it is missing or no longer valid, the write is refused. If it is valid, the server still applies its own cart, stock, and payment rules. The shop's own payment gateway, if it uses one, still charges for the order. Attackfee does not take that payment. The pass does not mean the order should be fulfilled. Reading the catalog stays free.

If they take longer than 15 minutes, or if the pass has been used up, the page script earns a new work pass and then sends the post. On classic WooCommerce checkout with the plugin option on, a rejected field or cart check can be submitted again with the same pass, and a use spent at checkout stays spent if the gateway then declines the card. An automated client still has to pay the cost of each place-order post, in work or, on attackfee.dev, in a payment when that path is on.

## Where Attackfee fits

See [Protecting checkout and place-order forms](/learn/write-surfaces/checkout-and-place-order-forms) and [What happens if the card is declined after a pass is spent](/learn/wordpress/what-happens-if-the-card-is-declined-after-a-pass-is-spent).
