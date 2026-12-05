CREATE TABLE IF NOT EXISTS scores (
  id INTEGER PRIMARY KEY,
  name TEXT NOT NULL,
  time INTEGER NOT NULL,
  bucket TEXT NOT NULL
);
CREATE INDEX IF NOT EXISTS scores_rank ON scores (time, id);
CREATE INDEX IF NOT EXISTS scores_rate ON scores (bucket);
