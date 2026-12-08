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
| `paydayDay` | `payday_day` | integer | Payday Reminder: day of month 1–31; empty when the reminder is off. Spec: `docs/specs/payday-reminder.md` |
| `paydaySaveAmount` | `payday_save_amount` | integer | Rupiah to set aside on payday; empty when off |
| `paydayHandledFor` | `payday_handled_for` | text | The payday (`YYYY-MM-DD`) whose pop-up was last acted on, so it shows once per payday |

Added by the money pockets revision (draft, decision 0008):

| Field (code) | Column | Type | Notes |
|---|---|---|---|
| `incomeSource` | `income_source` | text | `salary`, `parents`, `freelance` or `irregular`; empty in fallback mode |
| `monthlyIncome` | `monthly_income` | integer | Rupiah, Rp1.000 to Rp1.000.000.000; the user's estimate from money setup |
| `moneySetupCompletedAt` | `money_setup_completed_at` | integer (ms) | Empty: fallback mode (jajan allowance only) and the Home setup card |
| `amountsHidden` | `amounts_hidden` | integer (boolean), not null, default 1 | Home footer amounts hidden |
| `reminderEnabled` | `reminder_enabled` | integer (boolean), not null, default 0 | Smart Notifications |
| `reminderTimes` | `reminder_times` | text | JSON array of `HH:MM`, at most 5 |
| `notificationsHideAmounts` | `notifications_hide_amounts` | integer (boolean), not null, default 1 | |

`jajanBudget` is now the jajan allowance per cycle (on screen "jatah jajan"); `paydaySaveAmount` is the "Nabung duluan" amount in the income split.

Quiz answers are not stored. Scheduled payday notifications live in the operating system, found by the identifier prefix `payday-`; they are not stored.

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

Added by the money pockets revision (draft, decision 0008):

| Field (code) | Column | Type | Notes |
|---|---|---|---|
| `pocket` | `pocket` | text | Expenses only: `jajan`, `needs` or `main`. Migration fills it from the category (jajan categories → `jajan`, others → `main`) |
| `needId` | `need_id` | text | Foreign key to `recurring_needs.id`, `ON DELETE SET NULL` |
| `overQuotaAmount` | `over_quota_amount` | integer | Rupiah of a jajan expense above jajan left, charged to main money; ≥ 0 |

New category code `meals` (Makan harian), not a jajan category.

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

### Goals

Saving goals. Spec: `docs/specs/smart-saving.md`.

| Field (code) | Column | Type | Notes |
|---|---|---|---|
| `id` | `id` | text, primary key | UUID |
| `name` | `name` | text, not null | Up to 30 characters, trimmed |
| `icon` | `icon` | text, not null | `smartphone`, `music`, `map`, `gift`, `book`, `shield`, `home` or `star` |
| `target` | `target` | integer, not null | Rupiah; > 0 (check constraint); the app allows Rp1.000 to Rp100.000.000 |
| `createdAt` | `created_at` | integer (ms), not null | Orders goals; the main goal is the oldest unfinished one |
| `updatedAt` | `updated_at` | integer (ms), not null | |
| `reachedAt` | `reached_at` | integer (ms) | Set when deposits first reach the target (one-time celebration); cleared if they drop below it. Updated in the same transaction as the deposit change |

### Deposits

Money recorded as set aside toward a goal. Not expenses.

| Field (code) | Column | Type | Notes |
|---|---|---|---|
| `id` | `id` | text, primary key | UUID |
| `goalId` | `goal_id` | text, not null | Foreign key to `goals.id`, `ON DELETE CASCADE` (indexed) |
| `amount` | `amount` | integer, not null | Rupiah; > 0 (check constraint) |
| `occurredOn` | `occurred_on` | text, not null | Local calendar date `YYYY-MM-DD` (indexed) |
| `source` | `source` | text, not null | `manual` or `pause`. Only `pause` deposits reduce jajan left, in their own month |
| `pauseId` | `pause_id` | text | For `source = pause`: the pause it came from. Foreign key, `ON DELETE SET NULL` |
| `createdAt` | `created_at` | integer (ms), not null | |
| `updatedAt` | `updated_at` | integer (ms), not null | |

