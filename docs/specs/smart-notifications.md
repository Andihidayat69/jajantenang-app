# Smart Notifications (Daily Reminders)

- Status: draft
- Tier: 2
- Product reference: `docs/product/product-definition.md` (Core Loop: stay motivated; Features: Daily Habit Mission, Habit Tracker)
- Depends on: `docs/specs/payday-reminder.md` (notification permission and scheduling rules), `docs/specs/money-pockets.md`, `docs/specs/recurring-needs.md`

## Goal

Bring the user back once or a few times a day at moments they choose, with a short, friendly, useful message (like Duolingo), without feeling like spam and without leaking money details on the lock screen.

## User Stories

- As a user, I want to pick when I get reminded, so that it fits my routine.
- As a user, I want the reminder to say something useful for today, not the same line every day.
- As a user who already did today's mission and records, I do not want to be reminded again today.
- As a user, I want amounts hidden in notifications if I prefer.

## Behavior

### "Pengingat" Screen

Opened from Profil. One card with an icon, "Aktifkan pengingat", a status line and a switch:

- On: "Nyala, N kali sehari." With nothing ticked: "Nyala, tapi belum ada waktu yang dicentang."
- Off: "Mati. Kamu tidak dapat pengingat." The times card is dimmed and not interactive.

Second card "Kapan enaknya diingatkan?", "Centang satu atau lebih. Bisa diganti kapan saja.":

| Option | Time | Hint |
|---|---|---|
| Subuh | 05.00 | sebelum mulai hari |
| Siang | 12.00 | pas jam makan siang |
| Sore | 16.00 | pulang sekolah atau kerja |
| Malam | 20.00 | santai sebelum tidur |
| Jam sendiri | user-picked (default 21.30) | atur jam yang pas buatmu |

Each row is a checkbox (whole row tappable, 60 px). Changing the custom time ticks it. Below: switch "Sembunyikan nominal di notifikasi" (default on). "Simpan".

The old "Apa yang akan kamu terima?" list is removed.

### Permission

Asked when the user taps "Simpan" with reminders on, never at app start (same rules as Payday Reminder, including Android 13+ `canAskAgain`). Denied: settings are saved, the screen shows "Notifikasi mati di HP-mu." with a link to the phone's settings.

### Content

One notification per ticked time. Content is chosen when scheduling, by priority; the first situation that applies wins:

| Priority | Situation | Condition | Example (title / body) | Opens |
|---|---|---|---|---|
| 1 | Payday | Today is payday (Payday Reminder owns this one) | "Yeay, hari gajian!" / "Sisihkan tabunganmu dulu sebelum kepakai, yuk." | Home pop-up |
| 2 | Streak at risk | Evening time, streak ≥ 3, mission not done | "Streak 6 hari, jangan putus sekarang" / "Masih sempat sebelum tengah malam." | Misi |
| 3 | Mission not done | Today's mission not done | "Misi hari ini masih nunggu" / "Cuma 2 menit: 1 materi, 3 soal. Yuk, sebelum lupa." | Misi |
| 4 | Jajan running low | Jajan left < 20% and the cycle has ≥ 3 days left | "Sisa jajanmu tinggal Rp45.000" / "Masih 6 hari ke gajian. Tahan dulu yang nggak penting, ya." | Beranda |
| 5 | Nothing recorded today | No entry today | "Tadi jajan apa aja?" / "Catat sekarang, 10 detik beres. Biar sisa jajanmu akurat." | Catat |
| 6 | Goal almost reached | A goal ≥ 80% | "Liburan ke Bali tinggal 12% lagi" / "Satu-dua setoran lagi, impianmu kebeli." | Goal detail |
| 7 | Praise | Within the allowance 7 days in a row | "Jajanmu masih aman" / "Sisa Rp320.000 untuk 9 hari. Kamu keren minggu ini." | Beranda |
| 8 | Comeback | App not opened for 3+ days | "Kangen nih" / "Nggak apa-apa sempat lupa. Mulai lagi dari satu catatan kecil." | Beranda |

- Two variants per situation (copy bank in `src/features/notifications/copy.ts`); the same text is not used two days in a row.
- Copy rules: casual, short, never blaming, no emoji. Title ≤ 40 characters, body ≤ 70.
- **Hidden amounts** (default): variants without numbers ("Jajanmu mulai menipis" / "Masih 6 hari ke gajian. Buka app buat lihat sisanya."; "Liburan ke Bali hampir tercapai").
- Bill reminders (day before and due day, 09:00) come from `docs/specs/recurring-needs.md` and follow the same hidden-amounts setting.

### Scheduling

- Local notifications only (`expo-notifications`); nothing leaves the phone (decision 0002).
- Because content is chosen at scheduling time, only today and tomorrow are scheduled. Everything is rescheduled when the app opens or comes to the foreground, and after: saving an entry, finishing a mission, a deposit, paying a need.
- Done for today: when today's mission is done and at least one entry exists today, the rest of today's reminders are cancelled.
- Comeback taper: after 3 days without opening, one "comeback" a day at the first ticked time; after 7 days, every 3 days; after 14 days, once a week; nothing else in between.
- Identifier prefix `reminder-` (payday keeps `payday-`), so they can be cancelled as a group.
- Android: one channel "Pengingat harian", default importance.
- The notification icon is the monochrome app icon; the app icon shown in the shade is the Jajan Tenang logo.

## Stored Data

On the profile: `reminderEnabled` (boolean), `reminderTimes` (JSON array of `HH:MM`, at most 5), `notificationsHideAmounts` (boolean, default true). Scheduled notifications live in the operating system.

## Edge Cases

- Two ticked times within 1 hour: both scheduled; the second gets the next situation in priority so it is not the same text.
- Time zone or clock change: rescheduled on next open.
- User turns reminders off: all `reminder-` notifications cancelled; payday and bill reminders follow their own settings.

## Out of Scope

- Push from a server, A/B testing copy, or analytics on opens (no network).
- Per-situation on/off switches (later, if users ask).

## Definition of Done

- [ ] Situation selection and priority, variant rotation, hidden-amount variants, done-for-today cancel and comeback taper covered by unit tests
- [ ] App tests: settings screen (tick, custom time, off), saving asks permission once
- [ ] Scheduling verified on the Android emulator
- [ ] Copy reviewed against the design system voice; user-facing text is in Indonesian
- [ ] Glossary and data model updated
