# Attackfee Learning Center batch-11 content staging

Base: lukecarriere/attackfee origin/main 1b499f710d5d79fcfbda366d4634bb57710fb028
Branch: learn-content-staging-11 (data-only; never merge this branch)
Staging layout: `content-staging/learn/<hub>/<slug>.md` (same relative path as `website/learn/`) plus this manifest.

## Counts

- NEW pages: 11
- MODIFIED existing pages: 3 (hub indexes, body-list additions only)
- Expected after apply: 164 Learning Center pages (153 live + 11 new)
- Expected sitemap locs: 179 (15 non-learn + 164 learn)

## NEW

- `payments/how-to-run-the-agent-payment-example.md`
- `payments/what-happens-if-a-payment-step-is-interrupted.md`
- `payments/what-to-do-if-a-payment-offer-expires-before-you-pay.md`
- `payments/why-you-should-not-hardcode-a-price.md`
- `concepts/how-to-serve-attackfee-js-from-your-origin.md`
- `concepts/what-happens-if-you-load-attackfee-js-from-another-host.md`
- `concepts/why-a-signed-in-write-is-still-a-write.md`
- `write-surfaces/survey-and-questionnaire-forms.md`
- `write-surfaces/a-survey-form-overnight.md`
- `write-surfaces/report-and-flag-controls.md`
- `write-surfaces/profile-and-account-update-forms.md`

## MODIFIED (hub body-list additions only)

- `payments/index.md` — 4 insertions
- `concepts/index.md` — 3 insertions
- `write-surfaces/index.md` — 4 insertions

These three indexes are hub body-list additions only. Front-matter `related` arrays were left unchanged. No existing blurbs or FAQ answers were rewritten. The `/learn` index was not edited. No new hub was added. New list item link text is the page `title` from each new file, verbatim.

## What the PR must do

The final PR must target `main`. Copy these files into `website/learn/` at the same relative paths. Delete `content-staging/` from the PR branch so it is not on `main`. Regenerate committed outputs with the repo scripts: `sitemap.xml`, `llms-learn.txt`, and `llms-full.txt`. `llms.txt` stays the short hub index. Do not invent copy. Do not add `updated:` unless it equals the commit date.
