import { createTestDB } from "@/test/createTestDB";
import type { SQLiteDatabase } from "expo-sqlite";

import type { Buttons } from "@/data/types";
import { insertButton } from "./button";
import { fetchButtonSet, insertButtonSet, updateButtonSet } from "./buttonSet";
import { insertCharacter } from "./character";

let db: SQLiteDatabase;
const btns: Buttons[] = [
  { bid: 1, bName: "P", idx: 0 },
  { bid: 2, bName: "K", idx: 1 },
];
const defaultInsert = async () => {
  await insertButton(db, btns[0].bName);
  await insertButton(db, btns[1].bName);
  await insertCharacter(db, "Test");
};

beforeEach(() => {
  db = createTestDB();
});

describe("insertButtonSet", () => {
  it("inserts buttonSet", async () => {
    await defaultInsert();
    await insertButtonSet(db, 1, btns);
    expect(await fetchButtonSet(db, 1)).toEqual(btns);
  });

  it("fails when there are no buttons", async () => {
    await insertCharacter(db, "Test");
    await expect(insertButtonSet(db, 1, [])).rejects.toThrow("insertButtonSet");
  });

  it("allows the same button at different indexes in the chid", async () => {
    const b: Buttons[] = [
      { bid: 1, bName: "P", idx: 0 },
      { bid: 1, bName: "P", idx: 1 },
    ];

    await insertButton(db, "P");
    await insertCharacter(db, "Test");
    await insertButtonSet(db, 1, b);

    expect(await fetchButtonSet(db, 1)).toEqual(b);
  });

  it("fails when two buttons have the same index in the chid", async () => {
    const b: Buttons[] = [
      { bid: 1, bName: "P", idx: 0 },
      { bid: 2, bName: "K", idx: 0 },
    ];

    await defaultInsert();
    await expect(insertButtonSet(db, 1, b)).rejects.toThrow("insertButtonSet");
  });

  it("fails when the idx is out of range", async () => {
    const b: Buttons[] = [
      { bid: 1, bName: "P", idx: -1 },
      { bid: 2, bName: "K", idx: 60 },
    ];

    await defaultInsert();
    await expect(insertButtonSet(db, 1, [b[0]])).rejects.toThrow(
      "insertButtonSet",
    );
    await expect(insertButtonSet(db, 1, [b[1]])).rejects.toThrow(
      "insertButtonSet",
    );
  });
});

describe("fetchButtonSet", () => {
  it("returns the inserted buttons in ascending idx order", async () => {
    await defaultInsert();
    await insertButtonSet(db, 1, btns);
    expect(await fetchButtonSet(db, 1)).toEqual(btns);
  });

  it("returns an empty array when the buttonSet with the chid does not exist", async () => {
    expect(await fetchButtonSet(db, 99)).toEqual([]);
  });
});

describe("updateButtonSet", () => {
  it("replaces the old buttonset with the new one", async () => {
    await defaultInsert();
    await insertButtonSet(db, 1, btns);
    await updateButtonSet(db, 1, [btns[0]]);
    expect(await fetchButtonSet(db, 1)).toEqual([btns[0]]);
  });

  it("fails when the chid does not exist", async () => {
    await expect(updateButtonSet(db, 99, btns)).rejects.toThrow(
      "updateButtonSet",
    );
  });
});
