# 0008: Money Pockets: Split Income Instead of One Wallet

- Status: proposed
- Date: 2026-12-05

## Context

Today the app has one jajan budget (a number typed during onboarding, not linked to any money) and one "Dompet" (all income minus all expenses minus all deposits). Testing on a phone showed three problems:

1. The jajan budget is a guess. It is asked before the app knows how much money the user has, so it can be far too high or too low.
2. Jajan above the budget silently eats the rest of the user's money. Nothing protects money meant for rent, bills or savings.
3. "Dompet" goes negative (for example −Rp73 jt) when savings come from money that was never recorded as income, and "sisa jajan" goes negative too. Both read like debt.

The product owner wants: income is split first, so that jajan has its own allowance and the rest is protected; spending past the allowance asks before touching the rest; fixed monthly needs (rent, electricity, data, food) are set aside too.

Options considered:

1. Keep one wallet and only add warnings. Cheap, but it does not protect anything and keeps the negative numbers.
2. Real accounts (bank, e-wallet, cash). Matches some users, but needs balances per account and transfers; it is the bank connection the product rules out for this version.
3. **Pockets (envelope budgeting).** Every income is split into four pockets in a fixed order: recurring needs, saving first, jajan allowance, main money. Expenses come out of the pocket their category belongs to. Nothing is ever negative.

## Decision

Option 3, specified in `docs/specs/money-pockets.md`, with recurring needs in `docs/specs/recurring-needs.md` and the new onboarding in `docs/specs/money-setup.md`.

- Pockets: **Kebutuhan rutin** (`needs`), **Nabung duluan** (deposits to a goal), **Jatah jajan** (`jajan`), **Uang utama** (`main`).
- Split order on income: needs, saving, jajan, main. Needs come before saving because they cannot be skipped; saving still comes before jajan ("save first").
- Jajan past the allowance asks for confirmation; the expense is always recorded, the excess is charged to main money.
- Balances are computed by replaying all records in date order (the app already loads everything into memory). Nothing is ever negative: when a pocket is empty, the rest counts as money outside the records (the rule already proposed for "Dompet").
- The jajan cycle follows payday when a payday is set (payday to the day before the next payday), otherwise the calendar month.
- Still local only: no network, no new service (decisions 0002, 0003).

Schema changes (new tables `recurring_needs` and `allocations`, new columns on `entries`, `deposits` and `profile`) are listed in `docs/architecture/data-model.md`. Existing data is migrated, not dropped.

## Consequences

- Easier: the jajan allowance is computed from real numbers; rent and bills are protected; no negative balances; Home can explain exactly where money is.
- Easier: one pure function (`computePockets`) produces every number on Home, Tabung, Catat and the report, so it can be fully unit tested.
- Harder: more stored data and a migration; editing or deleting an old income now changes pocket balances, so edits must re-run the split (spec covers it).
- Harder: the jajan cycle changes from calendar month to payday cycle for users with a payday, so existing Home tests and copy ("bulan ini") need updating.
- The old single "kuota jajan" stays as a fallback mode for users who skip money setup.
