CREATE TABLE IF NOT EXISTS shipsite_contact_messages (
  id TEXT PRIMARY KEY,
  created_at TEXT NOT NULL,
  name TEXT,
  email TEXT NOT NULL,
  subject TEXT,
  message TEXT NOT NULL,
  path TEXT,
  locale TEXT,
  consent INTEGER NOT NULL DEFAULT 0
);
CREATE INDEX IF NOT EXISTS shipsite_contact_messages_created_at ON shipsite_contact_messages(created_at);

CREATE TABLE IF NOT EXISTS shipsite_events (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  path TEXT NOT NULL,
  props TEXT NOT NULL DEFAULT '{}',
  occurred_at TEXT NOT NULL,
  sid TEXT NOT NULL DEFAULT ''
);
CREATE INDEX IF NOT EXISTS shipsite_events_name_occurred_at ON shipsite_events(name, occurred_at);
