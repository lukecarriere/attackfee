# Pricing

## For site owners

Attackfee is free to run. The Node packages are MIT, and the WordPress plugin and the PHP library are GPL-2.0-or-later. There is no account, no plan and no usage fee. Checks run on your own server, and nothing about your visitors is sent to us.

## For people

Nothing. A visitor's browser does a fraction of a second of background work, about once a visit, and gets a pass that covers 20 actions for 15 minutes. People never pay money.

## For automated clients

An automated client that sends the Attackfee-Client: agent header has two ways to get a write through. It can do the same background work a browser does and get a pass for 20 actions, or it can pay for one action over HTTP 402. On attackfee.dev, a write costs under a cent.

| Class | What it covers | Background work | Price on attackfee.dev now |
|---|---|---|---|
| Search | A search sent as a form post | 1x | [See /v1/price](/v1/price?action=search) |
| Write | Comments, forms, votes and other posts | 4x | [See /v1/price](/v1/price?action=write) |
| Account | Signup, login and password reset | 8x | [See /v1/price](/v1/price?action=account) |
| Admin | Staff actions | 16x | [See /v1/price](/v1/price?action=admin) |

A paid pass covers one write and lasts at most 60 seconds. A work pass covers 20 actions for 15 minutes. Current prices are also in /.well-known/attackfee.json. The site owner decides which routes count as search, write, account or admin; the class sets the relative cost.

## Payments on your own server

In this version, paying per action is live on attackfee.dev only. A self-hosted server asks for background work, and its payment backend is a local test backend. Reads stay free everywhere.
