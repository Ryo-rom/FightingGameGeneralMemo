import { createTestDB } from "@/test/createTestDB";
import type { SQLiteDatabase } from "expo-sqlite";
import { deleteTag, fetchTagList, insertTag, updateTag } from "./tag";

let db: SQLiteDatabase;
const tags = [
  { tid: 1, tName: "TAG1", type: 0 },
  { tid: 2, tName: "TAG2", type: 1 },
];

beforeEach(() => {
  db = createTestDB();
});

describe("insertTag", () => {
  it("inserts tag", async () => {
    await insertTag(db, tags[0].tName, tags[0].type);
    await insertTag(db, tags[1].tName, tags[1].type);
    expect(await fetchTagList(db)).toEqual(tags);
  });

  it("only allow 0 or 1 for 'type'", async () => {
    await expect(insertTag(db, "NG", 2)).rejects.toThrow("insertTag");
  });

  it("fails when inserting duplicate tName", async () => {
    await insertTag(db, tags[0].tName, tags[0].type);
    await expect(insertTag(db, tags[0].tName, 1)).rejects.toThrow("insertTag");
  });
});

describe("fetchTagList", () => {
  it("returns when there are no tag inserted", async () => {
    expect(await fetchTagList(db)).toEqual([]);
  });

  it("returns tags inserted", async () => {
    await insertTag(db, tags[0].tName, tags[0].type);
    await insertTag(db, tags[1].tName, tags[1].type);
    expect(await fetchTagList(db)).toEqual(tags);
  });
});

describe("updateTag", () => {
  it("renames tag", async () => {
    await insertTag(db, tags[0].tName, tags[0].type);
    await updateTag(db, "NEW", 1);
    expect(await fetchTagList(db)).toEqual([{ tid: 1, tName: "NEW", type: 0 }]);
  });

  it("fails when the tid does not exist", async () => {
    await expect(updateTag(db, "NG", 99)).rejects.toThrow("updateTag");
  });
});

describe("deleteTag", () => {
  it("deletes tag", async () => {
    await insertTag(db, tags[0].tName, tags[0].type);
    await insertTag(db, tags[1].tName, tags[1].type);
    await deleteTag(db, 1);
    expect(await fetchTagList(db)).toEqual([tags[1]]);
  });

  it("fails when the tid does not exist", async () => {
    await expect(deleteTag(db, 99)).rejects.toThrow("deleteTag");
  });
});
