# 0010: A Small Backend for Friend Nudges Only

- Status: proposed
- Date: 2026-12-08
- Changes: `0002-local-first-no-backend.md` (for friend nudges only; everything else stays local)

## Context

The product owner wants users to remind friends to save ("Colek teman"), shown as a notification from Jajan Tenang on the friend's phone, even when the app is closed (`docs/specs/friend-nudge.md`).

A phone cannot make a notification appear on another phone by itself. The local notifications the app already uses are scheduled by the same phone. A nudge needs a server that knows who is friends with whom and where to deliver the push.

Decision 0002 says the Next version has no backend and sends no user data over the network, and the product definition lists "saving challenges with friends" as never in the product. A nudge is not a challenge: nothing is compared, ranked or pooled, and no money data is involved.

Options considered:

1. **Share through chat apps only** (WhatsApp share sheet and a link). No server, but the reminder arrives as a chat message, not from Jajan Tenang, and the app cannot show nudges it was not opened with.
2. **Full accounts with email or phone login.** Enables recovery and sync of everything, but much more personal data, a login flow, and it drags all financial data toward the server question.
3. **A minimal backend for nudges only**, with anonymous device accounts: a nickname, a friend code, friendships, nudges and a push token. No financial data, no email, no phone number.

## Decision

Option 3.

- **Provider:** Supabase (managed Postgres with row-level security, anonymous sign-in and server functions), project region closest to Indonesia (Singapore). Push delivery through the Expo push service, which forwards to Firebase Cloud Messaging and Apple Push Notification service.
- **Identity:** anonymous sign-in per install. The session is kept in the device's secure store. No email, phone number or password.
- **Data on the server** (and nothing else): nickname, friend code, push token, nudge settings; friendships; nudges (sender, receiver, template number, time). The schema is in `docs/architecture/api.md`.
- **Never on the server:** amounts, balances, goals, entries, pauses, mission results, habit type, photos.
- **Messages are fixed templates.** No free text, so there is nothing to moderate and no way to send abuse through the app.
- **Rate limits on the server:** at most 1 nudge per sender per friend per day, and 20 per sender per day.
- **Deletion:** "Hapus data teman" deletes the user's row, friendships and nudges on the server and signs out. Uninstalling leaves an inactive row that is deleted after 180 days without activity.
- A privacy policy page is required before release. It must describe exactly this data and match Indonesian personal data protection law (UU PDP).
- The app keeps working fully offline. Friend features show "Perlu internet" when there is no connection; nothing else depends on the server.

## Consequences

- Easier: real in-app nudges and a friend list, without accounts or any financial data leaving the phone.
- Easier: the same backend can later carry account sign-in or backup, through new decisions.
- Harder: a server to run, secure and pay for (free tiers fit the start), secrets for the project (never committed), and a privacy policy.
- Harder: tests need a fake backend; end-to-end tests run against a separate test project.
- Lost on uninstall or a new phone: the friend code and friends (financial data was never on the server, so nothing else changes). Linking to a real account is a later decision.
- CLAUDE.md, the architecture document and the product definition state this one exception to "no user data over the network".
