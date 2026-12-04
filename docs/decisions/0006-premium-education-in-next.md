# 0006: Premium Education Library in the Next Version

- Status: proposed
- Date: 2026-12-04

## Context

`docs/product/product-definition.md` listed premium features under the Later version, and `CLAUDE.md` kept them out of scope for this repo. The product owner is now building premium education and wants it in the Next version, together with the Daily Habit Mission (tier 2), which needs the same lesson and question content.

Options considered:

1. Keep premium in Later and build only free missions now. The content model would be designed without premium in mind and changed later.
2. Bring only the premium **education library** into Next, with a local entitlement flag and no purchase flow yet. Other premium parts (scan bill, buy-or-wait advice, report trend charts and export) stay in Later.
3. Bring all premium features into Next. Too large for the current stage and depends on an undecided billing model.

## Decision

Option 2. The Next version includes:

- Daily Habit Mission with an education-first flow: one short lesson, then three questions on that lesson (`docs/specs/daily-habit-mission.md`).
- Education Library: free levels plus premium modules (`docs/specs/education-library.md`).
- One shared, bundled content bank in `src/features/education/content/` (text and images, no video), Indonesian, with sources.
- A local premium entitlement module. Purchase, price and trial remain an open question.

## Consequences

- Easier: one content model serves missions, review and the library; content can be reviewed as data.
- Easier: no network or backend is needed (decision 0002 still holds).
- Harder: premium content ships inside the app, so the lock is a product boundary only.
- Harder: regulation-based facts (OJK, LPS, BI) need periodic review; each topic lists its sources.
- The premium offer screen (already tier 2) must now describe the education library.
