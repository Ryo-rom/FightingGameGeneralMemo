import { createTestDB } from "@/test/createTestDB";
import type { SQLiteDatabase } from "expo-sqlite";
import { insertCharacter } from "./character";
import { deleteComboByCoid, insertCombo, updateCombo } from "./combo";

let db: SQLiteDatabase;
const cName = "Test";
const cmb = "P_K_PP_KK";
const sql = "SELECT coid, combo, chid FROM combo WHERE chid = ? ORDER BY coid";
beforeEach(() => {
  db = createTestDB();
});

describe("insertCombo", () => {
  it("inserts combo", async () => {
    await insertCharacter(db, cName);
    await insertCombo(db, cmb, 1);
    expect(await db.getAllAsync(sql, 1)).toEqual([
      { coid: 1, combo: cmb, chid: 1 },
    ]);
  });

  it("fails when the chid does not exist", async () => {
    await expect(insertCombo(db, cmb, 99)).rejects.toThrow("insertCombo");
  });

  it("fails when inserting duplicate combo for the same character", async () => {
    await insertCharacter(db, cName);
    await insertCombo(db, cmb, 1);
    await expect(insertCombo(db, cmb, 1)).rejects.toThrow("insertCombo");
  });
});

describe("updateCombo", () => {
  it("updates combo", async () => {
    const newCmb = "PPPPPPPP";
    await insertCharacter(db, cName);
    await insertCombo(db, cmb, 1);
    await updateCombo(db, newCmb, 1);
    expect(await db.getAllAsync(sql, 1)).toEqual([
      { coid: 1, combo: newCmb, chid: 1 },
    ]);
  });

  it("fails when the coid does not exist", async () => {
    await expect(updateCombo(db, cmb, 1)).rejects.toThrow("updateCombo");
  });
});

describe("deleteComboByCoid", () => {
  it("deletes combos by coid", async () => {
    await insertCharacter(db, cName);
    await insertCombo(db, cmb, 1);
    await insertCombo(db, "K_K", 1);
    await deleteComboByCoid(db, 2);
    expect(await db.getAllAsync(sql, 1)).toEqual([
      { coid: 1, combo: cmb, chid: 1 },
    ]);
  });

  it("fails when the coid does not exist", async () => {
    await expect(deleteComboByCoid(db, 99)).rejects.toThrow(
      "deleteComboByCoid",
    );
  });
});
