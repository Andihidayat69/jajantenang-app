# Friend Nudge ("Colek teman")

- Status: draft
- Tier: 2
- Product reference: `docs/product/product-definition.md` (Features: Friend Nudge; Core Loop: stay motivated)
- Decision: `docs/decisions/0010-friend-nudge-backend.md`
- Depends on: `docs/specs/smart-saving.md`, `docs/specs/smart-notifications.md` (notification permission)
- Backend: `docs/architecture/api.md`

## Goal

Friends remind each other to save with one tap. The reminder arrives as a notification from Jajan Tenang, even when the app is closed. No money data is ever shared, nothing is ranked, and there is no chat.

## User Stories

- As a user, I want to add a friend once with a code or link, so that I can nudge them later in one tap.
- As a user, I want to nudge a friend with a ready-made line, so that it is quick and never awkward.
- As a user, I want a notification when a friend nudges me, and a quick way to save or nudge back.
- As a user, I want to turn nudges off, remove a friend or delete my friend data.
- As a user whose friend does not have the app yet, I want to invite them through WhatsApp.

## Behavior

### Where It Lives

In **Tabung**: a card "Colek teman" ("Ingetin temanmu nabung.") under the total. Tapping opens **Teman**. Also offered once after a deposit: toast "Mantap! Colek teman biar ikut nabung?" with "Colek".

### First Use

1. The first time Teman opens: a short intro ("Colek teman buat ngingetin nabung. Mereka cuma dapat pengingat, bukan isi tabunganmu.") and a **nickname** field prefilled from the profile name. "Lanjut" signs in anonymously and creates the friend code.
2. Notification permission is asked here if not granted yet (same rules as Payday Reminder).
3. No connection: "Perlu internet buat fitur teman. Coba lagi nanti." with "Coba lagi".

### Teman Screen

- **Kode temanmu**: `JT-` + 5 characters (A–Z without I, O; 2–9), with "Salin", "QR" and "Ajak lewat WhatsApp" (share sheet with the invite line and link `jajantenang.app/t/<code>`).
- **Friends list**, sorted by name: avatar letter, nickname, status line ("Dicolek 2 hari lalu", "Belum pernah", "Kamu sudah colek hari ini"), button **Colek** (disabled with "Besok lagi" after today's nudge).
- "+ Tambah teman": type a code, scan a QR, or open an invite link (fills the code). Shows the friend's nickname for confirmation, then "Tambah". Adding is mutual: both see each other.
- Long press or "⋯" on a friend: "Hapus teman" (silent for the other side), "Blokir" (removes and prevents re-adding with this code).
- Bottom: switch "Terima colekan" and link "Hapus data teman".

### Sending a Nudge

"Colek" opens a small sheet with 4 fixed lines (no free text):

1. "Udah nabung hari ini belum? Aku udah, giliran kamu."
2. "Gajian nih! Sisihin dulu sebelum habis, ya."
3. "Tahan checkout dulu, inget targetmu."
4. "Seminggu nabung tiap hari, yuk. Aku temenin."

"Kirim" → toast "Colekan terkirim ke Dinda." Errors: offline ("Belum terkirim, cek internetmu"), limit ("Kamu sudah colek Dinda hari ini. Besok lagi, ya."), friend has nudges off (sent silently, never delivered; the sender is not told).

### Receiving a Nudge

- **Outside the app:** a push notification from Jajan Tenang: title "<nickname> nyolek kamu", body = the chosen line. Android channel "Colekan teman". Tap → Tabung.
- **Inside the app:** a yellow card at the top of Tabung: avatar, "<nickname> nyolek kamu", the line, buttons **Setor sekarang** (Add Deposit, main goal) and **Colek balik** (opens the sheet for that friend). The card shows once per nudge and disappears after either button or "Tutup". Several unread nudges: the newest, with "+2 colekan lain".
- Nudges older than 7 days are not shown.

### Invite Link

`jajantenang.app/t/<code>` opens the app on the add-friend confirmation when installed (Android App Links, iOS Universal Links), otherwise a simple download page that shows no personal data beyond the nickname.

### Settings and Deletion

- "Terima colekan" off: the server drops nudges to this user; friends are not told.
- "Hapus data teman": confirmation, then the server deletes the user, friendships and nudges, the app signs out and clears its local friend cache. The friend code is gone; a new one is made if Teman is opened again.

## Stored Data

- Server: see `docs/architecture/api.md` (users, friendships, nudges). No financial data.
- Device: the Supabase session in the secure store; a cache of the friend list and unread nudges in memory (not in the SQLite database).

## Edge Cases

- Both nudge each other the same day: both are delivered; each can still only nudge once.
- Push token changes (reinstall, new phone): the app updates it on start; old tokens are removed when the push service reports them invalid.
- A friend deleted their data: they disappear from the list on next refresh.
- Time zone: "once a day" uses the sender's local date (Asia/Jakarta by default).

## Out of Scope

- Chat or free-text messages.
- Seeing friends' goals, amounts, progress or streaks; rankings; shared goals or pooled money.
- Contacts import and phone-number discovery.
- Account login and restoring friends on a new phone (later decision).

## Definition of Done

- [ ] Code format, template list and rate-limit rules covered by unit tests (app and server function)
- [ ] Row-level security tested: a user can read only their own row, their friendships and nudges to or from them
- [ ] App tests with a fake backend: first use, add friend by code and link, nudge, limit, receive card, nudges off, remove, block, delete data, offline
- [ ] Push verified on a real Android phone (app closed and open)
- [ ] Privacy policy page drafted
- [ ] No financial data in any request (checked in tests by inspecting request bodies)
- [ ] User-facing text is in Indonesian; glossary and api.md updated
