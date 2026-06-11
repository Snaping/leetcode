import { create } from 'zustand';
import type { LanguageId } from '../types';

export type EditorMode = 'view' | 'edit' | 'create';

interface UIState {
  selectedSnippetId: string | null;
  languageFilter: LanguageId | 'all';
  searchQuery: string;
  selectedTagId: string | null;
  mode: EditorMode;

  select: (id: string | null) => void;
  setLanguageFilter: (lang: LanguageId | 'all') => void;
  setSearchQuery: (q: string) => void;
  setSelectedTag: (id: string | null) => void;
  startCreate: () => void;
  startEdit: () => void;
  view: () => void;
}

export const useUIStore = create<UIState>((set) => ({
  selectedSnippetId: null,
  languageFilter: 'all',
  searchQuery: '',
  selectedTagId: null,
  mode: 'view',

  select: (id) => set({ selectedSnippetId: id, mode: 'view' }),
  setLanguageFilter: (languageFilter) => set({ languageFilter }),
  setSearchQuery: (searchQuery) => set({ searchQuery }),
  setSelectedTag: (selectedTagId) => set({ selectedTagId }),
  startCreate: () => set({ mode: 'create', selectedSnippetId: null }),
  startEdit: () => set({ mode: 'edit' }),
  view: () => set({ mode: 'view' }),
}));
