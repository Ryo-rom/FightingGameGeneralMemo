import { SQLiteDatabase } from "expo-sqlite";
import { insertDefaultButton } from "./insertDefaultButton";
import { INSERT_MOCK } from "./mockSeed";
import { INIT_DB } from "./scheme";
const DB_VERSION = 1;

const MIGRATIONS: ((db: SQLiteDatabase) => Promise<void>)[] = [
  // v0 -> v1
  async (db) => {
    await db.execAsync(INIT_DB);
    await insertDefaultButton(db);
  },
];

export async function initializeDB(db: SQLiteDatabase) {
  await db.execAsync(`PRAGMA foreign_keys = ON`);
  const row = await db.getFirstAsync<{ user_version: number }>(
    "PRAGMA user_version",
  );
  let current = row?.user_version ?? 0;

  for (let v = current; v < DB_VERSION; v++) {
    await MIGRATIONS[v](db);
    await db.execAsync(`PRAGMA user_version = ${v + 1}`);
  }

  if (__DEV__) await db.execAsync(INSERT_MOCK);
}
