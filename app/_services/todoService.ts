import * as SQLite from "expo-sqlite";

let db: SQLite.SQLiteDatabase | null = null;

async function getDB() {
  if (!db) {
    db = await SQLite.openDatabaseAsync("databaseName");
  }
  return db;
}

export type Todo = {
  id?: number;
  text: string;
  done: number;       
  created_at?: string;
  finished_at?: string | null;
  start_time?: string | null;
  end_time?: string | null;
  alarm_enabled?: number;
  start_notification_id?: string | null;
  end_notification_id?: string | null;
  alarm_sound?: string | null;
  alarm_volume?: number;
};

/** Initialize database */
export async function initDB() {
  const db = await getDB();
  
  await db.execAsync(`
    CREATE TABLE IF NOT EXISTS todos (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      text TEXT NOT NULL,
      done INTEGER NOT NULL DEFAULT 0,
      created_at DATETIME DEFAULT (datetime('now')),
      finished_at DATETIME,
      start_time TEXT,
      end_time TEXT,
      alarm_enabled INTEGER DEFAULT 0,
      start_notification_id TEXT,
      end_notification_id TEXT,
      alarm_sound TEXT DEFAULT 'default',
      alarm_volume REAL DEFAULT 1.0
    );
  `);

  // Migration: Add columns if they don't exist
  const migrations = [
    'ALTER TABLE todos ADD COLUMN finished_at DATETIME;',
    'ALTER TABLE todos ADD COLUMN start_time TEXT;',
    'ALTER TABLE todos ADD COLUMN end_time TEXT;',
    'ALTER TABLE todos ADD COLUMN alarm_enabled INTEGER DEFAULT 0;',
    'ALTER TABLE todos ADD COLUMN start_notification_id TEXT;',
    'ALTER TABLE todos ADD COLUMN end_notification_id TEXT;',
    "ALTER TABLE todos ADD COLUMN alarm_sound TEXT DEFAULT 'default';",
    'ALTER TABLE todos ADD COLUMN alarm_volume REAL DEFAULT 1.0;'
  ];

  for (const migration of migrations) {
    try {
      await db.execAsync(migration);
    } catch (e) {
      // Column already exists, ignore error
    }
  }
}

/** Get all todos */
export async function getTodos(): Promise<Todo[]> {
  const db = await getDB();
  const rows = await db.getAllAsync<Todo>("SELECT * FROM todos ORDER BY id DESC;");
  return rows;
}

/** Insert todo */
export async function addTodo(
  text: string,
  start_time?: string,
  end_time?: string,
  alarm_enabled?: number,
  start_notification_id?: string,
  end_notification_id?: string,
  alarm_sound?: string,
  alarm_volume?: number
): Promise<number> {
  const db = await getDB();

  const result = await db.runAsync(
    "INSERT INTO todos (text, done, start_time, end_time, alarm_enabled, start_notification_id, end_notification_id, alarm_sound, alarm_volume) VALUES (?, 0, ?, ?, ?, ?, ?, ?, ?);",
    [
      text,
      start_time || null,
      end_time || null,
      alarm_enabled || 0,
      start_notification_id || null,
      end_notification_id || null,
      alarm_sound || 'default',
      alarm_volume || 1.0,
    ]
  );

  return result.lastInsertRowId ?? 0;
}

/** Update todo */
export async function updateTodo(
  id: number,
  fields: {
    text?: string;
    done?: number;
    start_time?: string | null;
    end_time?: string | null;
    alarm_enabled?: number;
    start_notification_id?: string | null;
    end_notification_id?: string | null;
    alarm_sound?: string | null;
    alarm_volume?: number;
  }
): Promise<void> {
  const db = await getDB();

  const sets: string[] = [];
  const params: any[] = [];

  if (fields.text !== undefined) {
    sets.push("text = ?");
    params.push(fields.text);
  }

  if (fields.done !== undefined) {
    sets.push("done = ?");
    params.push(fields.done);

    // Set finished_at when marking as done, clear it when marking as undone
    if (fields.done === 1) {
      sets.push("finished_at = datetime('now')");
    } else {
      sets.push("finished_at = NULL");
    }
  }

  if (fields.start_time !== undefined) {
    sets.push("start_time = ?");
    params.push(fields.start_time);
  }

  if (fields.end_time !== undefined) {
    sets.push("end_time = ?");
    params.push(fields.end_time);
  }

  if (fields.alarm_enabled !== undefined) {
    sets.push("alarm_enabled = ?");
    params.push(fields.alarm_enabled);
  }

  if (fields.start_notification_id !== undefined) {
    sets.push("start_notification_id = ?");
    params.push(fields.start_notification_id);
  }

  if (fields.end_notification_id !== undefined) {
    sets.push("end_notification_id = ?");
    params.push(fields.end_notification_id);
  }

  if (fields.alarm_sound !== undefined) {
    sets.push("alarm_sound = ?");
    params.push(fields.alarm_sound);
  }

  if (fields.alarm_volume !== undefined) {
    sets.push("alarm_volume = ?");
    params.push(fields.alarm_volume);
  }

  if (sets.length === 0) return;

  params.push(id);

  await db.runAsync(`UPDATE todos SET ${sets.join(", ")} WHERE id = ?;`, params);
}

/** Delete todo */
export async function deleteTodo(id: number): Promise<void> {
  const db = await getDB();
  await db.runAsync("DELETE FROM todos WHERE id = ?;", [id]);
}

export default {
  initDB,
  getTodos,
  addTodo,
  updateTodo,
  deleteTodo,
};