import { BUTTON_ICON } from "@/data/constants/icons";
import { SQLiteDatabase } from "expo-sqlite";

export async function insertDefaultButton(db: SQLiteDatabase) {
  const num = Array.from({ length: 9 }, (_, i) => String(i + 1));
  const placeholder = [...BUTTON_ICON, ...num].map(() => "(?)").join(",");
  await db.runAsync(
    `INSERT OR IGNORE INTO button(bName) VALUES ${placeholder}`,
    [...BUTTON_ICON, ...num],
  );
}
