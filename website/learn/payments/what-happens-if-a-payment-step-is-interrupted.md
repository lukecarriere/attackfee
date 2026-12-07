---
title: What happens if a payment step is interrupted
description: The official payment example saves enough state to finish later if a payment step times out or comes back without a usable result. It does not send the same inputs again. People never pay money.
hub: payments
slug: what-happens-if-a-payment-step-is-interrupted
type: edge-case
order: 130
related:
  - /learn/payments/how-to-run-the-agent-payment-example
  - /learn/payments/how-does-a-paid-write-work
  - /learn/payments/v1-redeem-endpoint
  - /learn/payments/what-to-do-if-a-payment-offer-expires-before-you-pay
  - /learn/payments/paid-pass-reuse-and-expiry
  - /learn/agents/an-agent-that-pays-for-one-write
  - /docs/agent
audience: agents
status: published
schema: WebPage
faq:
  - q: "Does the example spend the same inputs twice after a timeout?"
    a: "No. It writes the pending outputs before the request. A response that does not return the expected result is restored from that file, and the same inputs are not posted again."
  - q: "What if I run the example again later?"
    a: "A later run resumes the pending file before it pays again. The file stays until those outputs are saved, or until the inputs are confirmed unspent."
  - q: "When is leftover change written back?"
    a: "Change is written back to the source file before the example redeems a pass."
  - q: "Does a person see this path?"
    a: "No. People never pay money. Their browser earns a work pass in the background."
---

# What happens if a payment step is interrupted

A paid write is not finished until redeem issues a pass and the write is sent again. If a payment step times out or comes back without a usable result, the official example in `examples/agent-pay-402` is built so you can finish later without sending the same inputs twice.

If the stored units add up to the offer exactly, only those units are sent and the rest stay untouched. Otherwise only a covering subset is exchanged. Those pending outputs are written to a side file, with mode 0600, before the request. A response that does not return the expected result, including a timeout, a server error, or a refusal that does not carry the result, is restored from that file. The same inputs are not posted again. The pending file stays until those outputs are saved, or until every input is confirmed unspent. A later run resumes that file before paying again. Change is written back before the example redeems a pass. Units that were already sent stay marked unconfirmed until the site confirms them.

The example never prints payment secrets, including in errors. If a funding step is not completed in time, the quote can stay in a pending file and be finished with a resume flag later. This does not issue a pass by itself. If redeem does not succeed, the write is still refused. People never pay money.

## Where Attackfee fits

See [How to run the agent payment example](/learn/payments/how-to-run-the-agent-payment-example) and [How to redeem a payment for a pass](/learn/payments/v1-redeem-endpoint).
