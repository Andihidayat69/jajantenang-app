# Money Setup (Onboarding Steps and Monthly Plan)

- Status: draft
- Tier: 1
- Product reference: `docs/product/product-definition.md` (Features: Financial Habit Check)
- Decision: `docs/decisions/0008-money-pockets.md`
- Replaces: the "Jajan Budget" step of `docs/specs/financial-habit-check.md` (and the name step, where the app has one)
- Depends on: `docs/specs/money-pockets.md`, `docs/specs/recurring-needs.md`, `docs/specs/payday-reminder.md`

## Goal

Ask for the jajan allowance only after the app knows how much money comes in and what must be paid, so that the allowance is computed, not guessed, and Home has real numbers from the first day.

## User Stories

- As a new user, I want to answer a few short questions about my money, so that the app's plan fits me.
- As a user who starts in the middle of the month, I want the app to start from what I have now.
- As a user who does not want to share numbers yet, I want to skip, and still use the app.
- As an existing user, I want to set up the plan later without starting over.

## Behavior

Order: Welcome → habit questions → result → **1. Kenalan + uang masuk → 2. Kebutuhan rutin → 3. Rencana bulananmu** → Beranda.

Each step has the screen header, three progress bars ("Langkah N dari 3"), a mascot with one short line, one white card, a primary button and a text link to skip. Screens fit on one phone screen without scrolling at default font size; they scroll when the font is larger.

### 1. Kenalan + uang masuk

- Line: "Tiga langkah singkat, biar rencana uangmu pas buatmu."
- **Nama panggilan** (optional; same rules as the current name field where it exists).
- **Uangmu biasanya dari mana?** chips: Gaji, Kiriman ortu, Freelance, Tidak tentu.
- **Uang masuk sebulan** (label "Rata-rata sebulan, kira-kira" for Tidak tentu): `MoneyInput`, Rp1.000 to Rp1.000.000.000. Hint: "Yang benar-benar kamu terima, setelah potongan."
- **Tanggal gajian** ("Biasanya dikirim tanggal" for Kiriman ortu), hidden for Tidak tentu: day 1–31. Saved as the payday (`paydayDay`), which turns on the payday cycle and Payday Reminder.
- "Lanjut"; "Lewati dulu" skips the whole money setup (fallback mode, see below).

### 2. Kebutuhan rutin

- Line: "Apa yang pasti keluar tiap bulan?"
- Chips (multi-select, icon + name): Kos, Listrik, Kuota, Makan, Transport, Cicilan, Langganan, Kirim ortu, and a dashed "+ Tambah sendiri".
- Each selected chip adds a row: name and amount (prefilled with nothing; placeholder only). "Tambah sendiri" adds a row with a name field; rows can be removed.
- One line under the rows: "Total RpX".
- Needs created here get default kinds (Listrik and Makan: approximate; others: fixed, due day = payday; Kirim ortu: fixed). Due days and the rest are edited later in Kebutuhan rutin.
- "Lanjut"; "Lewati dulu" goes to step 3 with no needs.

### 3. Rencana bulananmu

- Line: "Ini saran dari angkamu. Geser sesukamu, nanti juga bisa diubah."
- Summary: Uang masuk, − Kebutuhan rutin, = "Sisa untuk dibagi", with a stacked bar.
- Rows with − / + (steps of Rp50.000): **Nabung duluan** (suggested 10% of income, rounded to Rp50.000; hint "N% dari uang masuk") and **Jatah jajan** (suggested: what is left after saving, capped at 30% of income; 20% for habit type `impulsive`, with the hint "Mulai agak ketat dulu"). **Uang utama** shows the rest; + is disabled when the rest is below one step.
- **Mulai dari sekarang**: "Sisa uangmu saat ini (semua rekening dan dompet)" `MoneyInput`. Under it: "Gajian berikutnya <tanggal>, tinggal N hari. Jatah jajan bulan ini RpX dulu, penuh mulai gajian." where X = allowance × days left in the cycle ÷ days in the cycle, rounded to Rp10.000.
- "Mulai pakai Jajan Tenang" saves in one transaction: profile (allowance, payday save amount, income source and amount, `moneySetupCompletedAt`), needs, and opening allocations: jajan = min(X, current money), main = the rest. Needs start being set aside from the next income; bills due before then are paid from main money.
- "Lewati, pakai kuota jajan saja": asks only for the jajan allowance (the existing budget step) and finishes.

### Fallback Mode

Users who skip keep today's behavior: a jajan allowance as a limit, nothing else split. Home shows "Atur rencana bulananmu" until they finish setup or close the card three times.

### Existing Users

`moneySetupCompletedAt` empty → Home card "Atur rencana bulananmu" ("2 menit. Biar uang utama nggak kepakai jajan.") opens steps 1–3 without the habit questions. Their current allowance and payday prefill the steps. Also in Profil → Keuangan → "Rencana bulanan", where the plan can be changed any time.

### Home on the First Day

Home is filled from the opening allocations, and shows a "Langkah pertamamu" card (catat jajan pertama, buat tujuan tabungan, coba misi harian) until all three are done or it is closed.

### Habit Type Names

Shown names stay in Indonesian (as in `docs/specs/financial-habit-check.md`); English names such as "The Impulsive" are not used on screen.

## Edge Cases

- Income smaller than needs: step 3 shows "Kebutuhanmu lebih besar dari uang masuk" in yellow; saving and jajan suggestions are Rp0; the user can still raise them (taken from main money, which may then be Rp0).
- Current money smaller than the prorated allowance: jajan = all of it, main = Rp0.
- App closed in the middle: setup restarts at step 1 next time (onboarding for new users; the Home card for existing users).
- Payday today: the cycle starts today; no proration.

## Out of Scope

- Several incomes with different paydays (one payday; extra incomes are recorded in Catat and split then).
- Importing balances from a bank.

## Definition of Done

- [ ] Suggestions (10%, 30% / 20% cap, rounding), proration and the opening allocation covered by unit tests
- [ ] App tests: full setup → Home numbers; skip at each step; existing user via the Home card; prefill from old data
- [ ] User-facing text is in Indonesian
- [ ] `docs/specs/financial-habit-check.md`, `docs/specs/home.md` and the glossary updated
