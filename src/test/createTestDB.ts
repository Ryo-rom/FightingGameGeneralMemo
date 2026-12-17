import { INIT_DB } from "@/services/repositories/scheme";
import Database from "better-sqlite3";
import type { SQLiteDatabase } from "expo-sqlite";

const flat = (p: unknown[]) =>
  p.length === 1 && Array.isArray(p[0]) ? p[0] : p;

export function createTestDB(): SQLiteDatabase {
  const raw = new Database(":memory:");
  raw.exec("PRAGMA foreign_keys = ON");
  raw.exec(INIT_DB);

  const db = {
    runAsync: async (sql: string, ...p: unknown[]) => {
      const r = raw.prepare(sql).run(...flat(p));
      return { changes: r.changes, lastInertRowId: Number(r.lastInsertRowid) };
    },

    getFirstAsync: async (sql: string, ...p: unknown[]) =>
      raw.prepare(sql).get(...flat(p)) ?? null,
    getAllAsync: async (sql: string, ...p: unknown[]) =>
      raw.prepare(sql).all(...flat(p)),
    execAsync: async (sql: string) => {
      raw.exec(sql);
    },
    withExclusiveTransactionAsync: async (
      fn: (txn: unknown) => Promise<void>,
    ) => {
      raw.exec("BEGIN");
      try {
        await fn(db);
        raw.exec("COMMIT");
      } catch (e) {
        raw.exec("ROLLBACK");
        throw e;
      }
    },
  };

  return db as unknown as SQLiteDatabase;
}
