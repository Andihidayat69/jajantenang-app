# Money Pockets

- Status: draft
- Tier: 1 (changes Home, Expense Tracker, Smart Saving and Payday Reminder)
- Product reference: `docs/product/product-definition.md` (Features: Smart Saving, Expense Tracker, Payday Reminder; Core Loop)
- Decision: `docs/decisions/0008-money-pockets.md`
- Depends on: `docs/specs/expense-tracker.md`, `docs/specs/smart-saving.md`, `docs/specs/payday-reminder.md`
- Related: `docs/specs/recurring-needs.md`, `docs/specs/money-setup.md`, `docs/specs/home.md`

## Goal

Money that comes in is split into pockets before it is spent, so that jajan has its own allowance and money for needs and savings is protected. Spending past the jajan allowance never happens silently, and no balance is ever negative.

## User Stories

- As a user, when my salary comes in, I want the app to suggest how to split it, so that I do not have to do the math.
- As a user, I want my rent and bills set aside first, so that I do not spend them on jajan by accident.
- As a user who goes over my jajan allowance, I want the app to ask before it uses my other money, so that I notice and decide.
- As a user, I want every number on Home to make sense: no negative wallet, no negative jajan left.
- As a user who cannot be sure who might see my phone, I want my totals hidden until I tap to show them.

## Behavior

### Pockets

| Pocket | On screen | Filled from | Spent by |
|---|---|---|---|
| `needs` | Kebutuhan rutin | Income split, step 1 | Expenses linked to a recurring need |
| (deposits) | Nabung duluan, then Tabungan | Income split, step 2 (a deposit to a goal) | Never spent; deposits are savings (Smart Saving) |
| `jajan` | Jatah jajan | Income split, step 3; top-ups | Expenses in a jajan category |
| `main` | Uang utama | Income split, step 4 (the rest); leftovers; skipped splits | Everything else, and anything a pocket cannot cover |

"Total uangmu" = jajan left + needs set aside and not yet used + main + saved in goals.

### Jajan Cycle

- With a payday set: a cycle runs from payday to the day before the next payday (payday in a short month: its last day, as in Payday Reminder).
- Without a payday: the calendar month (current behavior).
- The jajan allowance (`jajanBudget`, on screen "jatah jajan") is the target per cycle. Pause Before Buying "Pindahkan ke tabungan" deposits still reduce jajan left in their cycle.

### Income Split ("Bagi pemasukan")

Opens right after an income is saved (Catat → Pemasukan → Simpan), and from the payday notification and pop-up.

- Shows the income amount and a stacked bar, then four rows in order with amounts:
  1. **Kebutuhan rutin**: what is still missing for this cycle's recurring needs (see `docs/specs/recurring-needs.md`), with "Lihat".
  2. **Nabung duluan**: the payday save amount (`paydaySaveAmount`) to the main goal, with "Ubah".
  3. **Jatah jajan**: what is still missing to fill this cycle's allowance, with "Ubah".
  4. **Uang utama**: the rest.
- Each pocket is filled only up to what it still misses this cycle. A second income in the same cycle therefore fills what is left and the rest goes to main money.
- **Not enough money:** needs are filled first. If the income cannot fill saving and jajan, a yellow card says "Bulan ini kurang RpX" and offers two choices: "Jatah jajan jadi RpY" (default) or "Nabung jadi RpZ". Main money is then Rp0.
- Primary button "Bagi sekarang" writes the allocations and the saving deposit in one transaction. "Lewati, masuk uang utama semua" puts the whole income in main money.
- No goals yet: the saving row says "Belum ada tujuan" and its amount goes to main money.

### Spending

- **Jajan categories** (Makan & jajan, Belanja online, Hiburan) are charged to the jajan pocket.
- **Over the allowance:** when a new jajan expense is larger than jajan left, a bottom sheet opens before saving:
  - `semangat` mascot, title "Jatah jajanmu kurang RpX", body "Sisanya bakal diambil dari uang utama. Yakin?"
  - Breakdown: "Dari jatah jajan", "Dari uang utama", "Uang utama jadi".
  - Primary "Catat, ambil dari uang utama": saves the expense with `overQuotaAmount` = the excess.
  - Secondary "Belum beli? Tahan Dulu": opens Pause Before Buying with item and price filled in; nothing is saved.
  - Link "Tambah jatah bulan ini": choose +Rp100.000, +Rp200.000 or +Rp300.000; moves that amount from main money to the jajan pocket for this cycle (a top-up), then saves the expense against the larger allowance.
  - The expense is never dropped silently: it is only not saved if the user goes to Tahan Dulu or closes the sheet.
- **Need categories** (Makan harian, Transportasi, Tagihan): when the user has recurring needs, Catat shows "Untuk kebutuhan" with the matching need preselected. The expense is charged to that need's set-aside money; above it, the excess comes from main money with a short toast ("Lebih Rp40.000, diambil dari uang utama."), no sheet.
- **Lainnya**, and need categories with no need chosen: charged to main money.
- **Any pocket empty:** what it cannot cover comes from main money; if main money is also empty, the rest counts as money outside the records. Balances stay at Rp0, never below.

### End of a Cycle

On the first app open of a new cycle:

- **Jajan left > 0:** a pop-up "Sisa jatahmu RpX. Mau ditabung?" with "Tabung" (deposit to the main goal) and "Balikin ke uang utama". Closing it means "Balikin".
- **Approximate needs** (food, electricity): what is left of their set-aside money returns to main money.
- **Fixed needs not paid yet** and **yearly needs**: their set-aside money stays until paid.
- Top-ups end with the cycle.

