CREATE TABLE open_camera_links (
  wedding_id TEXT PRIMARY KEY NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  token_ciphertext TEXT NOT NULL,
  token_iv TEXT NOT NULL,
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE open_camera_sessions (
  id TEXT PRIMARY KEY NOT NULL,
  wedding_id TEXT NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  token_hash TEXT NOT NULL UNIQUE,
  author_name TEXT,
  consent_version TEXT NOT NULL,
  consented_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP,
  expires_at INTEGER NOT NULL
);

CREATE INDEX open_camera_sessions_wedding_idx ON open_camera_sessions (wedding_id);

CREATE TABLE open_camera_photos (
  id TEXT PRIMARY KEY NOT NULL,
  wedding_id TEXT NOT NULL REFERENCES weddings(id) ON DELETE CASCADE,
  session_id TEXT REFERENCES open_camera_sessions(id) ON DELETE SET NULL,
  author_name TEXT,
  object_key TEXT NOT NULL UNIQUE,
  content_type TEXT NOT NULL CHECK (content_type IN ('image/jpeg', 'image/png', 'image/webp')),
  size_bytes INTEGER NOT NULL CHECK (size_bytes BETWEEN 1 AND 6291456),
  created_at TEXT NOT NULL DEFAULT CURRENT_TIMESTAMP
);

CREATE INDEX open_camera_photos_wedding_idx ON open_camera_photos (wedding_id, created_at);
CREATE INDEX open_camera_photos_session_idx ON open_camera_photos (session_id);
