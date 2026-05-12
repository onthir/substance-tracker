import { getDb } from './index';
import type {
  Entry,
  EntryWithSubstance,
  NewEntry,
  NewSubstance,
  Substance,
} from './types';

type SubstanceRow = {
  id: number;
  name: string;
  color_a: string;
  color_b: string;
  emoji: string | null;
  image_uri: string | null;
  unit: string;
  archived: number;
  created_at: number;
};

type EntryRow = {
  id: number;
  substance_id: number;
  amount: number;
  note: string | null;
  used_at: number;
  created_at: number;
};

function mapSubstance(r: SubstanceRow): Substance {
  return {
    id: r.id,
    name: r.name,
    colorA: r.color_a,
    colorB: r.color_b,
    emoji: r.emoji,
    imageUri: r.image_uri,
    unit: r.unit,
    archived: r.archived === 1,
    createdAt: r.created_at,
  };
}

function mapEntry(r: EntryRow): Entry {
  return {
    id: r.id,
    substanceId: r.substance_id,
    amount: r.amount,
    note: r.note,
    usedAt: r.used_at,
    createdAt: r.created_at,
  };
}

export function listSubstances(includeArchived = false): Substance[] {
  const db = getDb();
  const rows = db.getAllSync<SubstanceRow>(
    includeArchived
      ? 'SELECT * FROM substances ORDER BY archived ASC, created_at ASC;'
      : 'SELECT * FROM substances WHERE archived = 0 ORDER BY created_at ASC;',
  );
  return rows.map(mapSubstance);
}

export function getSubstance(id: number): Substance | null {
  const db = getDb();
  const row = db.getFirstSync<SubstanceRow>(
    'SELECT * FROM substances WHERE id = ?;',
    id,
  );
  return row ? mapSubstance(row) : null;
}

export function addSubstance(input: NewSubstance): Substance {
  const db = getDb();
  const now = Date.now();
  const result = db.runSync(
    'INSERT INTO substances (name, color_a, color_b, emoji, image_uri, unit, archived, created_at) VALUES (?, ?, ?, ?, ?, ?, ?, ?);',
    input.name,
    input.colorA,
    input.colorB,
    input.emoji,
    input.imageUri,
    input.unit,
    input.archived ? 1 : 0,
    now,
  );
  return {
    id: result.lastInsertRowId,
    ...input,
    archived: input.archived ?? false,
    createdAt: now,
  };
}

export function updateSubstance(id: number, patch: Partial<NewSubstance>): void {
  const db = getDb();
  const fields: string[] = [];
  const values: (string | number | null)[] = [];
  const push = (col: string, val: string | number | null) => {
    fields.push(`${col} = ?`);
    values.push(val);
  };
  if (patch.name !== undefined) push('name', patch.name);
  if (patch.colorA !== undefined) push('color_a', patch.colorA);
  if (patch.colorB !== undefined) push('color_b', patch.colorB);
  if (patch.emoji !== undefined) push('emoji', patch.emoji);
  if (patch.imageUri !== undefined) push('image_uri', patch.imageUri);
  if (patch.unit !== undefined) push('unit', patch.unit);
  if (patch.archived !== undefined) push('archived', patch.archived ? 1 : 0);
  if (fields.length === 0) return;
  values.push(id);
  db.runSync(
    `UPDATE substances SET ${fields.join(', ')} WHERE id = ?;`,
    ...values,
  );
}

export function deleteSubstance(id: number): void {
  const db = getDb();
  db.runSync('DELETE FROM entries WHERE substance_id = ?;', id);
  db.runSync('DELETE FROM substances WHERE id = ?;', id);
}

export function listEntries(opts?: { fromMs?: number; toMs?: number }): Entry[] {
  const db = getDb();
  const clauses: string[] = [];
  const params: (string | number)[] = [];
  if (opts?.fromMs !== undefined) {
    clauses.push('used_at >= ?');
    params.push(opts.fromMs);
  }
  if (opts?.toMs !== undefined) {
    clauses.push('used_at < ?');
    params.push(opts.toMs);
  }
  const where = clauses.length ? `WHERE ${clauses.join(' AND ')}` : '';
  const rows = db.getAllSync<EntryRow>(
    `SELECT * FROM entries ${where} ORDER BY used_at DESC;`,
    ...params,
  );
  return rows.map(mapEntry);
}

export function listEntriesWithSubstance(opts?: {
  fromMs?: number;
  toMs?: number;
}): EntryWithSubstance[] {
  const entries = listEntries(opts);
  const substances = listSubstances(true);
  const byId = new Map(substances.map((s) => [s.id, s]));
  return entries
    .map((e) => {
      const substance = byId.get(e.substanceId);
      return substance ? { ...e, substance } : null;
    })
    .filter((x): x is EntryWithSubstance => x !== null);
}

export function addEntry(input: NewEntry): Entry {
  const db = getDb();
  const now = Date.now();
  const result = db.runSync(
    'INSERT INTO entries (substance_id, amount, note, used_at, created_at) VALUES (?, ?, ?, ?, ?);',
    input.substanceId,
    input.amount,
    input.note,
    input.usedAt,
    now,
  );
  return { id: result.lastInsertRowId, ...input, createdAt: now };
}

export function deleteEntry(id: number): void {
  const db = getDb();
  db.runSync('DELETE FROM entries WHERE id = ?;', id);
}

export function countEntriesPerDay(opts: {
  fromMs: number;
  toMs: number;
}): Map<string, number> {
  const db = getDb();
  const rows = db.getAllSync<{ day: string; n: number }>(
    `SELECT strftime('%Y-%m-%d', used_at / 1000, 'unixepoch', 'localtime') as day,
            COUNT(*) as n
     FROM entries
     WHERE used_at >= ? AND used_at < ?
     GROUP BY day;`,
    opts.fromMs,
    opts.toMs,
  );
  const map = new Map<string, number>();
  for (const r of rows) map.set(r.day, r.n);
  return map;
}

export function currentCleanStreakDays(now: number = Date.now()): number {
  const db = getDb();
  const row = db.getFirstSync<{ used_at: number }>(
    'SELECT used_at FROM entries ORDER BY used_at DESC LIMIT 1;',
  );
  if (!row) return Infinity;
  const last = new Date(row.used_at);
  const today = new Date(now);
  last.setHours(0, 0, 0, 0);
  today.setHours(0, 0, 0, 0);
  const ms = today.getTime() - last.getTime();
  return Math.max(0, Math.floor(ms / 86_400_000));
}
