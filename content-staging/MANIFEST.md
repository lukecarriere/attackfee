# Attackfee Learning Center batch-10 content staging

Base: lukecarriere/attackfee origin/main 2eff755581fff94cc7d474692c5f2d27297ebc11
Branch: learn-content-staging-10 (data-only; never merge this branch)
Staging layout: `content-staging/learn/<hub>/<slug>.md` (same relative path as `website/learn/`) plus this manifest.

## Counts

- NEW pages: 14
- MODIFIED existing pages: 3 (hub indexes, body-list additions only)
- Expected after apply: 153 Learning Center pages (139 live + 14 new)
- Expected sitemap locs: 168 (15 non-learn + 153 learn)

## NEW

- `write-surfaces/why-review-forms-attract-automated-volume.md`
- `write-surfaces/product-reviews-and-ratings.md`
- `write-surfaces/a-review-form-overnight.md`
- `write-surfaces/booking-and-appointment-forms.md`
- `write-surfaces/a-booking-form-under-volume.md`
- `write-surfaces/file-upload-forms.md`
- `write-surfaces/docs-feedback-and-helpful-buttons.md`
- `concepts/why-the-visible-check-is-off-by-default.md`
- `concepts/why-browsers-earn-a-pass-in-the-background.md`
- `concepts/what-happens-if-a-pass-expires-before-you-send.md`
- `concepts/what-happens-when-cookies-are-blocked.md`
- `concepts/how-to-add-attackfee-to-a-form-created-in-javascript.md`
- `concepts/how-to-handle-a-refused-write-in-your-own-client.md`
- `limits/challenge-rate-limits-on-a-shared-network.md`

## MODIFIED (hub body-list additions only)

- `write-surfaces/index.md` — 7 insertions
- `concepts/index.md` — 6 insertions
- `limits/index.md` — 1 insertion

These three indexes are hub body-list additions only. Front-matter `related` arrays were left unchanged. No existing blurbs or FAQ answers were rewritten. The `/learn` index was not edited. No new hub was added. New list item link text is the page `title` from each new file, verbatim.

## What the PR must do

The final PR must target `main`. Copy these files into `website/learn/` at the same relative paths. Delete `content-staging/` from the PR branch so it is not on `main`. Regenerate committed outputs with the repo scripts: `sitemap.xml`, `llms-learn.txt`, and `llms-full.txt`. `llms.txt` stays the short hub index. Do not invent copy. Do not add `updated:` unless it equals the commit date.
