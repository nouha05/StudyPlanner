import Database from 'better-sqlite3';
import path from 'path';

const db = new Database(path.join(process.cwd(), 'study.db'));

// ── tables de base ────────────────────────────────────────────────────────────

db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    email        TEXT UNIQUE NOT NULL,
    password     TEXT NOT NULL,
    display_name TEXT,
    role         TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student','teacher')),
    created_at   TEXT DEFAULT (datetime('now'))
  );

  CREATE TABLE IF NOT EXISTS tasks (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL,
    title      TEXT NOT NULL,
    subject    TEXT DEFAULT '',
    due_date   TEXT,
    priority   TEXT DEFAULT 'medium',
    status     TEXT DEFAULT 'todo',
    exam_id    INTEGER,
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS exams (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    user_id    INTEGER NOT NULL,
    subject    TEXT NOT NULL,
    exam_date  TEXT NOT NULL,
    notes      TEXT DEFAULT '',
    created_at TEXT DEFAULT (datetime('now')),
    FOREIGN KEY (user_id) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS classes (
    id          INTEGER PRIMARY KEY AUTOINCREMENT,
    teacher_id  INTEGER NOT NULL,
    name        TEXT NOT NULL,
    subject     TEXT,
    description TEXT,
    invite_code TEXT NOT NULL UNIQUE,
    created_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (teacher_id) REFERENCES users(id) ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS class_members (
    class_id   INTEGER NOT NULL,
    student_id INTEGER NOT NULL,
    joined_at  DATETIME DEFAULT CURRENT_TIMESTAMP,
    PRIMARY KEY (class_id, student_id),
    FOREIGN KEY (class_id)   REFERENCES classes(id) ON DELETE CASCADE,
    FOREIGN KEY (student_id) REFERENCES users(id)   ON DELETE CASCADE
  );

  CREATE TABLE IF NOT EXISTS news (
    id         INTEGER PRIMARY KEY AUTOINCREMENT,
    author_id  INTEGER NOT NULL,
    class_id   INTEGER,
    title      TEXT NOT NULL,
    content    TEXT NOT NULL,
    category   TEXT NOT NULL DEFAULT 'annonce'
                 CHECK (category IN ('cours','hackathon','certification','opportunite','annonce')),
    link       TEXT,
    is_public  INTEGER NOT NULL DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (author_id) REFERENCES users(id) ON DELETE CASCADE,
    FOREIGN KEY (class_id)  REFERENCES classes(id) ON DELETE SET NULL
  );

  CREATE INDEX IF NOT EXISTS idx_classes_teacher ON classes(teacher_id);
  CREATE INDEX IF NOT EXISTS idx_members_student ON class_members(student_id);
  CREATE INDEX IF NOT EXISTS idx_news_author     ON news(author_id);
  CREATE INDEX IF NOT EXISTS idx_news_class      ON news(class_id);
`);

// ── migration sécurisée pour les users existants (role column) ────────────────
// SQLite ne supporte pas "ADD COLUMN IF NOT EXISTS"
// On vérifie manuellement avant d'ajouter

const cols = db.pragma('table_info(users)') as { name: string }[];
const hasRole = cols.some((c) => c.name === 'role');
if (!hasRole) {
  db.exec(`ALTER TABLE users ADD COLUMN role TEXT NOT NULL DEFAULT 'student'`);
}

export default db;