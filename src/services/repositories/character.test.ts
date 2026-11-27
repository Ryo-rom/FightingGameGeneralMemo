import { createTestDB } from "@/test/createTestDB";
import type { SQLiteDatabase } from "expo-sqlite";
import {
  deleteCharacter,
  fetchCharacterList,
  insertCharacter,
  updateCharacter,
} from "./character";

let db: SQLiteDatabase;

beforeEach(() => {
  db = createTestDB();
});

describe("InsertCharacter", () => {
  it("Inserted character can be fetched", async () => {
    await insertCharacter(db, "Taro");
    expect(await fetchCharacterList(db)).toEqual([{ chid: 1, cName: "Taro" }]);
  });

  it("fails on duplicate name due to UNIQUE constraint", async () => {
    await insertCharacter(db, "Taro");
    await expect(insertCharacter(db, "Taro")).rejects.toThrow(
      "insertCharacter",
    );
  });
});

describe("fetchCharacterList", () => {
  it("returns an empty array when there are no characters", async () => {
    expect(await fetchCharacterList(db)).toEqual([]);
  });

  it("returns characters in descending chid order", async () => {
    await insertCharacter(db, "A");
    await insertCharacter(db, "B");
    expect(await fetchCharacterList(db)).toEqual([
      { chid: 2, cName: "B" },
      { chid: 1, cName: "A" },
    ]);
  });
});

describe("updateCharacter", () => {
  it("renames a character", async () => {
    await insertCharacter(db, "Taro");
    const [ch] = await fetchCharacterList(db);
    await updateCharacter(db, ch, "Jiro");
    expect(await fetchCharacterList(db)).toEqual([{ chid: 1, cName: "Jiro" }]);
  });

  it("throws when the chid does not exist", async () => {
    await expect(
      updateCharacter(db, { chid: 999, cName: "X" }, "Y"),
    ).rejects.toThrow("updateCharacter");
  });
});

describe("deleteCharacter", () => {
  it("deletes a character that has no related data", async () => {
    await insertCharacter(db, "Taro");
    const [ch] = await fetchCharacterList(db);
    await deleteCharacter(db, ch);
    expect(await fetchCharacterList(db)).toEqual([]);
  });

  it("throws when the character does not exist", async () => {
    await expect(
      deleteCharacter(db, { chid: 999, cName: "X" }),
    ).rejects.toThrow("deleteCharacter");
  });

  it("also deletes related button sets and combos", async () => {
    await insertCharacter(db, "Taro");
    const [ch] = await fetchCharacterList(db);
    await db.runAsync("INSERT INTO button(bName) VALUES ('P')");
    await db.runAsync(
      `INSERT INTO buttonSet(chid, bid, idx) VALUES (?, 1, 0)`,
      ch.chid,
    );
    await db.runAsync(
      `INSERT INTO combo(combo, chid) VALUES ('P_K', ?)`,
      ch.chid,
    );

    await deleteCharacter(db, ch);

    expect(
      await db.getAllAsync(`SELECT * FROM buttonSet WHERE chid = ?`, ch.chid),
    ).toEqual([]);
    expect(
      await db.getAllAsync(`SELECT * FROM combo WHERE chid = ?`, ch.chid),
    ).toEqual([]);
  });
});
