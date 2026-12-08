# 0009: Scan to Record in Next, Read on the Device

- Status: proposed
- Date: 2026-12-06

## Context

"Scan bill" was listed as a premium feature for the Later version. The product owner wants it now, mainly for payment screenshots (e-wallet, m-banking, QRIS): Gen Z users pay many small amounts digitally and do not want to type each one. The app is local-first and sends no user data over the network (decision 0002). Payment screenshots contain sensitive data (account numbers, balances, names).

Options considered:

1. Cloud OCR or an AI API. Most accurate on messy receipts, but sends financial images off the phone: breaks decision 0002.
2. Per-app templates on the device. Accurate for the apps covered, but breaks with every app redesign and ignores the rest.
3. **On-device OCR plus general parsing rules**, a review screen, and local memory of the user's corrections.

## Decision

Option 3, specified in `docs/specs/scan-to-record.md`.

- OCR with the module the app already uses for Scan struk (ML Kit on Android, Vision on iOS), entirely on the device.
- Images are never stored or sent; a privacy filter drops account numbers, phone numbers, IDs, balances and personal names before anything is shown or saved.
- Nothing is saved without the user's review.
- Free users: 3 scans a month (screenshots and receipts counted together); premium: unlimited. The purchase flow stays undecided.
- Accuracy is measured with made-up OCR fixtures and fixed targets.

## Consequences

- Easier: no network, no cost per scan, works offline, any app.
- Harder: messy paper receipts read less well than with cloud OCR; the review screen and "Cek lagi" carry that.
- The parser needs a maintained fixture set and keyword lists; new app layouts are handled by adding fixtures, not code per app.
- Product definition and CLAUDE.md scope move scan from Later to Next (tier 2).
