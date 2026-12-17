import { SQLiteDatabase } from "expo-sqlite";

import type { Buttons } from "@/data/types";
import { runQuery } from "@/utils/repository";

// ButtonSet is deleted automatically when the character deletes by DELETE CASCADE

export async function insertButtonSet(
  db: SQLiteDatabase,
  chid: number,
  buttons: Buttons[],
) {
  const placeholder = buttons.map(() => "(?, ?, ?)").join(", ");
  const prms = buttons.flatMap<number>((b) => [chid, b.bid, b.idx]);
  try {
    await runQuery(
      db,
      `INSERT INTO buttonSet(chid, bid, idx) VALUES ${placeholder}`,
      prms,
      buttons.length,
    );
  } catch (e: unknown) {
    if (e instanceof Error) {
      throw new Error(`insertButtonSet: ${e.message}(chid=${chid})`);
    }
    throw e;
  }
}

export async function updateButtonSet(
  db: SQLiteDatabase,
  chid: number,
  buttons: Buttons[],
) {
  const placeholder = buttons.map(() => "(?, ?, ?)").join(", ");
  const prms = buttons.flatMap((b) => [chid, b.bid, b.idx]);

  try {
    await db.withExclusiveTransactionAsync(async (txn) => {
      await txn.runAsync(`DELETE FROM buttonSet WHERE chid = ?`, chid);
      await runQuery(
        txn,
        `INSERT INTO buttonSet(chid, bid, idx) VALUES ${placeholder}`,
        prms,
        buttons.length,
      );
    });
  } catch (e: unknown) {
    if (e instanceof Error) {
      throw new Error(`updateButtonSet: ${e.message}(chid=${chid})`);
    }
    throw e;
  }
}

export async function fetchButtonSet(
  db: SQLiteDatabase,
  chid: number,
): Promise<Buttons[]> {
  return await db.getAllAsync<Buttons>(
    `SELECT s.bid, b.bName, s.idx
        FROM buttonSet AS s INNER JOIN button AS b ON s.bid=b.bid
        WHERE s.chid = ?
        ORDER BY idx`,
    chid,
  );
}
