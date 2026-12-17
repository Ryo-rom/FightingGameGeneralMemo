import { runQuery } from "@/utils/repository";
import { SQLiteDatabase } from "expo-sqlite";

export async function insertCombo(
  db: SQLiteDatabase,
  cmb: string,
  chid: number,
) {
  try {
    await runQuery(db, `INSERT INTO combo(combo, chid) VALUES (?, ?)`, [
      cmb,
      chid,
    ]);
  } catch (e: unknown) {
    if (e instanceof Error) {
      throw new Error(`insertCombo: ${e.message}(combo=${cmb}, chid=${chid})`);
    }
    throw e;
  }
}

export async function updateCombo(
  db: SQLiteDatabase,
  cmb: string,
  coid: number,
) {
  try {
    await runQuery(db, `UPDATE combo SET combo = ? WHERE coid = ?`, [
      cmb,
      coid,
    ]);
  } catch (e: unknown) {
    if (e instanceof Error) {
      throw new Error(`updateCombo: ${e.message}(coid = ${coid})`);
    }
    throw e;
  }
}

export async function deleteComboByCoid(db: SQLiteDatabase, coid: number) {
  try {
    await runQuery(db, `DELETE FROM combo WHERE coid = ?`, [coid]);
  } catch (e: unknown) {
    if (e instanceof Error) {
      throw new Error(`deleteComboByCoid: ${e.message}(coid=${coid})`);
    }
    throw e;
  }
}
