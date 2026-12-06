---
title: Why a signed-in write is still a write
description: A login is not a pass, and a pass is not a login. If a signed-in request still changes something, such as a profile update, it is a write and can still need a pass. People never pay money.
hub: concepts
slug: why-a-signed-in-write-is-still-a-write
type: background
order: 570
related:
  - /learn/concepts/why-a-pass-is-not-a-login
  - /learn/write-surfaces/profile-and-account-update-forms
  - /learn/write-surfaces/login-and-password-reset
  - /learn/write-surfaces/signup-and-registration
  - /learn/concepts/what-is-a-write-surface
  - /learn/concepts/price-the-action-not-the-caller
audience: owners
status: published
schema: WebPage
faq:
  - q: "If the person already logged in, why check a pass?"
    a: "A session says who the account is. A pass says the write paid its cost. Automated clients can use stolen sessions or create accounts and then post at volume."
  - q: "Does a pass log the person in?"
    a: "No. A pass is not a login and is not an account."
  - q: "Should reading a signed-in page be priced?"
    a: "No. Reading stays free, including pages that only a signed-in person can view, unless that GET itself changes something."
  - q: "Do people pay to update a profile?"
    a: "No. People never pay money. Their browser earns a work pass in the background."
---

# Why a signed-in write is still a write

A pass is not a login, and a login is not a pass. If a request still changes something after the person has signed in, such as a profile update, a saved setting, or a new post from an account, that route is a write. It can still need a pass.

A session cookie or a login token answers a different question: which account is this? Attackfee does not score who the caller is. It puts a cost on the action. Automated clients can hold a stolen session, or they can create accounts and then keep posting. Pricing the write still matters in those cases. Reading stays free, including a signed-in page that only displays data.

A work pass covers 20 actions for 15 minutes by default. People never pay money. Their browser earns the pass in the background. You still enforce your own account rules, and a pass does not mean the change is allowed under those rules.

## Where Attackfee fits

See [Why a pass is not a login](/learn/concepts/why-a-pass-is-not-a-login), [Protecting profile and account update forms](/learn/write-surfaces/profile-and-account-update-forms), and [Price the action, not the caller](/learn/concepts/price-the-action-not-the-caller).
