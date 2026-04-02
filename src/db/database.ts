import * as SQLite from 'expo-sqlite';
import { DB_NAME, TARGET_VERSION, CREATE_TABLE_SQL, CREATE_INDEX_PROVIDER_SQL, CREATE_INDEX_SERVICE_SQL } from './schema';

let db: SQLite.SQLiteDatabase | null = null;

type Migration = {
  version: number;
  up: (database: SQLite.SQLiteDatabase) => void;
};

const migrations: Migration[] = [
  {
    version: 1,
    up: (database) => {
      database.execSync(CREATE_TABLE_SQL);
      database.execSync(CREATE_INDEX_PROVIDER_SQL);
      database.execSync(CREATE_INDEX_SERVICE_SQL);
    },
  },
];

function runMigrations(database: SQLite.SQLiteDatabase): void {
  const result = database.getFirstSync<{ user_version: number }>('PRAGMA user_version');
  const currentVersion = result?.user_version ?? 0;

  if (currentVersion >= TARGET_VERSION) {
    return;
  }

  const pendingMigrations = migrations.filter((m) => m.version > currentVersion);

  for (const migration of pendingMigrations) {
    database.withTransactionSync(() => {
      migration.up(database);
      database.execSync(`PRAGMA user_version = ${migration.version}`);
    });
  }
}

export function getDatabase(): SQLite.SQLiteDatabase {
  if (!db) {
    db = SQLite.openDatabaseSync(DB_NAME);
    runMigrations(db);
  }
  return db;
}

export function closeDatabase(): void {
  if (db) {
    db.closeSync();
    db = null;
  }
}
