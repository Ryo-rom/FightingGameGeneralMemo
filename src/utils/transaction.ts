import type { SQLiteDatabase } from "expo-sqlite";

declare const txBrand: unique symbol;

export type Tx = SQLiteDatabase & { readonly [txBrand]: true };

export async function withTx(
  db: SQLiteDatabase,
  task: (txn: Tx) => Promise<void>,
): Promise<void> {
  await db.withExclusiveTransactionAsync((txn) => task(txn as Tx));
}
