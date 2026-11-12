# Architecture

The current state of the system: what it is built with and how data moves. Why each choice was made is recorded in `docs/decisions/`.

## Platforms

Android and iOS. The app must install and run on both.

## Stack

| Layer | Choice | Decision |
|---|---|---|
| Mobile framework | Expo (React Native), TypeScript, development builds (not Expo Go) | 0001 |
| Motion | React Native Reanimated; Lottie or Rive later for full character animation | 0001 |
| Notifications | `expo-notifications` (local, scheduled on the device) | 0001 |
| Backend | None in the Next version (local-first) | 0002 |
| Data storage | SQLite (`expo-sqlite`) encrypted with SQLCipher, Drizzle ORM | 0003 |
| Encryption key | `expo-secure-store` (Keychain / Keystore) | 0003 |
| Tests | Jest + React Native Testing Library; Maestro for end-to-end | 0004 |

## Data Flow

Everything happens on the device; the app sends no user data over the network.

1. Screens call feature logic (plain TypeScript, no UI imports).
2. Feature logic reads and writes the encrypted SQLite database through Drizzle.
3. Reminders (such as the Payday Reminder) are scheduled as local notifications on the device.

## Configuration

- Expo SDK 58 (React Native 0.88), Expo Router, TypeScript strict.
- `app.json`: `expo-sqlite` plugin with `useSQLCipher: true`; `expo-secure-store` and `expo-notifications` plugins.
- `babel.config.js` and `metro.config.js` bundle Drizzle's `.sql` migration files into the app; `drizzle.config.ts` points Drizzle Kit at `src/db/`.

Folder structure and commands are listed in `CLAUDE.md`.
