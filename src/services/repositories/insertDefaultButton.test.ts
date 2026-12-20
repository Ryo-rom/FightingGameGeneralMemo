import { createTestDB } from "@/test/createTestDB";
import type { SQLiteDatabase } from "expo-sqlite";

import { BUTTON_ICON } from "@/data/constants/icons";
import { insertDefaultButton } from "./insertDefaultButton";

it("inserts default buttons", async () => {
  const db: SQLiteDatabase = createTestDB();
  await insertDefaultButton(db);

  const num = Array.from({ length: 9 }, (_, i) => String(i + 1));

  expect(
    (
      await db.getAllAsync<{ bName: number }>(
        "SELECT bName FROM button ORDER BY bid",
      )
    ).map((b) => b.bName),
  ).toEqual([...BUTTON_ICON, ...num]);
});
