# Daily Habit Mission

- Status: draft
- Tier: 2
- Product reference: `docs/product/product-definition.md` (Features table, "Daily Habit Mission")
- Content: `src/features/education/content/` (guide: `docs/content/education-bank.md`)
- Design: the Jajan Tenang design canvas, page "Alur app baru": Alur 9 – Misi (hub), 9a popup kebiasaan, 9b Kebiasaan, 9c Ulas level, 9e–9g mission flow (materi → soal → hasil)

## Goal

Build money awareness a little every day: the user reads one short lesson, then answers three questions about it. Learning comes before testing, so a question never asks about something the user has not been taught.

## User Stories

- As a user, I want one short lesson before the questions, so that I can answer from what I just learned instead of guessing.
- As a user, I want to see why an answer is right or wrong, so that I learn from mistakes.
- As a user, I want to move up levels, so that I feel progress.
- As a user, I want to reread lessons from levels I finished, so that I can refresh what I learned.

## Content Model

The bank is bundled JSON (no network, decision 0002). Types: `src/features/education/types.ts`.

- **Topic** = one level (free, `level` 1–8) or one premium library module (`level: null`, see `docs/specs/education-library.md`).
- Each free topic has **3 lessons** and **9 questions**, 3 per lesson (`question.lessonId`).
- A lesson is 1–3 **slides**: text, an optional image (mascot pose or simple illustration) and an optional worked example card. No video.
- Every topic has a **summary** (3–4 points, shown in Ulas level) and **sources** (`content/sources.json`).

| Level | Topic id | Title |
|---|---|---|
| 1 | `arus-kas` | Kenali uang jajanmu |
| 2 | `kebutuhan-keinginan` | Kebutuhan vs keinginan |
| 3 | `mencatat` | Catat itu penting |
| 4 | `anggaran` | Bikin kuota jajan |
| 5 | `tahan-dulu` | Kekuatan Tahan Dulu |
| 6 | `diskon` | Jebakan diskon |
| 7 | `menabung-target` | Menabung untuk target |
| 8 | `paylater` | Paylater dan cicilan |

## Behavior

### Which mission today

One mission per local calendar day (`useToday()`), available from the Misi tab card "Misi hari ini" and the daily habits pop-up.

1. **Current level** = the lowest level whose level quiz has not been passed. New users start at level 1.
2. If the current level has an unread lesson, today's mission is **the next lesson in order** plus its 3 questions.
3. If all 3 lessons are read, today's mission is the **level quiz**: 5 questions drawn at random from the level's 9 questions.
4. After level 8 is passed, today's mission is a **review mission**: one random lesson from a passed level, with its 3 questions.

A mission finished today shows as done ("Misi hari ini selesai") until the next local day. Missing days is never punished; the next mission simply waits.

### Mission flow (lesson → questions → result)

1. **Lesson.** Slides one at a time with a progress bar (for example 1/2). The button reads "Lanjut", and on the last slide "Mulai soal". First time through, slides cannot be skipped; when rereading, all slides are open.
2. **Questions.** One question at a time, progress "Soal 1 dari 3". Options are shown in a shuffled order (stored order is not the display order). Tapping an option locks the answer and shows:
   - correct: the option in `success`, verdict "Betul!" and the explanation;
   - wrong: the chosen option in `danger-soft`, the correct option in `success`, verdict "Belum tepat" and the explanation, plus a link "Lihat materi lagi" that opens the lesson slide again without leaving the mission.
   Then "Lanjut" (or "Lihat hasil" after the last question).
3. **Result.** Score (for example 2 dari 3), points earned, the mascot (`gembira` for 3/3, `semangat` otherwise; never `sedih`), and the lesson's key point. Buttons: "Selesai" (back to Misi) and "Ulas materi" (opens Ulas level).

### Level quiz

- Same question screen, 5 questions, no lesson first. A short intro says it covers the whole level.
- **Pass** at 4 or more correct: the level is completed, the next level unlocks, celebration with `juara`.
- Below 4: kind message ("Hampir! Coba lagi besok, ya."), the day's mission still counts as done, and tomorrow's mission is the level quiz again with a new random draw.

### Points

- Daily mission: 10 points per correct answer (at most 30 a day).
- Level quiz: 10 points per correct answer (at most 50).
- Review missions after level 8: 10 points per correct answer.
- Practice in Ulas level ("Coba ingat") gives no points.
- Points add to the same points total as Pause Before Buying (`docs/glossary.md`, "points").

### Ulas level (review)

- Opened from the Misi hub ("Ulas level", Lv 1–8 chips) and from the result screen.
- Shows only levels the user has reached. Locked levels show a padlock and "Terbuka di level N".
- For a level: title, progress (lessons read, quiz passed), the topic summary, one practice question from that level (no points), and the list of its lessons (read ones can be reopened; the quiz shows "Kerjakan" when due).

### Habit Tracker link

Finishing today's mission, passed or not, ticks the "mission" item of the daily checklist (`docs/product/product-definition.md`, Habit Tracker).

## Edge Cases

- App closed mid-mission: the lesson counts as read only after "Mulai soal"; answers already given are kept; reopening the mission continues at the next unanswered question the same day. On a new day an unfinished mission starts over with the same lesson.
- The phone date goes backwards: a day that already has a finished mission is never awarded points twice.
- Content updates in a new app version: progress is stored against stable ids (`lessonId`, `questionId`). A removed id is ignored; a new lesson in a finished level does not re-lock the level.
- Text sizes: all text wraps; long option text must not be truncated.

## Data (planned)

Not in `src/db/schema.ts` yet; add with the implementation and update `docs/architecture/data-model.md`.

- `lesson_reads`: `lesson_id` (text, primary key), `read_at` (ms).
- `mission_days`: `day` (`YYYY-MM-DD`, primary key), `kind` (`lesson`, `level_quiz`, `review`), `topic_id`, `lesson_id` (nullable), `correct` (integer), `total` (integer), `points` (integer), `finished_at` (ms, nullable).
- `mission_answers`: `day`, `question_id`, `chosen_index`, `correct` (boolean); primary key (`day`, `question_id`).
- `level_passes`: `topic_id` (primary key), `passed_at` (ms).

## Out of Scope

- Video lessons.
- Downloading new content over the network (content ships with the app).
- Leaderboards or comparing scores with friends (never in the product).
- Choosing a level freely: levels unlock in order.

## Definition of Done

- [ ] Mission selection (lesson, level quiz, review) covered by unit tests with a fixed date
- [ ] Mission flow covered by a whole-app test (lesson → 3 answers → result → points)
- [ ] Level quiz pass and fail paths tested
- [ ] Content checks pass (`src/__tests__/education-content.test.ts`)
- [ ] User-facing text is in Indonesian
- [ ] Glossary and data model updated
