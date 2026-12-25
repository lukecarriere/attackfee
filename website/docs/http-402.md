# HTTP 402 for writes, not reads

HTTP 402 Payment Required is reserved for future use in the HTTP standard. Services that charge automated clients per request have started to use it. Most of them price reading. Attackfee prices writing.

## Why the write side

Reading a page costs a site very little, and it is how people and answer engines find you. The routes that change something are different. A comment, a signup, a login attempt or a posted search each cost something real: a row in a database, a moderator's minute, a call to a paid search backend, a locked account. An automated client can send those requests in volume for close to nothing. Attackfee puts a cost on those routes and leaves reading free.

## What a client sees

1. A page view, a docs page or any GET request is free. There is nothing to call first.
2. A client that sends the Attackfee-Client: agent header and writes without a pass gets 402 Payment Required. The JSON body has "error": "payment_required", a challenge_url for the work path, and the payment offers.
3. The client picks one. It can do the background work at challenge_url and redeem it for a pass that covers 20 writes for 15 minutes. Or it can pay for one write and send the request again; a paid pass lasts at most 60 seconds.
4. A browser never sees the 402. Without the agent header, a write with no pass gets 403 and a work challenge, and the page script does the work in the background. People never pay money.

```
$ curl -X POST https://attackfee.dev/demo/contact -H "Attackfee-Client: agent" -d "message=hi"
402 {"error": "payment_required", "challenge_url": "/v1/challenge?...", ... }
```

## How it differs from pay per crawl

Pay-per-crawl products charge crawlers for reading pages. Attackfee does not charge for reading, and it does not block crawlers. Every GET, HEAD and OPTIONS request is a free read unless the site owner deliberately marks a route otherwise. The cost sits on the requests that change something.

## What it does not do

Attackfee does not identify the caller or score visitors. It does not claim to stop a funded attacker: proof of work is cheap on rented GPUs, so someone willing to spend can keep going. In this version, paying per action is live on attackfee.dev only. A self-hosted server asks for background work.

## Prices

On attackfee.dev a write costs under a cent. Current prices for each class are at /v1/price and on the [pricing page](/pricing). The agent call table is at [Agent calls](/docs/ask).
