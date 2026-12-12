import type { Buttons } from "@/data/types";
import { createTestDB } from "@/test/createTestDB";
import type { SQLiteDatabase } from "expo-sqlite";
import { insertButton } from "./button";
import {
  deletePresetByPid,
  fetchPresetButtons,
  fetchPresetNameList,
  insertPreset,
  updatePresetButtons,
  updatePresetName,
} from "./presets";

let db: SQLiteDatabase;

const btns: Buttons[] = [
  { bid: 1, bName: "P", idx: 0 },
  { bid: 2, bName: "K", idx: 1 },
];

const insertDefaultPreset = async () => {
  await insertButton(db, "P");
  await insertButton(db, "K");
  await insertPreset(db, "Test", btns);
};

beforeEach(() => {
  db = createTestDB();
});

describe("insertPreset", () => {
  it("inserts a preset", async () => {
    await insertDefaultPreset();

    expect(await fetchPresetNameList(db)).toEqual([{ pid: 1, pName: "Test" }]);
    expect(await fetchPresetButtons(db, 1)).toEqual(btns);
  });

  it("allows the same button at different indexes in one preset", async () => {
    const b: Buttons[] = [
      { bid: 1, bName: "P", idx: 0 },
      { bid: 1, bName: "P", idx: 1 },
    ];
    await insertButton(db, "P");
    await insertPreset(db, "Test", b);

    expect(await fetchPresetNameList(db)).toEqual([{ pid: 1, pName: "Test" }]);
    expect(await fetchPresetButtons(db, 1)).toEqual(b);
  });

  it("fails when the preset with no buttons", async () => {
    await expect(insertPreset(db, "Test", [])).rejects.toThrow("insertPreset");
  });

  it("fails when two buttons have the same index in one preset", async () => {
    const b: Buttons[] = [
      { bid: 1, bName: "P", idx: 0 },
      { bid: 1, bName: "P", idx: 0 },
    ];
    await insertButton(db, "P");
    await expect(insertPreset(db, "Test", b)).rejects.toThrow("insertPreset");
  });

  it("fails when the button does not exist", async () => {
    const b: Buttons[] = [{ bid: 99, bName: "X", idx: 0 }];
    await expect(insertPreset(db, "Test", b)).rejects.toThrow("insertPreset");
  });

  it("fails when the idx is smaller than 0", async () => {
    await insertButton(db, "P");
    await expect(
      insertPreset(db, "Test", [{ bid: 1, bName: "P", idx: -1 }]),
    ).rejects.toThrow("insertPreset");
  });

  it("fails when the idx is bigger than 59", async () => {
    await insertButton(db, "P");
    await expect(
      insertPreset(db, "Test", [{ bid: 1, bName: "P", idx: 60 }]),
    ).rejects.toThrow("insertPreset");
  });
});

describe("fetchPresetNameList", () => {
  it("returns an empty array when there are no presets", async () => {
    expect(await fetchPresetNameList(db)).toEqual([]);
  });

  it("returns the inserted names in ascending pid order", async () => {
    await insertDefaultPreset();
    expect(await fetchPresetNameList(db)).toEqual([{ pid: 1, pName: "Test" }]);
  });
});

describe("fetchPresetButtons", () => {
  it("returns preset buttons in ascending idx order", async () => {
    await insertDefaultPreset();
    expect(await fetchPresetButtons(db, 1)).toEqual(btns);
  });

  it("returns an empty array when the pid does not exist", async () => {
    expect(await fetchPresetButtons(db, 99)).toEqual([]);
  });
});

describe("updatePresetName", () => {
  it("renames the preset", async () => {
    await insertDefaultPreset();
    await updatePresetName(db, 1, "GOOD");
    expect(await fetchPresetNameList(db)).toEqual([{ pid: 1, pName: "GOOD" }]);
  });

  it("fails when the pid does not exist", async () => {
    await expect(updatePresetName(db, 99, "NG")).rejects.toThrow(
      "updatePresetName",
    );
  });
});

describe("updatePresetButtons", () => {
  it("replaces the old buttonset with the new one", async () => {
    await insertDefaultPreset();
    await updatePresetButtons(db, 1, [btns[0]]);
    expect(await fetchPresetButtons(db, 1)).toEqual([btns[0]]);
  });

  it("fails when the pid does not exist", async () => {
    await expect(updatePresetButtons(db, 99, btns)).rejects.toThrow(
      "updatePresetButtons",
    );
  });
});

describe("deletePresetByPid", () => {
  it("deletes the preset name and the buttonset", async () => {
    await insertDefaultPreset();
    await deletePresetByPid(db, 1);
    expect(await fetchPresetNameList(db)).toEqual([]);
    expect(await fetchPresetButtons(db, 1)).toEqual([]);
  });

  it("fails when the pid does not exist", async () => {
    await expect(deletePresetByPid(db, 99)).rejects.toThrow(
      "deletePresetByPid",
    );
  });
});
