import Database from "@tauri-apps/plugin-sql";
import { isTauriRuntime } from "./secure-storage";

const DB_URL = "sqlite:tta_finance.db";
let dbPromise: Promise<Database> | null = null;

export async function getOfflineDb(): Promise<Database | null> {
  if (!isTauriRuntime()) {
    return null;
  }
  if (!dbPromise) {
    dbPromise = Database.load(DB_URL);
  }
  return dbPromise;
}

export async function purgeAllOfflineDataOnLogout(): Promise<void> {
  const db = await getOfflineDb();
  if (!db) return;

  await db.execute("DELETE FROM kv_cache");
  await db.execute("DELETE FROM offline_outbox");
}

export async function getPendingOutboxCount(): Promise<number> {
  const db = await getOfflineDb();
  if (!db) return 0;

  const rows = await db.select<Array<{ count: number }>>(
    "SELECT COUNT(*) AS count FROM offline_outbox WHERE status IN ('queued', 'failed')",
  );
  return rows[0]?.count ?? 0;
}
