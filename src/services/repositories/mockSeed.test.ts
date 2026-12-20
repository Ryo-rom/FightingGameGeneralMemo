import { createTestDB } from "@/test/createTestDB";
import type { SQLiteDatabase } from "expo-sqlite";
import { INSERT_MOCK } from "./mockSeed";

let db: SQLiteDatabase;

beforeEach(async () => {
  db = createTestDB();
  await db.execAsync(INSERT_MOCK);
});

describe("INSERT_MOCK", () => {
  it("inserts character mock", async () => {
    expect(await db.getAllAsync(`SELECT chid, cName FROM character`)).toEqual([
      { chid: 1, cName: "Taro" },
      { chid: 2, cName: "Jiro" },
      { chid: 3, cName: "Saburo" },
      { chid: 4, cName: "Shiro" },
      { chid: 5, cName: "Goro" },
      { chid: 6, cName: "Rokuro" },
      { chid: 7, cName: "ABCDEFGHIJKLMNOPQRSTUVWXYZ" },
      { chid: 8, cName: "あいうえおかきくけこさしすせそたちつてと" },
    ]);
  });

  it("inserts combo", async () => {
    expect(await db.getAllAsync("SELECT coid, combo, chid FROM combo")).toEqual(
      [
        { coid: 1, combo: "P_123K_456P", chid: 1 },
        { coid: 2, combo: "PPP_KKK_PPP", chid: 1 },
        { coid: 3, combo: "KK_PP_KP", chid: 1 },
        { coid: 4, combo: "PPPPP_KKKKK_P_P_P_K_K_K_P", chid: 1 },
        { coid: 5, combo: "K_KK_KKK_KKKK", chid: 2 },
        { coid: 6, combo: "P_PP_PPP_PPPP", chid: 2 },
        { coid: 7, combo: "K_P_KK_PP_KK_PPP", chid: 3 },
      ],
    );
  });

  it("inserts tag", async () => {
    expect(await db.getAllAsync("SELECT tid, tName, type FROM tag")).toEqual([
      { tid: 1, tName: "ゲージ", type: 1 },
      { tid: 2, tName: "SP", type: 1 },
      { tid: 3, tName: "BOOL", type: 0 },
      { tid: 4, tName: "damage", type: 1 },
    ]);
  });

  it("inserts comboSet", async () => {
    expect(
      await db.getAllAsync("SELECT coid, tid, value FROM comboSet"),
    ).toEqual([
      { coid: 1, tid: 1, value: 0 },
      { coid: 1, tid: 2, value: 0 },
      { coid: 1, tid: 3, value: 1 },
      { coid: 1, tid: 4, value: 4500 },
      { coid: 2, tid: 4, value: 1000 },
    ]);
  });
});
