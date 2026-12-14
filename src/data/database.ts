import type { SQLiteDatabase } from 'expo-sqlite';

export const DATABASE_NAME = 'journal.db';

export async function migrateDatabase(db: SQLiteDatabase): Promise<void> {
  await db.execAsync('PRAGMA foreign_keys = ON;');

  const row = await db.getFirstAsync<{ user_version: number }>('PRAGMA user_version');
  let version = row?.user_version ?? 0;

  if (version < 1) {
    await db.execAsync(`
      CREATE TABLE dreams (
        id TEXT PRIMARY KEY NOT NULL,
        text TEXT NOT NULL,
        dream_date TEXT NOT NULL,
        type TEXT NOT NULL,
        tone TEXT NOT NULL,
        clarity INTEGER NOT NULL,
        characters TEXT NOT NULL,
        search_text TEXT NOT NULL,
        created_at TEXT NOT NULL,
        updated_at TEXT NOT NULL
      );

      CREATE TABLE tags (
        id TEXT PRIMARY KEY NOT NULL,
        label TEXT NOT NULL,
        normalized TEXT NOT NULL UNIQUE
      );

      CREATE TABLE dream_tags (
        dream_id TEXT NOT NULL REFERENCES dreams(id) ON DELETE CASCADE,
        tag_id TEXT NOT NULL REFERENCES tags(id),
        PRIMARY KEY (dream_id, tag_id)
      );

      CREATE INDEX idx_dreams_date ON dreams(dream_date);
    `);
    version = 1;
  }

  await db.execAsync(`PRAGMA user_version = ${version}`);
}
