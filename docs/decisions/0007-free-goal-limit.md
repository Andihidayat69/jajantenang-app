# 0007: Free Plan Limit of Three Active Saving Goals

- Status: proposed
- Date: 2026-12-05

## Context

The product owner wants a second premium benefit next to the education library (decision 0006): more than a few saving goals at once. The design (canvas "Revisi 4 Des", frame R4b) shows a free user with three goals, a locked "Tujuan ke-4 dan seterusnya" row, and a sheet that explains Premium.

Options considered:

1. No limit. Simple, but premium has only one benefit.
2. Limit all goals, reached ones included. Punishes users for finishing goals and pushes them to delete history.
3. Limit **active** goals (not yet reached) to three for free users; reached goals never count. Premium has no limit.

## Decision

Option 3.

- `FREE_ACTIVE_GOAL_LIMIT = 3` in `src/features/premium/premium.ts`. Active means saved < target.
- When a free user is at the limit, every way to create a goal opens the limit sheet instead of the form. Nothing the user already has is locked: existing goals, deposits and edits keep working.
- A user who stops being premium with more than three active goals keeps all of them and can keep depositing; they only cannot create a new goal until fewer than three are active.
- Premium access comes from the same local entitlement as decision 0006 (`src/state/premium-context.tsx`). Purchase, price and trial stay open; the offer screen says the subscription is coming soon.

## Consequences

- Easier: a clear, friendly premium benefit that needs no network or new stored data.
- Easier: reaching a goal frees a slot, which rewards finishing instead of punishing it.
- Harder: tests and copy must keep "active" consistent wherever the limit is mentioned.
- No schema change. If an archive feature is added later, archived goals must not count either.
