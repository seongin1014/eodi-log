import * as SQLite from 'expo-sqlite';
import { LoginRecord, CreateLoginRecord, UpdateLoginRecord } from '../types';
import { OAuthProvider, isValidProvider } from '../constants/providers';
import { IRecordRepository } from './repository';

type RawLoginRecord = {
  id: number;
  service_name: string;
  service_url: string | null;
  oauth_provider: string;
  account_email: string | null;
  memo: string | null;
  created_at: string;
  updated_at: string;
};

function mapRawToLoginRecord(raw: RawLoginRecord): LoginRecord {
  if (!isValidProvider(raw.oauth_provider)) {
    throw new Error(`Invalid oauth_provider value in database: "${raw.oauth_provider}"`);
  }
  return {
    id: raw.id,
    service_name: raw.service_name,
    service_url: raw.service_url,
    oauth_provider: raw.oauth_provider as OAuthProvider,
    account_email: raw.account_email,
    memo: raw.memo,
    created_at: raw.created_at,
    updated_at: raw.updated_at,
  };
}

export class SQLiteRepository implements IRecordRepository {
  constructor(private db: SQLite.SQLiteDatabase) {}

  async getAll(): Promise<LoginRecord[]> {
    const rows = await this.db.getAllAsync<RawLoginRecord>(
      'SELECT * FROM login_records ORDER BY created_at DESC'
    );
    return rows.map(mapRawToLoginRecord);
  }

  async getById(id: number): Promise<LoginRecord | null> {
    const row = await this.db.getFirstAsync<RawLoginRecord>(
      'SELECT * FROM login_records WHERE id = ?',
      [id]
    );
    if (!row) return null;
    return mapRawToLoginRecord(row);
  }

  async create(record: CreateLoginRecord): Promise<LoginRecord> {
    if (!isValidProvider(record.oauth_provider)) {
      throw new Error(`Invalid oauth_provider: "${record.oauth_provider}"`);
    }

    const result = await this.db.runAsync(
      `INSERT INTO login_records (service_name, service_url, oauth_provider, account_email, memo)
       VALUES (?, ?, ?, ?, ?)`,
      [
        record.service_name,
        record.service_url ?? null,
        record.oauth_provider,
        record.account_email ?? null,
        record.memo ?? null,
      ]
    );

    const created = await this.getById(result.lastInsertRowId);
    if (!created) {
      throw new Error('Failed to retrieve newly created record');
    }
    return created;
  }

  async update(id: number, record: UpdateLoginRecord): Promise<LoginRecord> {
    if (record.oauth_provider !== undefined && !isValidProvider(record.oauth_provider)) {
      throw new Error(`Invalid oauth_provider: "${record.oauth_provider}"`);
    }

    const fields: string[] = [];
    const values: (string | null)[] = [];

    if (record.service_name !== undefined) {
      fields.push('service_name = ?');
      values.push(record.service_name);
    }
    if (record.service_url !== undefined) {
      fields.push('service_url = ?');
      values.push(record.service_url ?? null);
    }
    if (record.oauth_provider !== undefined) {
      fields.push('oauth_provider = ?');
      values.push(record.oauth_provider);
    }
    if (record.account_email !== undefined) {
      fields.push('account_email = ?');
      values.push(record.account_email ?? null);
    }
    if (record.memo !== undefined) {
      fields.push('memo = ?');
      values.push(record.memo ?? null);
    }

    if (fields.length === 0) {
      const existing = await this.getById(id);
      if (!existing) throw new Error(`Record with id ${id} not found`);
      return existing;
    }

    fields.push("updated_at = datetime('now')");

    await this.db.runAsync(
      `UPDATE login_records SET ${fields.join(', ')} WHERE id = ?`,
      [...values, id]
    );

    const updated = await this.getById(id);
    if (!updated) throw new Error(`Record with id ${id} not found`);
    return updated;
  }

  async delete(id: number): Promise<void> {
    await this.db.runAsync('DELETE FROM login_records WHERE id = ?', [id]);
  }

  async search(query: string, provider?: OAuthProvider): Promise<LoginRecord[]> {
    const likeQuery = `%${query}%`;

    if (provider !== undefined) {
      if (!isValidProvider(provider)) {
        throw new Error(`Invalid oauth_provider: "${provider}"`);
      }
      const rows = await this.db.getAllAsync<RawLoginRecord>(
        `SELECT * FROM login_records
         WHERE (service_name LIKE ? OR service_url LIKE ? OR account_email LIKE ? OR memo LIKE ?)
           AND oauth_provider = ?
         ORDER BY created_at DESC`,
        [likeQuery, likeQuery, likeQuery, likeQuery, provider]
      );
      return rows.map(mapRawToLoginRecord);
    }

    const rows = await this.db.getAllAsync<RawLoginRecord>(
      `SELECT * FROM login_records
       WHERE service_name LIKE ? OR service_url LIKE ? OR account_email LIKE ? OR memo LIKE ?
       ORDER BY created_at DESC`,
      [likeQuery, likeQuery, likeQuery, likeQuery]
    );
    return rows.map(mapRawToLoginRecord);
  }
}
