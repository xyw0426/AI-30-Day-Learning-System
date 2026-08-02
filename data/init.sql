-- SQLite 初始化说明：应用首次启动会自动建表；此文件便于查看或手动初始化。
CREATE TABLE IF NOT EXISTS progress (
  id INTEGER PRIMARY KEY,
  day INTEGER NOT NULL UNIQUE,
  status VARCHAR(20) NOT NULL DEFAULT 'not_started',
  score INTEGER NOT NULL DEFAULT 0,
  updated_at DATETIME
);
CREATE TABLE IF NOT EXISTS learning_notes (
  id INTEGER PRIMARY KEY,
  day INTEGER NOT NULL,
  content TEXT NOT NULL,
  created_at DATETIME
);
