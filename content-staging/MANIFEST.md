# Attackfee Learning Center batch-13 content staging

Base: lukecarriere/attackfee origin/main 1309d380b7481a8420388a79818d6ae489d627e3
Branch: learn-content-staging-13 (data-only; never merge this branch)
Staging layout: `content-staging/learn/<hub>/<slug>.md` (same relative path as `website/learn/`) plus this manifest.

## Counts

- NEW pages: 10
- MODIFIED existing pages: 4 (hub indexes, body-list additions only)
- Expected after apply: 184 Learning Center pages (174 live + 10 new)
- Expected sitemap locs: 199 (15 non-learn + 184 learn)

## NEW

- `payments/what-happens-if-a-payment-stops-before-redeem.md`
- `concepts/how-to-run-the-test-suite-from-a-clean-checkout.md`
- `concepts/why-a-one-click-action-is-still-a-write.md`
- `write-surfaces/why-checkout-and-place-order-forms-attract-automated-volume.md`
- `write-surfaces/like-follow-and-reaction-buttons.md`
- `write-surfaces/checkout-and-place-order-forms.md`
- `write-surfaces/chat-and-message-forms.md`
- `write-surfaces/a-chat-inbox-overnight.md`
- `write-surfaces/a-person-places-an-order.md`
- `wordpress/what-happens-if-the-card-is-declined-after-a-pass-is-spent.md`

## MODIFIED (hub body-list additions only)

- `payments/index.md` — 1 insertion
- `concepts/index.md` — 2 insertions
- `write-surfaces/index.md` — 6 insertions
- `wordpress/index.md` — 1 insertion

These four indexes are hub body-list additions only. Front-matter `related` arrays were left unchanged. No existing blurbs or FAQ answers were rewritten. The `/learn` index was not edited. No new hub was added. New list item link text is the page `title` from each new file, verbatim.

## What the PR must do

The final PR must target `main`. Copy these files into `website/learn/` at the same relative paths. Delete `content-staging/` from the PR branch so it is not on `main`. Regenerate committed outputs with the repo scripts: `sitemap.xml`, `llms-learn.txt`, and `llms-full.txt`. `llms.txt` stays the short hub index. Do not invent copy. Do not add `updated:` unless it equals the commit date.
