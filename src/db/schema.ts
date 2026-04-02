export const CREATE_TABLE_SQL = `
CREATE TABLE IF NOT EXISTS login_records (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  service_name TEXT NOT NULL,
  service_url TEXT,
  oauth_provider TEXT NOT NULL,
  account_email TEXT,
  memo TEXT,
  created_at TEXT DEFAULT (datetime('now')),
  updated_at TEXT DEFAULT (datetime('now'))
);
`;

export const CREATE_INDEX_PROVIDER_SQL = `
CREATE INDEX IF NOT EXISTS idx_records_provider ON login_records(oauth_provider);
`;

export const CREATE_INDEX_SERVICE_SQL = `
CREATE INDEX IF NOT EXISTS idx_records_service ON login_records(service_name);
`;

export const DB_NAME = 'login-manager.db';
export const TARGET_VERSION = 1;
