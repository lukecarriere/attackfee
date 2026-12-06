---
title: Protecting report and flag controls
description: A report or flag control is a write if it stores a report. Mark that route and check the pass before you open a review item. Reading the page stays free.
hub: write-surfaces
slug: report-and-flag-controls
type: use-case
order: 370
related:
  - /learn/write-surfaces/docs-feedback-and-helpful-buttons
  - /learn/write-surfaces/why-attackfee-does-not-replace-moderation
  - /learn/concepts/how-to-add-attackfee-to-a-form
  - /learn/concepts/how-to-add-attackfee-to-a-form-created-in-javascript
  - /learn/write-surfaces/comment-sections
  - /docs/widget
audience: owners
status: published
schema: WebPage
faq:
  - q: "Is a flag button really a write?"
    a: "Yes, if the request stores a report or opens a review item. A GET that only reads the page is not a write."
  - q: "Will this hide the content being reported?"
    a: "No. Reading stays free. Only the route that records the report needs a pass."
  - q: "Does a pass mean the report is valid?"
    a: "No. A pass means the write paid its cost. You still decide what to do with the report. Attackfee does not replace moderation."
  - q: "What if the button posts with JavaScript?"
    a: "The route still needs a pass. Load attackfee.js and use the page script's fetch helper, or have the client present a pass another documented way. You still check on the server."
---

# Protecting report and flag controls

A report or flag control is a write if it stores a report or opens a review item. Those controls are easy to call in volume, and a flood of reports can bury the ones you need to see. Mark the write, check the pass, and leave the page itself free to read.

If the control is a form, add `data-attackfee="write"` and load `attackfee.js` from your own origin, then check the pass on the server before you record the report. If the control posts from JavaScript, the route is still a write. The page script can attach a pass to that request. You still have to check the pass on the server.

A pass does not mean the report is valid, and it does not hide or remove the content. Moderation is still your job. People never pay money. Their browser earns a work pass in the background.

## Where Attackfee fits

See [Protecting docs feedback and helpful buttons](/learn/write-surfaces/docs-feedback-and-helpful-buttons), [Why Attackfee does not replace moderation](/learn/write-surfaces/why-attackfee-does-not-replace-moderation), and [How to add Attackfee to a form created in JavaScript](/learn/concepts/how-to-add-attackfee-to-a-form-created-in-javascript).
