CREATE TABLE shipsite_contact_messages_v2 (
  id TEXT PRIMARY KEY,
  path TEXT NOT NULL,
  payload TEXT NOT NULL,
  created_at TEXT NOT NULL
);

INSERT INTO shipsite_contact_messages_v2 (id, path, payload, created_at)
SELECT
  id,
  COALESCE(path, '/api/_site/contact'),
  json_object('name', name, 'email', email, 'message', message),
  created_at
FROM shipsite_contact_messages;

DROP TABLE shipsite_contact_messages;
ALTER TABLE shipsite_contact_messages_v2 RENAME TO shipsite_contact_messages;
CREATE INDEX shipsite_contact_messages_created_at ON shipsite_contact_messages(created_at);
