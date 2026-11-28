import Database from 'better-sqlite3';
import {mkdirSync} from 'node:fs';
import {dirname,resolve} from 'node:path';

const file=resolve(process.cwd(),process.env.SQLITE_PATH||'./data/revisebac.db');
mkdirSync(dirname(file),{recursive:true});
export const db=new Database(file);
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');
db.exec(`
CREATE TABLE IF NOT EXISTS subjects (
 id TEXT PRIMARY KEY, device_id TEXT NOT NULL, name TEXT NOT NULL,
 emoji TEXT DEFAULT '📘', color TEXT DEFAULT 'violet',
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_subjects_device ON subjects(device_id,created_at);
CREATE TABLE IF NOT EXISTS notes (
 id TEXT PRIMARY KEY, subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
 title TEXT NOT NULL, content TEXT NOT NULL, summary TEXT DEFAULT '',
 key_points TEXT NOT NULL DEFAULT '[]', analysis_status TEXT DEFAULT 'pending',
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP, updated_at TEXT
);
CREATE INDEX IF NOT EXISTS idx_notes_subject ON notes(subject_id,created_at);
CREATE TABLE IF NOT EXISTS flashcards (
 id TEXT PRIMARY KEY, subject_id TEXT NOT NULL REFERENCES subjects(id) ON DELETE CASCADE,
 note_id TEXT REFERENCES notes(id) ON DELETE CASCADE,
 front TEXT NOT NULL, back TEXT NOT NULL, times_seen INTEGER NOT NULL DEFAULT 0,
 times_wrong INTEGER NOT NULL DEFAULT 0, last_result INTEGER,
 created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_flashcards_subject ON flashcards(subject_id,created_at);
CREATE TABLE IF NOT EXISTS quiz_attempts (
 id TEXT PRIMARY KEY, device_id TEXT NOT NULL, subject_id TEXT, note_id TEXT,
 title TEXT NOT NULL, score INTEGER NOT NULL, total INTEGER NOT NULL,
 answers TEXT NOT NULL DEFAULT '[]', created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);
CREATE INDEX IF NOT EXISTS idx_attempts_device ON quiz_attempts(device_id,created_at);
CREATE TABLE IF NOT EXISTS daily_usage (
 device_id TEXT NOT NULL, usage_date TEXT NOT NULL,
 images INTEGER NOT NULL DEFAULT 0, generations INTEGER NOT NULL DEFAULT 0,
 updated_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
 PRIMARY KEY(device_id,usage_date)
);
`);
export function closeDatabase(){db.close();}
