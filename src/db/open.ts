import { drizzle } from "drizzle-orm/expo-sqlite";
import { migrate } from "drizzle-orm/expo-sqlite/migrator";
import { openDatabaseAsync } from "expo-sqlite";

import { getOrCreateDatabaseKey } from "./encryption-key";
import migrations from "./migrations/migrations";
import type { EntryStore } from "./entry-store";
import type { PauseStore } from "./pause-store";
import type { SavingStore } from "./saving-store";
import type { ProfileStore } from "./profile-store";
import * as schema from "./schema";
import { createSqliteEntryStore } from "./sqlite-entry-store";
import { createSqlitePauseStore } from "./sqlite-pause-store";
import { createSqliteSavingStore } from "./sqlite-saving-store";
import { createSqliteProfileStore } from "./sqlite-profile-store";

const DATABASE_NAME = "jajantenang.db";

export type AppStores = { profile: ProfileStore; entries: EntryStore; pauses: PauseStore; saving: SavingStore };

/** Opens the encrypted database, runs pending migrations, and returns the stores. */
export async function openAppStores(): Promise<AppStores> {
  const key = await getOrCreateDatabaseKey();
  const sqlite = await openDatabaseAsync(DATABASE_NAME);
  // The key must be set before any other statement (SQLCipher). Hex only, so no quoting issues.
  await sqlite.execAsync(`PRAGMA key = '${key}';`);
  await sqlite.execAsync("PRAGMA foreign_keys = ON;");
  const db = drizzle(sqlite, { schema });
  await migrate(db, migrations);
  return {
    profile: createSqliteProfileStore(db),
    entries: createSqliteEntryStore(db),
    pauses: createSqlitePauseStore(db),
    saving: createSqliteSavingStore(db),
  };
}
