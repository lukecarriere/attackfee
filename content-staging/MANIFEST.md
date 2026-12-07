# Attackfee Learning Center batch-12 content staging

Base: lukecarriere/attackfee origin/main 934d219ac493347135a151f0514572f7c3ac7e1a
Branch: learn-content-staging-12 (data-only; never merge this branch)
Staging layout: `content-staging/learn/<hub>/<slug>.md` (same relative path as `website/learn/`) plus this manifest.

## Counts

- NEW pages: 10
- MODIFIED existing pages: 4 (hub indexes, body-list additions only)
- Expected after apply: 174 Learning Center pages (164 live + 10 new)
- Expected sitemap locs: 189 (15 non-learn + 174 learn)

## NEW

- `payments/why-work-stays-available-when-payments-are-on.md`
- `concepts/what-happens-on-a-multi-step-form.md`
- `concepts/why-staging-and-production-need-their-own-site-ids.md`
- `write-surfaces/why-waitlist-and-newsletter-forms-attract-automated-volume.md`
- `write-surfaces/invite-and-referral-forms.md`
- `write-surfaces/save-draft-and-wishlist-actions.md`
- `write-surfaces/share-and-email-this-page-forms.md`
- `write-surfaces/a-newsletter-form-overnight.md`
- `write-surfaces/a-person-updates-a-profile.md`
- `limits/how-to-use-attackfee-alongside-rate-limits.md`

## MODIFIED (hub body-list additions only)

- `payments/index.md` — 1 insertion
- `concepts/index.md` — 2 insertions
- `write-surfaces/index.md` — 6 insertions
- `limits/index.md` — 1 insertion

These four indexes are hub body-list additions only. Front-matter `related` arrays were left unchanged. No existing blurbs or FAQ answers were rewritten. The `/learn` index was not edited. No new hub was added. New list item link text is the page `title` from each new file, verbatim.

## What the PR must do

The final PR must target `main`. Copy these files into `website/learn/` at the same relative paths. Delete `content-staging/` from the PR branch so it is not on `main`. Regenerate committed outputs with the repo scripts: `sitemap.xml`, `llms-learn.txt`, and `llms-full.txt`. `llms.txt` stays the short hub index. Do not invent copy. Do not add `updated:` unless it equals the commit date.
