# Data Model

The data the app stores: entities, their fields, and how they relate. Entity and field names must match `docs/glossary.md`.

User financial data is sensitive; see Hard Rules in `CLAUDE.md`.

All data lives in one SQLite database on the device (`jajantenang.db`), encrypted with SQLCipher (decision 0003). The schema is defined in `src/db/schema.ts`; migrations are generated into `src/db/migrations/` with `npm run db:generate` and run on app start.

Conventions:

- Money is an integer number of rupiah (no decimals).
- Timestamps are stored as integer milliseconds since the Unix epoch (`timestamp_ms`).
- Column names are snake_case in SQL and camelCase in code.

## Entities

### Profile

The single local user. Exactly one row (`id = 1`), written when onboarding completes. Its presence means onboarding is complete. Spec: `docs/specs/financial-habit-check.md`.

| Field (code) | Column | Type | Notes |
|---|---|---|---|
| `id` | `id` | integer, primary key | Always 1 (check constraint) |
| `habitType` | `habit_type` | text, not null | `impulsive`, `hard_to_save`, `not_tracking` or `steady` |
| `jajanBudget` | `jajan_budget` | integer, not null | Monthly jajan budget in rupiah; > 0 (check constraint); the app allows Rp1.000 to Rp100.000.000 |
| `onboardingCompletedAt` | `onboarding_completed_at` | integer (ms), not null | When the jajan budget was saved |

Quiz answers are not stored.

### Entries

Recorded expenses and income, one row per entry. Spec: `docs/specs/expense-tracker.md`.

| Field (code) | Column | Type | Notes |
|---|---|---|---|
| `id` | `id` | text, primary key | UUID, unique without a server (decision 0002) |
| `type` | `type` | text, not null | `expense` or `income` |
| `amount` | `amount` | integer, not null | Rupiah; > 0 (check constraint); the app allows up to Rp100.000.000 |
| `category` | `category` | text | Expense category code (`food_snacks`, `transport`, `online_shopping`, `entertainment`, `bills`, `other`); required for expenses, empty for income (check constraint) |
| `note` | `note` | text | Optional, up to 40 characters, trimmed |
| `occurredOn` | `occurred_on` | text, not null | Local calendar date `YYYY-MM-DD` (indexed). Month filters compare this, so an entry stays on the day the user picked even if the time zone changes |
| `createdAt` | `created_at` | integer (ms), not null | |
| `updatedAt` | `updated_at` | integer (ms), not null | |

Whether a category counts against the jajan budget (Makan & jajan, Belanja online, Hiburan) is defined in code (`src/features/expenses/categories.ts`), not stored.

The app loads all entries into memory on start (personal-scale data) and computes monthly summaries there.

### Pauses

One row per Pause Before Buying decision. Spec: `docs/specs/pause-before-buying.md`.

| Field (code) | Column | Type | Notes |
|---|---|---|---|
| `id` | `id` | text, primary key | UUID |
| `item` | `item` | text, not null | Up to 40 characters, trimmed |
| `price` | `price` | integer, not null | Rupiah; > 0 (check constraint) |
| `category` | `category` | text, not null | A jajan category: `food_snacks`, `online_shopping` or `entertainment` |
| `question` | `question` | integer, not null | Reflection question shown, 1–3 |
| `decision` | `decision` | text, not null | `wait` or `buy` |
| `decidedOn` | `decided_on` | text, not null | Local calendar date `YYYY-MM-DD` (indexed); used for the daily points limit |
| `decidedAt` | `decided_at` | integer (ms), not null | |
| `entryId` | `entry_id` | text | For `buy`: the expense recorded in `entries`. Foreign key, `ON DELETE SET NULL`, so deleting the expense keeps the pause |
| `points` | `points` | integer, not null | Points this decision earned (10 or 0); ≥ 0 (check constraint) |

A "buy" writes the pause and its expense in one transaction. The points total is the sum of `points` over all pauses.

## Relations

- `pauses.entry_id` → `entries.id` (optional, on delete set null). Foreign keys are enforced (`PRAGMA foreign_keys = ON` when the database opens).