### Editing and Deleting

- Editing an income's amount or date re-opens "Bagi pemasukan" with the new amount; confirming replaces that income's allocations. The saving deposit it created is updated only if the user confirms ("Ubah juga setoran jadi RpX?").
- Deleting an income deletes its allocations. Its saving deposit stays (the money was really saved) and from then on counts as money from outside the records.
- Editing or deleting an expense recomputes everything; an over-allowance flag is recomputed, never asked again.

### Computing Balances

- One pure function, `computePockets(records, today)`, replays incomes, allocations, expenses, deposits and top-ups in date order (ties: creation time). It returns jajan left, the amount over the allowance this cycle, needs per item, main money, saved, total, and money outside the records.
- All screens use its output. No balance is stored.

### Home Changes

Layout and order of Home stay as they are; only these change (details in `docs/specs/home.md`):

- Jajan left never shows below Rp0. Over the allowance: Rp0, a yellow "Jatah habis" label, a full yellow bar, and one line "Lewat RpX · pakai uang utama".
- "dari kuota" → "dari jatah"; "Atur kuota" → "Atur" (opens the monthly plan).
- "Dompet" → "Uang utama".
- Total, Uang utama and Tabungan are hidden by default ("Rp ••••••"); the eye button shows them; the choice is remembered on the device (`amountsHidden`). Tapping the row opens "Kantong uangmu" with all four pockets.
- New cards: "Atur rencana bulananmu" (existing users who have not done money setup) and a due-bill card (`docs/specs/recurring-needs.md`).

### Money Display

Every amount: show it in full if it fits its slot; if not, one font size smaller; if it still does not fit, the short form ("Rp53,9 jt", "Rp1,25 M", "Rp850 rb"); last resort one line with an ellipsis. Fit is measured from the slot width, not a fixed amount. The full amount is always on the detail screen.

## Edge Cases

| Case | What happens |
|---|---|
| Salary Rp3.500.000, needs Rp2.300.000, save Rp300.000, allowance Rp500.000 | Needs Rp2.300.000 · saving Rp300.000 · jajan Rp500.000 · main Rp400.000 |
| Second income Rp500.000 in the same cycle | Pockets already full: all to main (Rp900.000) |
| First income smaller than needs (Rp1.000.000 vs Rp2.300.000) | All to needs; "kurang Rp1.300.000"; jajan stays empty and Home says so |
| Income Rp3.000.000 with the same plan | Needs safe; user picks jajan Rp400.000 or saving Rp200.000 |
| Jajan left Rp50.000, new jajan expense Rp150.000 | Sheet; saved as Rp50.000 from jajan + Rp100.000 from main, flagged over |
| Electricity set aside Rp200.000, paid Rp240.000 | Rp40.000 from main, toast, no sheet |
| Food set aside Rp750.000, used Rp600.000 | End of cycle: Rp150.000 back to main |
| Never recorded income, only a jajan allowance | Fallback mode: jajan works as a limit like today; other pockets Rp0; nothing negative |
| Saving from old money (deposit with no income before it) | Taken from main as far as it goes; the rest counts as outside money; total stays right |
| Payday changed mid-cycle | The current cycle ends the day before the new payday; the next one starts on it |

## Migration of Existing Data

- `jajanBudget` stays and becomes the allowance.
- Existing incomes get one allocation each: all to main money (they were never split).
- Existing expenses: jajan categories → jajan pocket; others → main. No over-allowance flags are back-filled.
- Existing deposits are taken from main money as far as it goes (no negative balances).
- `moneySetupCompletedAt` is empty for existing users, so Home shows "Atur rencana bulananmu".

## Build Order

Each step ships with its tests and leaves the app working.

1. **Logic only:** `src/features/pockets/` with `currentCycle()`, `splitIncome()` and `computePockets()`, plus unit tests for every Edge Cases row. No UI change.
2. **Schema and migration:** `recurring_needs`, `allocations`, new columns; migration of existing data (Migration section) tested on made-up old data.
3. **Home update:** read numbers from `computePockets()`; never negative; labels; hidden amounts; "Kantong uangmu" sheet.
4. **Catat:** over-allowance sheet, `meals` category, "Bagi pemasukan" after income.
5. **Recurring needs:** screen, form, pay sheet, due-bill card (`docs/specs/recurring-needs.md`).
6. **Money setup:** onboarding steps and the Home card for existing users (`docs/specs/money-setup.md`).
7. **End of cycle** pop-up and leftovers.
8. **Smart Notifications** (`docs/specs/smart-notifications.md`), tier 2.

## Out of Scope

- Several accounts (bank, e-wallet, cash) and transfers between them.
- Reading balances from a bank or e-wallet.
- Budgets per category beyond jajan.
- Moving money between pockets by hand outside top-ups and end of cycle (later).

## Definition of Done

- [ ] `computePockets` covered by unit tests for every row in Edge Cases, plus cycle boundaries (payday on 25, 31 in February, no payday)
- [ ] Split order, partial fills, second income, "kurang" choices covered by unit tests
- [ ] App tests: income → split → Home numbers; over-allowance sheet (each choice); top-up; end-of-cycle pop-up; edit and delete income
- [ ] Migration tested on a copy of old data: no negative balance anywhere
- [ ] Schema, migrations and `docs/architecture/data-model.md` updated
- [ ] User-facing text is in Indonesian
- [ ] Glossary updated (pocket, jatah jajan, uang utama, income split, over the allowance, cycle)
