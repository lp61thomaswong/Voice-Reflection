import * as SQLite from 'expo-sqlite';
import { ReflectionDraft, ReflectionRecord, ReflectionType, TranscriptionSource } from '../models/types';
import { v4 as uuidv4 } from 'uuid';
import { getEmptyContent } from '../constants/templates';
import * as SecureStore from 'expo-secure-store';

const DB_NAME = 'voice_reflection.db';

let db: SQLite.SQLiteDatabase | null = null;

async function getDb(): Promise<SQLite.SQLiteDatabase> {
  if (!db) {
    db = await SQLite.openDatabaseAsync(DB_NAME);
  }
  return db;
}

export async function initDatabase(): Promise<void> {
  const database = await getDb();
  await database.execAsync(`
    PRAGMA journal_mode = WAL;

    CREATE TABLE IF NOT EXISTS reflection_drafts (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      reflection_type TEXT NOT NULL,
      content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      updated_at TEXT NOT NULL,
      transcription_source TEXT NOT NULL,
      status TEXT DEFAULT 'draft'
    );

    CREATE TABLE IF NOT EXISTS reflection_records (
      id TEXT PRIMARY KEY,
      user_id TEXT NOT NULL,
      reflection_type TEXT NOT NULL,
      final_content TEXT NOT NULL,
      created_at TEXT NOT NULL,
      finalized_at TEXT NOT NULL
    );
  `);
}

async function getDeviceUserId(): Promise<string> {
  const key = 'device_user_id';
  let userId = await SecureStore.getItemAsync(key);
  if (!userId) {
    userId = uuidv4();
    await SecureStore.setItemAsync(key, userId);
  }
  return userId;
}

// ─── Drafts ────────────────────────────────────────────────────────────────

export async function createDraft(
  reflectionType: ReflectionType,
  transcriptionSource: TranscriptionSource,
  initialContent?: Record<string, string>
): Promise<ReflectionDraft> {
  const database = await getDb();
  const userId = await getDeviceUserId();
  const now = new Date().toISOString();
  const id = uuidv4();
  const content = JSON.stringify(initialContent ?? getEmptyContent(reflectionType));

  await database.runAsync(
    `INSERT INTO reflection_drafts (id, user_id, reflection_type, content, created_at, updated_at, transcription_source, status)
     VALUES (?, ?, ?, ?, ?, ?, ?, 'draft')`,
    [id, userId, reflectionType, content, now, now, transcriptionSource]
  );

  return {
    id,
    user_id: userId,
    reflection_type: reflectionType,
    content,
    created_at: now,
    updated_at: now,
    transcription_source: transcriptionSource,
    status: 'draft',
  };
}

export async function updateDraft(id: string, content: Record<string, string>): Promise<void> {
  const database = await getDb();
  const now = new Date().toISOString();
  await database.runAsync(
    `UPDATE reflection_drafts SET content = ?, updated_at = ? WHERE id = ?`,
    [JSON.stringify(content), now, id]
  );
}

export async function getDraft(id: string): Promise<ReflectionDraft | null> {
  const database = await getDb();
  const row = await database.getFirstAsync<ReflectionDraft>(
    `SELECT * FROM reflection_drafts WHERE id = ?`,
    [id]
  );
  return row ?? null;
}

export async function getAllDrafts(): Promise<ReflectionDraft[]> {
  const database = await getDb();
  return database.getAllAsync<ReflectionDraft>(
    `SELECT * FROM reflection_drafts WHERE status = 'draft' ORDER BY updated_at DESC`
  );
}

export async function deleteDraft(id: string): Promise<void> {
  const database = await getDb();
  await database.runAsync(`DELETE FROM reflection_drafts WHERE id = ?`, [id]);
}

export async function getActiveDraftForType(
  reflectionType: ReflectionType
): Promise<ReflectionDraft | null> {
  const database = await getDb();
  const row = await database.getFirstAsync<ReflectionDraft>(
    `SELECT * FROM reflection_drafts WHERE reflection_type = ? AND status = 'draft' ORDER BY updated_at DESC LIMIT 1`,
    [reflectionType]
  );
  return row ?? null;
}

// ─── Records ───────────────────────────────────────────────────────────────

export async function finalizeDraft(draftId: string): Promise<ReflectionRecord> {
  const database = await getDb();
  const draft = await getDraft(draftId);
  if (!draft) throw new Error(`Draft ${draftId} not found`);

  const now = new Date().toISOString();
  const recordId = uuidv4();

  await database.runAsync(
    `INSERT INTO reflection_records (id, user_id, reflection_type, final_content, created_at, finalized_at)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [recordId, draft.user_id, draft.reflection_type, draft.content, draft.created_at, now]
  );

  await deleteDraft(draftId);

  return {
    id: recordId,
    user_id: draft.user_id,
    reflection_type: draft.reflection_type,
    final_content: draft.content,
    created_at: draft.created_at,
    finalized_at: now,
  };
}

export async function getAllRecords(): Promise<ReflectionRecord[]> {
  const database = await getDb();
  return database.getAllAsync<ReflectionRecord>(
    `SELECT * FROM reflection_records ORDER BY finalized_at DESC`
  );
}

export async function getRecord(id: string): Promise<ReflectionRecord | null> {
  const database = await getDb();
  const row = await database.getFirstAsync<ReflectionRecord>(
    `SELECT * FROM reflection_records WHERE id = ?`,
    [id]
  );
  return row ?? null;
}

export async function deleteRecord(id: string): Promise<void> {
  const database = await getDb();
  await database.runAsync(`DELETE FROM reflection_records WHERE id = ?`, [id]);
}

export async function searchRecords(query: string): Promise<ReflectionRecord[]> {
  const database = await getDb();
  return database.getAllAsync<ReflectionRecord>(
    `SELECT * FROM reflection_records WHERE final_content LIKE ? ORDER BY finalized_at DESC`,
    [`%${query}%`]
  );
}

export async function getRecordsByType(
  reflectionType: ReflectionType
): Promise<ReflectionRecord[]> {
  const database = await getDb();
  return database.getAllAsync<ReflectionRecord>(
    `SELECT * FROM reflection_records WHERE reflection_type = ? ORDER BY finalized_at DESC`,
    [reflectionType]
  );
}
