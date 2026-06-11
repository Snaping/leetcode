import { create } from 'zustand';
import type { Tag, TagNode } from '../types';
import * as tagsDb from '../db/tags';

interface TagState {
  tags: Tag[];
  tree: TagNode[];
  load: () => Promise<void>;
  addTag: (name: string, parentId?: string | null) => Promise<Tag>;
  renameTag: (id: string, name: string) => Promise<void>;
  deleteTag: (id: string) => Promise<void>;
}

export const useTagStore = create<TagState>((set, get) => ({
  tags: [],
  tree: [],

  load: async () => {
    const tags = await tagsDb.getAllTags();
    set({ tags, tree: tagsDb.buildTagTree(tags) });
  },

  addTag: async (name, parentId = null) => {
    const tag = await tagsDb.createTag(name, parentId);
    await get().load();
    return tag;
  },

  renameTag: async (id, name) => {
    await tagsDb.renameTag(id, name);
    await get().load();
  },

  deleteTag: async (id) => {
    await tagsDb.deleteTag(id);
    await get().load();
  },
}));
