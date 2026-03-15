import { create } from 'zustand';
import { ReflectionDraft, ReflectionRecord, ReflectionType, TranscriptionSource } from '../models/types';
import * as db from '../services/database';

interface ReflectionStore {
  drafts: ReflectionDraft[];
  records: ReflectionRecord[];
  isLoading: boolean;

  // Load
  loadDrafts: () => Promise<void>;
  loadRecords: () => Promise<void>;

  // Drafts
  createDraft: (
    type: ReflectionType,
    source: TranscriptionSource,
    content?: Record<string, string>
  ) => Promise<string>;
  updateDraft: (id: string, content: Record<string, string>) => Promise<void>;
  deleteDraft: (id: string) => Promise<void>;
  getActiveDraftForType: (type: ReflectionType) => Promise<ReflectionDraft | null>;

  // Finalize
  finalizeDraft: (draftId: string) => Promise<ReflectionRecord>;

  // Records
  getRecord: (id: string) => Promise<ReflectionRecord | null>;
  deleteRecord: (id: string) => Promise<void>;
  searchRecords: (query: string) => Promise<ReflectionRecord[]>;
  getRecordsByType: (type: ReflectionType) => Promise<ReflectionRecord[]>;
}

export const useReflectionStore = create<ReflectionStore>((set, get) => ({
  drafts: [],
  records: [],
  isLoading: false,

  loadDrafts: async () => {
    const drafts = await db.getAllDrafts();
    set({ drafts });
  },

  loadRecords: async () => {
    set({ isLoading: true });
    const records = await db.getAllRecords();
    set({ records, isLoading: false });
  },

  createDraft: async (type, source, content) => {
    const draft = await db.createDraft(type, source, content);
    set((state) => ({ drafts: [draft, ...state.drafts] }));
    return draft.id;
  },

  updateDraft: async (id, content) => {
    await db.updateDraft(id, content);
    set((state) => ({
      drafts: state.drafts.map((d) =>
        d.id === id ? { ...d, content: JSON.stringify(content), updated_at: new Date().toISOString() } : d
      ),
    }));
  },

  deleteDraft: async (id) => {
    await db.deleteDraft(id);
    set((state) => ({ drafts: state.drafts.filter((d) => d.id !== id) }));
  },

  getActiveDraftForType: async (type) => {
    return db.getActiveDraftForType(type);
  },

  finalizeDraft: async (draftId) => {
    const record = await db.finalizeDraft(draftId);
    set((state) => ({
      drafts: state.drafts.filter((d) => d.id !== draftId),
      records: [record, ...state.records],
    }));
    return record;
  },

  getRecord: async (id) => {
    return db.getRecord(id);
  },

  deleteRecord: async (id) => {
    await db.deleteRecord(id);
    set((state) => ({ records: state.records.filter((r) => r.id !== id) }));
  },

  searchRecords: async (query) => {
    return db.searchRecords(query);
  },

  getRecordsByType: async (type) => {
    return db.getRecordsByType(type);
  },
}));
