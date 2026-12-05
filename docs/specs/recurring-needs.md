# Recurring Needs

- Status: draft
- Tier: 1
- Product reference: `docs/product/product-definition.md` (Features: Smart Saving, Payday Reminder)
- Decision: `docs/decisions/0008-money-pockets.md`
- Depends on: `docs/specs/money-pockets.md`
- Related: `docs/specs/smart-notifications.md` (bill reminders), `docs/specs/money-setup.md`

## Goal

Spending that comes back every month (rent, electricity, mobile data, food, instalments, subscriptions, money sent to parents) is set aside when money comes in, so that it is never spent on jajan by accident, and the user is reminded before it is due.

## User Stories

- As a user, I want to list what I must pay every month, so that the app sets it aside first.
- As a user whose bills change (electricity token, food), I want to give an estimate, so that I do not need the exact number.
- As a user with a yearly cost (motorbike tax), I want it set aside a little every month, so that it does not surprise me.
- As a student whose rent is paid by my parents, I want to mark it as paid by someone else, so that it is not taken from my money.
- As a user, I want a reminder the day before a bill is due and a one-tap "paid".

## Behavior

### Kinds

| Kind | Example | Set aside per cycle | Spent by |
|---|---|---|---|
| Fixed (`fixed`) | Kos Rp1.200.000, tanggal 5 | The amount | "Tandai bayar" (one expense) |
| Approximate (`approx`) | Listrik ±Rp200.000, Makan harian ±Rp750.000 | The estimate | Every expense linked to it; progress "RpX terpakai" |
| Yearly (`yearly`) | Pajak motor Rp300.000, Agustus | Amount ÷ 12 | "Tandai bayar" in its month, from what has built up |
| Paid by someone else | WiFi kos, paid by parents | Nothing | Nothing; shown dimmed |

Each need also has an expense category (used when it is paid, and for preselecting it in Catat). Food uses a new category Makan harian (`meals`), which is not a jajan category; Makan & jajan stays jajan.

### "Kebutuhan rutin" Screen

Opened from Profil → Keuangan → "Kebutuhan rutin", from the "Lihat" row in Bagi pemasukan, and from the due-bill card.

- Summary card: "Disisihkan tiap gajian" and the total per cycle; a bar and "N% dari pemasukan rata-rata RpX" (average of the last 3 cycles' income; hidden with no income). Above 50%: a yellow tip "Lebih dari separuh pemasukanmu. Cek materi Aturan 50/30/20 di Belajar." linking to that lesson (education content, decision 0006).
- Four grouped cards: "Tagihan tetap" (status chip: "Hari ini", "N hari lagi", or "Sudah dibayar"; "Tandai bayar" button when due within 3 days), "Kira-kira" (used of estimate, with a small bar), "Tahunan, dicicil" (per month and built up so far), "Dibayar orang lain" (dimmed, "Bukan dari uangmu").
- Primary button "Tambah kebutuhan".

### Add or Edit a Need

- **Pilih cepat**: ten options with an icon: Kos, Listrik, Kuota, WiFi, Cicilan, Langganan, Makan, Transport, Kirim ortu, Lainnya. Picking one fills the name, category and a typical kind.
- **Nama**: up to 30 characters.
- **Nominal**: segmented "Tetap" | "Kira-kira", then the amount (Rp1.000 to Rp100.000.000). Hint under it explains the chosen kind.
- **Seberapa sering**: segmented "Bulanan" | "Tahunan". Monthly fixed: due day 1–31. Yearly: due month. Approximate monthly: no due day.
- **Dibayar orang lain**: switch.
- "Simpan". Edit adds "Hapus kebutuhan" with confirmation; deleting keeps past expenses.

### Paying

- "Tandai bayar" opens a small sheet with the amount filled in (editable), "Sudah bayar". It records one expense in the need's category, linked to the need, dated today.
- Paid more than set aside: the difference comes from main money (toast). Paid less: the difference returns to main money at the end of the cycle.

### Reminders

When notifications are on (`docs/specs/smart-notifications.md`): fixed and yearly needs get a notification at 09:00 the day before and on the due day ("Kos jatuh tempo besok", body without amounts when amounts are hidden). Tapping opens the pay sheet. Paid needs get no more reminders that cycle.

### Due-Bill Card on Home

Shown under the quick actions when a fixed or yearly need is due within 3 days and not paid: icon, "<name> jatuh tempo besok" / "hari ini", "RpX · sudah disisihkan" (or "dari uang utama" when its money is not set aside yet), and "Tandai bayar". Several due: the earliest, with "+N lainnya". Hidden otherwise.

## Edge Cases

- Due day 31 in a short month: the last day of that month.
- A need added mid-cycle: it is set aside from the next income; until then it is paid from main money.
- Need renamed or amount changed: applies from the next split; already set-aside money stays.
- Approximate need over its estimate several cycles in a row: a tip on the screen suggests raising it (no automatic change).

## Out of Scope

- Automatic payment or reading bills from a provider.
- Weekly or custom intervals (only monthly and yearly).
- Splitting one bill between people (Split Bill is not planned).

## Definition of Done

- [ ] Set-aside per cycle for each kind, yearly build-up, paid-by-other, over/under payment covered by unit tests
- [ ] App tests: add each kind, pay from the screen and from the Home card, edit, delete
- [ ] Reminder dates (day before, due day, short months) covered by unit tests
- [ ] Schema, migration and data model updated
- [ ] User-facing text is in Indonesian
- [ ] Glossary updated (recurring need, fixed, approximate, yearly)
