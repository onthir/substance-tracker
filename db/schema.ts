import type { SQLiteDatabase } from 'expo-sqlite';

const SCHEMA_VERSION = 1;

const MIGRATIONS: Record<number, string> = {
  1: `
    CREATE TABLE IF NOT EXISTS substances (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      color_a TEXT NOT NULL,
      color_b TEXT NOT NULL,
      emoji TEXT,
      image_uri TEXT,
      unit TEXT NOT NULL DEFAULT 'unit',
      archived INTEGER NOT NULL DEFAULT 0,
      created_at INTEGER NOT NULL
    );

    CREATE TABLE IF NOT EXISTS entries (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      substance_id INTEGER NOT NULL,
      amount REAL NOT NULL,
      note TEXT,
      used_at INTEGER NOT NULL,
      created_at INTEGER NOT NULL,
      FOREIGN KEY (substance_id) REFERENCES substances(id)
    );

    CREATE INDEX IF NOT EXISTS idx_entries_used_at ON entries(used_at);
    CREATE INDEX IF NOT EXISTS idx_entries_substance ON entries(substance_id);
  `,
};

export function migrate(db: SQLiteDatabase) {
  db.execSync('PRAGMA journal_mode = WAL;');
  db.execSync(
    'CREATE TABLE IF NOT EXISTS _meta (key TEXT PRIMARY KEY, value TEXT NOT NULL);',
  );

  const row = db.getFirstSync<{ value: string }>(
    'SELECT value FROM _meta WHERE key = ?;',
    'schema_version',
  );
  const current = row ? parseInt(row.value, 10) : 0;

  for (let v = current + 1; v <= SCHEMA_VERSION; v++) {
    const sql = MIGRATIONS[v];
    if (!sql) continue;
    db.execSync(sql);
    db.runSync(
      'INSERT INTO _meta (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value = excluded.value;',
      'schema_version',
      String(v),
    );
  }
}

export function seedIfEmpty(db: SQLiteDatabase) {
  const count = db.getFirstSync<{ n: number }>(
    'SELECT COUNT(*) as n FROM substances;',
  );
  if (count && count.n > 0) return;

  const now = Date.now();
  const samples: Array<[string, string, string, string, string]> = [
    ['Beer', '#FF6B9D', '#FFC371', '🍺', 'drinks'],
    ['Wine', '#A445B2', '#FA4299', '🍷', 'glasses'],
    ['Whiskey', '#F37335', '#FDC830', '🥃', 'shots'],
  ];
  for (const [name, a, b, emoji, unit] of samples) {
    db.runSync(
      'INSERT INTO substances (name, color_a, color_b, emoji, unit, created_at) VALUES (?, ?, ?, ?, ?, ?);',
      name,
      a,
      b,
      emoji,
      unit,
      now,
    );
  }
}
