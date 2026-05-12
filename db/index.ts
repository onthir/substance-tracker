import * as SQLite from 'expo-sqlite';
import { migrate, seedIfEmpty } from './schema';

let _db: SQLite.SQLiteDatabase | null = null;

export function getDb(): SQLite.SQLiteDatabase {
  if (_db) return _db;
  const db = SQLite.openDatabaseSync('alcohol.db');
  migrate(db);
  seedIfEmpty(db);
  _db = db;
  return db;
}
