---
title: Protecting chat and message forms
description: A chat or message box is a write if it stores a message or notifies someone. Mark the form, let the page script earn a pass, and check the pass before you save the message. Attackfee does not read the body.
hub: write-surfaces
slug: chat-and-message-forms
type: use-case
order: 480
related:
  - /learn/write-surfaces/a-chat-inbox-overnight
  - /learn/write-surfaces/contact-forms
  - /learn/write-surfaces/comment-sections
  - /learn/concepts/how-to-add-attackfee-to-a-form
  - /learn/concepts/how-to-add-attackfee-to-a-form-created-in-javascript
  - /learn/concepts/how-to-check-writes-on-your-server
  - /learn/write-surfaces/why-attackfee-does-not-replace-moderation
  - /docs/widget
audience: owners
status: published
schema: WebPage
faq:
  - q: "Is a chat box the same as a contact form?"
    a: "No. A contact form usually forwards one message to you. A chat or message box stores a message in a thread or an inbox, and may notify someone."
  - q: "Does Attackfee read the message?"
    a: "No. The check never reads form fields or message bodies. You still apply your own moderation after a pass is accepted."
  - q: "What if messages are sent with JavaScript instead of a form?"
    a: "The route still needs a pass. The page script can attach a pass to that request. You still check on the server."
  - q: "Do people pay to send a message?"
    a: "No. People never pay money. Their browser earns a work pass in the background."
---

# Protecting chat and message forms

A chat or message box is a write if it stores a message, appends to a thread, or notifies someone. Mark the form, let the page script earn a pass, and check the pass before you save the message. People never pay money. Attackfee does not read the body and does not replace your own moderation.

This is not the same job as a contact form, which usually forwards one message to you, or a comment section, which is usually a public thread on a page. If the box posts from JavaScript, the route is still a write. The page script can attach a pass to that request. You still have to check the pass on the server.

You can add this to a plain HTML page:

```html
<script src="/attackfee/v1/attackfee.js" async></script>
<form method="post" action="/messages" data-attackfee="write">
  <button type="submit">Send</button>
  <noscript>This form needs JavaScript.</noscript>
</form>
```

Serve that script from your own origin. A funded sender who keeps paying the cost can still get through. Reading a public thread or an inbox list you already allow stays free.

## Where Attackfee fits

See [A chat inbox overnight](/learn/write-surfaces/a-chat-inbox-overnight), [Protecting a contact form](/learn/write-surfaces/contact-forms), and [Why Attackfee does not replace moderation](/learn/write-surfaces/why-attackfee-does-not-replace-moderation).
