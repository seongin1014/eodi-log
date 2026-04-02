import { create } from 'zustand';
import { LoginRecord, CreateLoginRecord, UpdateLoginRecord } from '../types';
import { OAuthProvider } from '../constants/providers';
import { getDatabase } from '../db/database';
import { SQLiteRepository } from '../db/sqliteRepository';

// Singleton repository instance — DB is the single source of truth
const repository = new SQLiteRepository(getDatabase());

interface RecordState {
  records: LoginRecord[];
  searchQuery: string;
  selectedProvider: OAuthProvider | null;
  isLoading: boolean;
  loadRecords: () => Promise<void>;
  addRecord: (data: CreateLoginRecord) => Promise<void>;
  updateRecord: (id: number, data: UpdateLoginRecord) => Promise<void>;
  deleteRecord: (id: number) => Promise<void>;
  setSearchQuery: (query: string) => void;
  setSelectedProvider: (provider: OAuthProvider | null) => void;
}

export const useRecordStore = create<RecordState>()((set) => ({
  records: [],
  searchQuery: '',
  selectedProvider: null,
  isLoading: false,

  loadRecords: async () => {
    set({ isLoading: true });
    try {
      const records = await repository.getAll();
      set({ records });
    } finally {
      set({ isLoading: false });
    }
  },

  addRecord: async (data: CreateLoginRecord) => {
    await repository.create(data);
    const records = await repository.getAll();
    set({ records });
  },

  updateRecord: async (id: number, data: UpdateLoginRecord) => {
    await repository.update(id, data);
    const records = await repository.getAll();
    set({ records });
  },

  deleteRecord: async (id: number) => {
    await repository.delete(id);
    const records = await repository.getAll();
    set({ records });
  },

  setSearchQuery: (query: string) => {
    set({ searchQuery: query });
  },

  setSelectedProvider: (provider: OAuthProvider | null) => {
    set({ selectedProvider: provider });
  },
}));
