import { createTestDB } from "@/test/createTestDB";
import type { SQLiteDatabase } from "expo-sqlite";
import {
  deleteButton,
  fetchButtonList,
  insertButton,
  updateButton,
} from "./button";
import { insertButtonSet } from "./buttonSet";
import { insertCharacter } from "./character";
import { insertPreset } from "./presets";

let db: SQLiteDatabase;

beforeEach(() => {
  db = createTestDB();
});

describe("insertButton", () => {
  it("inserted button can be fetch", async () => {
    await insertButton(db, "P");
    expect(await fetchButtonList(db)).toEqual([{ bid: 1, bName: "P" }]);
  });

  it("fails to insert duplicate name due to UNIQUE constraint", async () => {
    await insertButton(db, "P");
    await expect(insertButton(db, "P")).rejects.toThrow("insertButton");
  });
});

describe("fetchButtonList", () => {
  it("returns an empty array when there are no buttons", async () => {
    expect(await fetchButtonList(db)).toEqual([]);
  });

  it("returns buttons in ascending bid order", async () => {
    await insertButton(db, "P");
    await insertButton(db, "K");
    await insertButton(db, "PK");
    expect(await fetchButtonList(db)).toEqual([
      { bid: 1, bName: "P" },
      { bid: 2, bName: "K" },
      { bid: 3, bName: "PK" },
    ]);
  });
});

describe("updateButton", () => {
  it("renames a button", async () => {
    await insertButton(db, "P");
    await updateButton(db, 1, "K");
    expect(await fetchButtonList(db)).toEqual([{ bid: 1, bName: "K" }]);
  });

  it("throws when the bid does not exist", async () => {
    await expect(updateButton(db, 999, "P")).rejects.toThrow("updateButton");
  });
});

describe("deleteButton", () => {
  it("deletes a button that has no related data", async () => {
    await insertButton(db, "P");
    await deleteButton(db, 1, "P");
    expect(await fetchButtonList(db)).toEqual([]);
  });

  it("throws when the button does not exist", async () => {
    await expect(deleteButton(db, 999, "P")).rejects.toThrow("deleteButton");
  });

  it("also deletes related buttonsets and buttonPresets", async () => {
    await insertButton(db, "P");
    await insertCharacter(db, "Taro");
    await insertButtonSet(db, 1, [{ bid: 1, bName: "P", idx: 0 }]);
    await insertPreset(db, "Test", [{ bid: 1, bName: "P", idx: 0 }]);

    await deleteButton(db, 1, "P");

    expect(await fetchButtonList(db)).toEqual([]);
    expect(
      await db.getAllAsync("SELECT * FROM buttonSet WHERE bid = ?", [1]),
    ).toEqual([]);
    expect(
      await db.getAllAsync("SELECT * FROM buttonPreset WHERE bid = ?", [1]),
    ).toEqual([]);
  });
});
