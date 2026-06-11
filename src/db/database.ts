import Dexie, { type Table } from 'dexie';
import type { Snippet, Tag, Settings } from '../types';

/**
 * IndexedDB（通过 Dexie 封装）。
 * snippets 表的 *tagIds 为多值索引，支持按单个 tagId 高效查询。
 */
export class SnippetDB extends Dexie {
  snippets!: Table<Snippet, string>;
  tags!: Table<Tag, string>;
  settings!: Table<Settings, string>;

  constructor() {
    super('snippet-manager');
    this.version(1).stores({
      snippets: 'id, language, updatedAt, sourceGistId, *tagIds',
      tags: 'id, parentId, name',
      settings: 'id',
    });
  }
}

export const db = new SnippetDB();
