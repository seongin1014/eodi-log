import { LoginRecord, CreateLoginRecord, UpdateLoginRecord } from '../types';
import { OAuthProvider } from '../constants/providers';

export interface IRecordRepository {
  getAll(): Promise<LoginRecord[]>;
  getById(id: number): Promise<LoginRecord | null>;
  create(record: CreateLoginRecord): Promise<LoginRecord>;
  update(id: number, record: UpdateLoginRecord): Promise<LoginRecord>;
  delete(id: number): Promise<void>;
  search(query: string, provider?: OAuthProvider): Promise<LoginRecord[]>;
}
