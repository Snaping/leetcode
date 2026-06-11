import { v4 as uuidv4 } from 'uuid';
import { db } from './database';
import type { LanguageId, Snippet } from '../types';

export interface NewSnippetInput {
  title: string;
  language: LanguageId;
  code: string;
  tagIds?: string[];
  sourceGistId?: string;
  gistUpdatedAt?: string;
}

/** 按更新时间倒序返回全部片段 */
export async function getAllSnippets(): Promise<Snippet[]> {
  return db.snippets.orderBy('updatedAt').reverse().toArray();
}

export async function createSnippet(input: NewSnippetInput): Promise<Snippet> {
  const now = Date.now();
  const snippet: Snippet = {
    id: uuidv4(),
    title: input.title,
    language: input.language,
    code: input.code,
    tagIds: input.tagIds ?? [],
    createdAt: now,
    updatedAt: now,
    sourceGistId: input.sourceGistId,
    gistUpdatedAt: input.gistUpdatedAt,
  };
  await db.snippets.put(snippet);
  return snippet;
}

export async function updateSnippet(
  id: string,
  patch: Partial<Omit<Snippet, 'id' | 'createdAt'>>,
): Promise<void> {
  await db.snippets.update(id, { ...patch, updatedAt: Date.now() });
}

export async function deleteSnippet(id: string): Promise<void> {
  await db.snippets.delete(id);
}

/** 批量插入/更新（gist 导入用），保留各自的 updatedAt */
export async function bulkUpsertSnippets(snippets: Snippet[]): Promise<void> {
  await db.snippets.bulkPut(snippets);
}

export async function getSnippetBySourceGistId(
  sourceGistId: string,
): Promise<Snippet | undefined> {
  return db.snippets.where('sourceGistId').equals(sourceGistId).first();
}
