import { create } from 'zustand';
import type { Snippet } from '../types';
import * as snippetsDb from '../db/snippets';
import type { NewSnippetInput } from '../db/snippets';

interface SnippetState {
  snippets: Snippet[];
  loaded: boolean;
  load: () => Promise<void>;
  create: (input: NewSnippetInput) => Promise<Snippet>;
  update: (
    id: string,
    patch: Partial<Omit<Snippet, 'id' | 'createdAt'>>,
  ) => Promise<void>;
  remove: (id: string) => Promise<void>;
  bulkUpsert: (snippets: Snippet[]) => Promise<void>;
}

export const useSnippetStore = create<SnippetState>((set, get) => ({
  snippets: [],
  loaded: false,

  load: async () => {
    const snippets = await snippetsDb.getAllSnippets();
    set({ snippets, loaded: true });
  },

  create: async (input) => {
    const snippet = await snippetsDb.createSnippet(input);
    await get().load();
    return snippet;
  },

  update: async (id, patch) => {
    await snippetsDb.updateSnippet(id, patch);
    await get().load();
  },

  remove: async (id) => {
    await snippetsDb.deleteSnippet(id);
    set((st) => ({ snippets: st.snippets.filter((s) => s.id !== id) }));
  },

  bulkUpsert: async (snippets) => {
    await snippetsDb.bulkUpsertSnippets(snippets);
    await get().load();
  },
}));
