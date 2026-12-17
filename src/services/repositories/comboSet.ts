import { runQuery } from "@/utils/repository";
import { SQLiteDatabase } from "expo-sqlite";

import type { Tags } from "@/data/types";

export async function insertComboSet(
  db: SQLiteDatabase,
  coid: number,
  tid: number,
  value: number,
) {
  try {
    await runQuery(
      db,
      `INSERT INTO comboSet(coid, tid, value) VALUES (?, ?, ?)`,
      [coid, tid, value],
    );
  } catch (e: unknown) {
    if (e instanceof Error) {
      throw new Error(`insertComboSet: ${e.message}(coid=${coid}, tid=${tid})`);
    }
    throw e;
  }
}

export async function updateComboSet(
  db: SQLiteDatabase,
  coid: number,
  tid: number,
  newVal: number,
) {
  try {
    await runQuery(db, `UPDATE comboSet SET value=? WHERE coid=? AND tid=?`, [
      newVal,
      coid,
      tid,
    ]);
  } catch (e: unknown) {
    if (e instanceof Error) {
      throw new Error(
        `updateComboSet: ${e.message}(coid=${coid}, tid=${tid}, newValue=${newVal})`,
      );
    }
    throw e;
  }
}

export async function deleteComboSet(
  db: SQLiteDatabase,
  coid: number,
  tid: number,
) {
  try {
    await runQuery(db, "DELETE FROM comboSet WHERE coid=? AND tid=?", [
      coid,
      tid,
    ]);
  } catch (e: unknown) {
    if (e instanceof Error) {
      throw new Error(`deleteComboSet: ${e.message}(coid=${coid}, tid=${tid})`);
    }
    throw e;
  }
}

export async function fetchComboSetByCoid(
  db: SQLiteDatabase,
  coid: number,
): Promise<Tags[]> {
  return await db.getAllAsync<Tags>(
    `SELECT c.tid, c.coid, t.tName, t.type, c.value 
     FROM comboSet AS c INNER JOIN tag AS t ON c.tid=t.tid
     WHERE coid = ?
     ORDER BY c.tid`,
    [coid],
  );
}

/**
 *
 * @param db
 * @param tid
 * @param value
 * @returns coid[]
 */
export async function fetchComboSetByTidChid(
  db: SQLiteDatabase,
  tid: number,
  chid: number,
  value?: number,
): Promise<number[]> {
  const checkValue = value != null ? "AND value = ?" : "";
  const sql = `
    SELECT cs.coid
    FROM comboSet AS cs
    WHERE tid = ?
    ${checkValue}
    AND cs.coid IN (
      SELECT coid
      FROM combo
      WHERE chid = ?)
    ORDER BY coid`;

  const prm = value != null ? [tid, value, chid] : [tid, chid];

  return (await db.getAllAsync<{ coid: number }>(sql, prm)).map((v) => v.coid);
}