Added by the money pockets revision: `source` may also be `split` (from "Bagi pemasukan") or `leftover` (end-of-cycle jajan left); new column `income_id` (text, foreign key to `entries.id`, `ON DELETE SET NULL`).

Saved per goal = sum of its deposits.

### Scan to Record (draft)

Spec: `docs/specs/scan-to-record.md`, decision 0009.

- `entries.source`: text, not null, default `manual`; `scan` for entries saved from a scan.
- `merchant_memory`: `key` (text, primary key; lowercase shop name without punctuation), `name` (text, not null), `category` (text, not null), `updated_at` (ms). The user's corrections.
- `scan_uses`: `id` (UUID), `used_on` (`YYYY-MM-DD`, indexed), `images` (integer). Free monthly quota = rows in the month.

Images and OCR text are never stored.

### Recurring Needs (draft)

Spec: `docs/specs/recurring-needs.md`.

| Field (code) | Column | Type | Notes |
|---|---|---|---|
| `id` | `id` | text, primary key | UUID |
| `name` | `name` | text, not null | Up to 30 characters, trimmed |
| `icon` | `icon` | text, not null | `kos`, `listrik`, `kuota`, `wifi`, `cicilan`, `langganan`, `makan`, `transport`, `ortu`, `lainnya` |
| `category` | `category` | text, not null | Expense category used when paid (`bills`, `transport`, `meals`, `other`) |
| `kind` | `kind` | text, not null | `fixed` or `approx` |
| `frequency` | `frequency` | text, not null | `monthly` or `yearly` |
| `amount` | `amount` | integer, not null | Rupiah per occurrence; > 0 |
| `dueDay` | `due_day` | integer | 1–31; fixed monthly and yearly |
| `dueMonth` | `due_month` | integer | 1–12; yearly only |
| `paidByOther` | `paid_by_other` | integer (boolean), not null, default 0 | Not set aside |
| `createdAt`, `updatedAt` | | integer (ms), not null | |
| `archivedAt` | `archived_at` | integer (ms) | Deleted needs are archived so past expenses keep their link |

### Allocations (draft)

Money put into a pocket. Spec: `docs/specs/money-pockets.md`.

| Field (code) | Column | Type | Notes |
|---|---|---|---|
| `id` | `id` | text, primary key | UUID |
| `kind` | `kind` | text, not null | `split` (from an income), `opening` (money setup), `topup` (jajan top-up), `cycle_end` (leftovers moved), `legacy` (migration) |
| `pocket` | `pocket` | text, not null | `needs`, `jajan` or `main` |
| `needId` | `need_id` | text | For `needs`: which need. Foreign key, `ON DELETE SET NULL` |
| `incomeId` | `income_id` | text | For `split` and `legacy`: the income. Foreign key to `entries.id`, `ON DELETE CASCADE` |
| `amount` | `amount` | integer, not null | Rupiah; may be negative for the "from" side of a move (`topup`, `cycle_end`) |
| `occurredOn` | `occurred_on` | text, not null | `YYYY-MM-DD` (indexed) |
| `createdAt` | `created_at` | integer (ms), not null | |

A move (top-up, cycle end) is two rows with opposite amounts written in one transaction. Pocket balances are never stored; `computePockets()` replays everything (personal-scale data, already in memory).

## Relations

Foreign keys are enforced (`PRAGMA foreign_keys = ON` when the database opens).

- `pauses.entry_id` → `entries.id` (optional, on delete set null).
- `deposits.goal_id` → `goals.id` (required, on delete cascade).
- `deposits.pause_id` → `pauses.id` (optional, on delete set null).
- Draft (decision 0008): `entries.need_id` → `recurring_needs.id` (set null); `deposits.income_id` → `entries.id` (set null); `allocations.income_id` → `entries.id` (cascade); `allocations.need_id` → `recurring_needs.id` (set null).
