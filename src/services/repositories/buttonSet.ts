import { SQLiteDatabase } from "expo-sqlite";

import type { Buttons } from "@/data/types";
import { countRows, runQuery } from "@/utils/repository";

export async function insertButtonSet(
  db: SQLiteDatabase,
  chid: number,
  buttons: Buttons[],
) {
  const placeholder = buttons.map(() => "(?, ?, ?)").join(", ");
  const prms = buttons.flatMap<number>((b) => [chid, b.bid, b.idx]);
  try {
    await db.withExclusiveTransactionAsync(async (txn) => {
      await runQuery(
        txn,
        `INSERT INTO buttonSet(chid, bid, idx) VALUES ${placeholder}`,
        prms,
        buttons.length,
      );
    });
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

export async function deleteButtonSetByChid(db: SQLiteDatabase, chid: number) {
  const rows: number = await countRows(
    db,
    `SELECT COUNT(*) FROM buttonSet WHERE chid = ?`,
    [chid],
  );

  if (!rows) {
    // There is no row  to delete
    return;
  }

  try {
    await runQuery(db, `DELETE FROM buttonSet WHERE chid = ?`, [chid], rows);
  } catch (e: unknown) {
    if (e instanceof Error) {
      throw new Error(`deleteButtonSetByChid: ${e.message}(chid=${chid})`);
    }
    throw e;
  }
}

export async function deleteButtonSetByBid(db: SQLiteDatabase, bid: number) {
  const rows: number = await countRows(
    db,
    `SELECT COUNT(*) FROM buttonSet WHERE bid=?`,
    [bid],
  );
  if (!rows) {
    // There is no row to delete
    return;
  }
  try {
    await runQuery(db, `DELETE FROM buttonSet WHERE bid = ?`, [bid], rows);
  } catch (e: unknown) {
    if (e instanceof Error) {
      throw new Error(`deleteButtonSetByBid: ${e.message}(bid=${bid})`);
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
