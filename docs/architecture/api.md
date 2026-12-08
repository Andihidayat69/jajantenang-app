# API

The interface between the app and a backend. The Next version is local-first (decision 0002). The only backend is the small Friend Nudge service (decision 0010, draft); everything else has no endpoints.

## Friend Nudge Backend (draft, decision 0010)

Supabase project (region Singapore). Spec: `docs/specs/friend-nudge.md`. No financial data is ever sent or stored.

### Auth

Anonymous sign-in per install (`supabase.auth.signInAnonymously()`); the session lives in the secure store. Every table uses row-level security keyed on `auth.uid()`.

### Tables

| Table | Columns | Row-level security |
|---|---|---|
| `nudge_users` | `id` (uuid, = auth uid), `nickname` (text, 1–20 chars), `friend_code` (text, unique, `JT-XXXXX`), `push_token` (text), `accepts_nudges` (bool, default true), `created_at`, `last_seen_at` | Read and update own row; other users' rows only through the functions below |
| `friendships` | `user_a`, `user_b` (uuid, `user_a < user_b`), `created_at`, `blocked_by` (uuid, nullable) | Read rows that include the user; write only through functions |
| `nudges` | `id`, `from_user`, `to_user`, `template` (smallint 1–4), `sent_on` (date, sender local), `created_at`, `read_at` | Read rows sent to or by the user; insert only through `send_nudge` |

Unique index on `nudges (from_user, to_user, sent_on)` enforces one nudge per friend per day.

### Functions (Supabase Edge Functions or Postgres RPC)

| Name | Input | Does |
|---|---|---|
| `register` | `nickname`, `push_token` | Creates or updates the caller's `nudge_users` row and friend code |
| `preview_code` | `friend_code` | Returns the nickname for confirmation (nothing else) |
| `add_friend` | `friend_code` | Creates the friendship unless blocked; mutual |
| `remove_friend` | `friend_id`, `block` (bool) | Deletes the friendship, or marks it blocked |
| `send_nudge` | `friend_id`, `template`, `local_date` | Checks friendship, blocks, daily limits (1 per friend, 20 total); stores the nudge; sends the push through the Expo push service when the friend accepts nudges |
| `list_friends` | — | Friends with nickname and last nudge date each way |
| `unread_nudges` | — | Nudges to the caller from the last 7 days, not yet read |
| `mark_read` | `nudge_ids` | Sets `read_at` |
| `delete_me` | — | Deletes the caller's user, friendships and nudges |

Push payload: title "<nickname> nyolek kamu", body = template text, data `{ "type": "nudge", "nudgeId": "…" }`. Templates live in the app and in the function, keyed by number.

### Keys and Environments

- The app uses the project URL and the public anon key (safe to ship; access is limited by row-level security). The service role key and Expo push access token live only in the server function's secrets, never in the repo.
- Separate projects for development/testing and production.
