# Education Bank and Question Bank: Guide

How the lesson and question content is organized, how to add to it, and the quality rules. Read this before changing anything in `src/features/education/content/`. Specs: `docs/specs/daily-habit-mission.md`, `docs/specs/education-library.md`.

## Files

| File | Contents |
|---|---|
| `src/features/education/types.ts` | Types: `Topic`, `Lesson`, `Slide`, `SlideImage`, `Question`, `Source`, `Illustration` |
| `src/features/education/index.ts` | Imports every topic JSON; exports `topics`, `levels`, `premiumModules`, `sources`, `illustrations`, `topicById()`, `questionsForLesson()` |
| `src/features/education/content/topics/<id>.json` | One topic: level or premium module, its lessons, questions, summary and source ids |
| `src/features/education/content/sources.json` | Every source used, by id: title, publisher, URL |
| `src/features/education/content/illustrations.json` | Illustration ids with a description for the designer; the drawings go in `assets/education/<id>.svg` (to be made) |
| `src/__tests__/education-content.test.ts` | Structural checks that must pass after every content change |

## Current Bank

- 8 free levels (daily missions): 3 lessons and 9 questions each (72 questions).
- 5 premium modules (library): 3 lessons and a 5-question quiz each (25 questions).
- 13 topics, 39 lessons, 97 questions, 11 sources, 21 illustrations.

## Shape Rules

- Ids are stable because progress is stored against them. Never rename or reuse an id; to retire content, delete it and use a new id for replacements.
  - Lesson: `<topicId>-m<order>`. Question: `<topicId>-m<lesson>-q<n>` or `<topicId>-kuis-q<n>`.
- Free topic: exactly 3 lessons, exactly 3 questions per lesson (`lessonId` set).
- Premium topic: 3 lessons, exactly 5 quiz questions (`lessonId` absent).
- Question: 3 options, one correct (`correctIndex`), a kind explanation that shows the reasoning or the calculation. Store options in any order; the app shuffles them for display.
- Slide: `body` required, at most about 60 words. Optional `heading`, `image` (`mascot` pose from the design system, or an `illustration` id) and `example` (a label plus 1–3 short lines, used for calculations).
- Summary: 3–4 points, each one sentence.

## Writing Rules

- Indonesian, casual and polite, "kamu", short sentences, never blaming (design system, Voice).
- Teach before testing: every lesson question must be answerable from that lesson alone.
- One idea per lesson. Use realistic numbers for Gen Z with an income (for example a salary of Rp4.000.000).
- Wrong options must be plausible but clearly wrong once the lesson is understood. No trick wording, no "semua benar" options.
- Calculations: check every number. Rupiah is written `Rp1.200.000` (dots for thousands, no decimals).
- No named banks, apps, brands or investment products.

## Source Rules

- Facts with numbers, limits, rules, phone numbers or regulation names need a source in `sources.json`, referenced by the topic's `sourceIds`.
- Prefer, in order: OJK (ojk.go.id, sikapiuangmu.ojk.go.id), Bank Indonesia (bi.go.id), LPS (lps.go.id), then reputable national media quoting those institutions.
- Regulation facts carry their date or regulation number in the text and must be reviewed when the rule changes.

| Fact used | Source id | Review when |
|---|---|---|
| Pola 50:30:20 (50% kebutuhan, 30% tabungan dan investasi, 20% keinginan) | `ojk-503020` | OJK changes its guidance |
| Tabungan per bulan = jumlah ÷ bulan | `ojk-agenda-keuangan` | — |
| Dana darurat lajang berpenghasilan tetap: 3–6 bulan pengeluaran; simpan terpisah, deposito tenor pendek | `ojk-dana-darurat`, `ojk-simpan-dana-darurat` | — |
| Kontak OJK 157, WA 081-157-157-157, konsumen@ojk.go.id | `ojk-pinjol-ilegal` | Numbers change |
| Prinsip 2L, sipasti.ojk.go.id, iasc.ojk.go.id | `ojk-satgas-pasti-2l` | — |
| Paylater: min. 18 tahun atau menikah, penghasilan rata-rata min. Rp3 juta (PADK 2/2026, paling lambat 1 Juli 2026); cicilan maks. 40% penghasilan 2027–2028, 30% mulai 2029 | `ojk-bnpl-2026` | New OJK rule |
| Paylater tercatat di SLIK OJK | `ojk-paylater-slik` | — |
| LPS: Rp2 miliar per nasabah per bank, syarat 3T | `lps-penjaminan` | LPS changes the limit |
| Sasaran inflasi 2026–2027: 2,5±1% | `bi-sasaran-inflasi` | Each year (new target) |

## Adding Content

1. Add or edit `content/topics/<id>.json` following the rules above; add new sources to `sources.json` and new illustrations to `illustrations.json`.
2. A new topic file must also be imported in `src/features/education/index.ts`.
3. Run `npm test` (content checks), `npm run typecheck` and `npm run lint`.
4. Have a person read every changed fact against its source before release.

## Images

- Mascot poses: `assets/mascot/` (design system, Character). Use `fokus` for teaching, `berpikir` for reflection, `kaget` for warnings, `jempol`/`tabungan-aman`/`menabung` for good habits. Never `sedih` for the user's choices.
- Illustrations: simple flat drawings in brand colors, one idea each, described in `illustrations.json`. Until drawn, show the slide without the image.
