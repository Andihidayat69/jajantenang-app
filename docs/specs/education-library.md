# Education Library (Belajar)

- Status: draft
- Tier: 2 (premium)
- Product reference: `docs/product/product-definition.md` (Features table, "Education Library"); decision `docs/decisions/0006-premium-education-in-next.md`
- Content: `src/features/education/content/` (guide: `docs/content/education-bank.md`)
- Design: the Jajan Tenang design canvas, page "Alur app baru": Alur 9 – Misi (hub, section "Belajar"), 9d Belajar

## Goal

Give users deeper reading on money topics that matter once the daily basics are in place (emergency fund, illegal lending, investment scams, inflation, deposit insurance). It is the first premium feature: free users see what is there, premium users read it all.

## User Stories

- As a free user, I want to see which modules exist and read a preview, so that I know what premium gives me.
- As a premium user, I want to read full modules and test myself, so that I understand topics beyond the daily missions.
- As any user, I want to see where the facts come from, so that I can trust them.

## Behavior

### Library screen (Belajar)

- Opened from the Misi hub, section "Belajar", "Lihat semua".
- Top card: today's mission ("Misi hari ini", level and lesson title) until it is done; after that, "Lanjutkan" with the module the user last opened and did not finish. Hidden when there is neither.
- Filter chips: "Semua", "Level", "Premium". (No video in this version.)
- List items, in this order:
  1. Free levels the user has reached (they link to Ulas level, see `docs/specs/daily-habit-mission.md`).
  2. Premium modules (`tier: "premium"`), each with title, tagline, lesson count, reading time and status: padlock + "Premium" for free users; "BARU", progress or "✓ Selesai" for premium users.

### Module screen

- Header: title, tagline, lesson list with reading time.
- Premium user: lessons open in the same slide reader as the daily mission (text, image, example card). After the last lesson, "Kuis modul" with the module's 5 questions, same answer feedback as missions. Finishing the quiz marks the module done; 10 points per correct answer the first time only.
- Free user: lesson 1, slide 1 is readable as a preview. Every other lesson and the quiz show a padlock. Tapping a locked item opens the premium offer screen.
- Footer: "Sumber" with each source's title and publisher (from `content/sources.json`); tapping opens the URL in the system browser. Opening a link sends no user data.

### Premium entitlement

- `isPremium` comes from one local entitlement module (`src/features/premium/`), read by screens through app state. Nothing else decides premium access.
- How a user becomes premium (store billing, price, trial) is not decided yet (`docs/product/product-definition.md`, Open Questions). Until then, development builds have a hidden toggle in Profil; release builds treat everyone as free.
- Premium content is bundled in the app like free content. The lock is a product boundary, not a security boundary.

## Content Rules

- Text and images only (no video). Indonesian, casual and polite, "kamu", never blaming (`docs/design/design-system.md`, Voice).
- Facts with numbers or rules (limits, rates, phone numbers, regulation names) must come from an official or reputable source listed in `content/sources.json`, and the topic must reference it in `sourceIds`.
- Regulation-based facts are dated in the text ("berlaku paling lambat 1 Juli 2026") and reviewed when the rule changes.
- No product recommendations (no named banks, apps or investment products).

## Edge Cases

- A premium user who stops being premium keeps completed status and points, but locked modules lock again.
- Very large text size: slides scroll; images keep their aspect ratio and never crop text.

## Out of Scope

- Video, audio and downloadable files.
- Fetching new modules from a server.
- Purchase flow (separate decision).

## Definition of Done

- [ ] Free vs premium access covered by tests (preview open, rest locked, offer screen on tap)
- [ ] Module quiz and first-time-only points tested
- [ ] Sources shown for every module
- [ ] Content checks pass (`src/__tests__/education-content.test.ts`)
- [ ] User-facing text is in Indonesian
