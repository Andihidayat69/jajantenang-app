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

## Relations

None yet.
