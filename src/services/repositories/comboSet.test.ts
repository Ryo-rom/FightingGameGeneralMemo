import { createTestDB } from "@/test/createTestDB";
import type { SQLiteDatabase } from "expo-sqlite";

import { insertCharacter } from "./character";
import { insertCombo } from "./combo";
import {
  deleteComboSet,
  fetchComboSetByCoid,
  fetchComboSetByTidChid,
  insertComboSet,
  updateComboSet,
} from "./comboSet";
import { insertTag } from "./tag";

let db: SQLiteDatabase;

const ch = [
  { cName: "Test1", chid: 1 },
  { cName: "Test2", chid: 2 },
];
const cmb = [
  { coid: 1, combo: "KK_PP", chid: 1 },
  { coid: 2, combo: "K_P", chid: 2 },
];
const tg = [
  { tid: 1, tName: "TAG1", type: 0 },
  { tid: 2, tName: "TAG2", type: 1 },
];

beforeEach(() => {
  db = createTestDB();
});

describe("insertComboSet", () => {
  it("inserts a comboSet", async () => {
    await insertCharacter(db, ch[0].cName);
    await insertCombo(db, cmb[0].combo, ch[0].chid);
    await insertTag(db, tg[0].tName, tg[0].type);
    await insertTag(db, tg[1].tName, tg[1].type);
    await insertComboSet(db, cmb[0].coid, tg[0].tid, 1);
    await insertComboSet(db, cmb[0].coid, tg[1].tid, 5);

    const sql = "SELECT coid, tid, value FROM comboSet ORDER BY coid, tid";
    expect(await db.getAllAsync(sql)).toEqual([
      { coid: cmb[0].coid, tid: tg[0].tid, value: 1 },
      { coid: cmb[0].coid, tid: tg[1].tid, value: 5 },
    ]);
  });

  it("fails when the coid does not exist", async () => {
    await insertTag(db, tg[0].tName, tg[0].type);
    await expect(insertComboSet(db, 99, tg[0].tid, 1)).rejects.toThrow(
      "insertComboSet",
    );
  });

  it("fails when the tid does not exist", async () => {
    await insertCharacter(db, ch[0].cName);
    await insertCombo(db, cmb[0].combo, ch[0].chid);
    await expect(insertComboSet(db, cmb[0].coid, 99, 1)).rejects.toThrow(
      "insertComboSet",
    );
  });

  it("fails when inserting value do not match the type", async () => {
    await insertCharacter(db, "Test");
    await insertCombo(db, "KK_PP", 1);
    await insertTag(db, "type0", 0);
    await insertTag(db, "type1", 1);

    await expect(insertComboSet(db, 1, 1, 2)).rejects.toThrow("insertComboSet");
  });
});

describe("updateComboSet", () => {
  it("replace new value with old one", async () => {
    await insertCharacter(db, "Test");
    await insertCombo(db, "PP_KK", 1);
    await insertTag(db, "TAG1", 1);
    await insertComboSet(db, 1, 1, 5);
    await updateComboSet(db, 1, 1, 3);

    const sql = "SELECT coid, tid, value FROM comboSet ORDER BY coid, tid";
    expect(await db.getAllAsync(sql)).toEqual([{ coid: 1, tid: 1, value: 3 }]);
  });
});

describe("deleteComboSet", () => {
  it("deletes comboSet by coid and tid", async () => {
    await insertCharacter(db, "Test");
    await insertCombo(db, "PP_KK", 1);
    await insertTag(db, "TAG1", 0);
    await insertComboSet(db, 1, 1, 1);
    await deleteComboSet(db, 1, 1);
    const sql = "SELECT coid, tid, value FROM comboSet";
    expect(await db.getAllAsync(sql)).toEqual([]);
  });
});

describe("fetchComboSetByCoid", () => {
  it("returns an empty array when there are no combosets with the coid", async () => {
    expect(await fetchComboSetByCoid(db, 99)).toEqual([]);
  });

  it("returns tags with the coid in ascending tid order", async () => {
    await insertCharacter(db, "Test");
    await insertCombo(db, "PP_KK", 1);
    await insertTag(db, "TAG1", 1);
    await insertTag(db, "TAG2", 1);
    await insertComboSet(db, 1, 1, 1);
    await insertComboSet(db, 1, 2, 3);
    expect(await fetchComboSetByCoid(db, 1)).toEqual([
      { tid: 1, coid: 1, tName: "TAG1", type: 1, value: 1 },
      { tid: 2, coid: 1, tName: "TAG2", type: 1, value: 3 },
    ]);
  });
});

describe("fetchComboSetByTidChid", () => {
  it("returns an empty array when there are no comboset with the tid or chid", async () => {
    expect(await fetchComboSetByTidChid(db, 99, 99, 99)).toEqual([]);
  });

  it("returns coid with the value", async () => {
    await insertCharacter(db, "Test");
    await insertCombo(db, "PP_KK", 1);
    await insertCombo(db, "PP_KK_KKPP", 1);
    await insertTag(db, "TAG1", 1);
    await insertTag(db, "TAG2", 1);
    await insertComboSet(db, 1, 1, 1);
    await insertComboSet(db, 1, 2, 2);
    await insertComboSet(db, 2, 1, 1);
    await insertComboSet(db, 2, 2, 5);

    expect(await fetchComboSetByTidChid(db, 1, 1, 1)).toEqual([1, 2]);
  });

  it("returns coid regardless value", async () => {
    await insertCharacter(db, "Test");
    await insertCombo(db, "PP_KK", 1);
    await insertCombo(db, "PP_KK_KKPP", 1);
    await insertTag(db, "TAG1", 1);
    await insertTag(db, "TAG2", 1);
    await insertComboSet(db, 1, 1, 1);
    await insertComboSet(db, 1, 2, 2);
    await insertComboSet(db, 2, 1, 1);
    await insertComboSet(db, 2, 2, 5);

    expect(await fetchComboSetByTidChid(db, 2, 1)).toEqual([1, 2]);
  });
});
