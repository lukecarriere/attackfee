---
title: A person updates a profile
description: Example. A person saves a change on a profile form. Their browser earns a work pass in the background. The server checks the pass, then applies the site's own account rules. Not a customer story.
hub: write-surfaces
slug: a-person-updates-a-profile
type: example
order: 440
related:
  - /learn/write-surfaces/profile-and-account-update-forms
  - /learn/concepts/why-a-signed-in-write-is-still-a-write
  - /learn/concepts/why-a-pass-is-not-a-login
  - /learn/write-surfaces/a-person-sends-a-contact-form
  - /learn/concepts/how-to-add-attackfee-to-a-form
  - /docs/widget
audience: owners
status: published
schema: WebPage
faq:
  - q: "Is this a real customer?"
    a: "No. This is a worked example. It does not name a site, quote a person, or invent a traffic number."
  - q: "Does the pass sign the person in?"
    a: "No. A pass is not a login. The account session is separate, and your own account rules still apply after the pass check."
  - q: "Can they still view the profile without a pass?"
    a: "Yes. Reading stays free. Only the route that saves the change needs a pass."
  - q: "Do they pay money to save?"
    a: "No. People never pay money. Their browser earns a work pass in the background."
---

# A person updates a profile

Example. This is a worked example, not a customer story. It does not name a site, quote a person, or invent a traffic number.

A person is already signed in and opens a profile form to change a stored field, such as a display name. The page loaded `attackfee.js` from the site's own origin and marked the form as a write. While they read or type, the browser earns a work pass in the background. That pass covers 20 actions for 15 minutes. They never pay money.

When they save, the script presents the pass with the post. The server checks the pass first. If it is missing or no longer valid, the write is refused. If it is valid, the server still applies its own account rules and then stores the change. The pass does not mean the change is allowed, and it does not log the person in. Reading the profile stays free.

If they take longer than 15 minutes, or if the pass has been used up, the page script earns a new work pass and then sends the post. An automated client that holds a session still has to pay the cost of each save, in work or, on attackfee.dev, in a payment when that path is on.

## Where Attackfee fits

See [Protecting profile and account update forms](/learn/write-surfaces/profile-and-account-update-forms) and [Why a signed-in write is still a write](/learn/concepts/why-a-signed-in-write-is-still-a-write).
