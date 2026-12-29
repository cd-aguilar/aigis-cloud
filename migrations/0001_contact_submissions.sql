-- Envíos del formulario de /contact (ver docs/ADR/0008-contact-form-d1.md).
CREATE TABLE contact_submissions (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT NOT NULL CHECK (length(name) <= 200),
  email TEXT NOT NULL CHECK (length(email) <= 200),
  message TEXT NOT NULL CHECK (length(message) <= 5000),
  created_at TEXT NOT NULL DEFAULT (strftime('%Y-%m-%dT%H:%M:%SZ', 'now')),
  digested_at TEXT
);
