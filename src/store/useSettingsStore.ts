import { create } from 'zustand';
import type { Settings } from '../types';
import * as settingsDb from '../db/settings';

export type SyncState = 'idle' | 'syncing' | 'error';

interface SettingsStoreState {
  settings: Settings | null;
  syncState: SyncState;
  lastError: string | null;
  load: () => Promise<void>;
  save: (patch: Partial<Omit<Settings, 'id'>>) => Promise<void>;
  setSyncState: (state: SyncState, error?: string | null) => void;
}

export const useSettingsStore = create<SettingsStoreState>((set) => ({
  settings: null,
  syncState: 'idle',
  lastError: null,

  load: async () => {
    const settings = await settingsDb.getSettings();
    set({ settings });
  },

  save: async (patch) => {
    const settings = await settingsDb.saveSettings(patch);
    set({ settings });
  },

  setSyncState: (syncState, error = null) =>
    set({ syncState, lastError: error }),
}));
