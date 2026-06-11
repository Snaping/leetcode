import { v4 as uuidv4 } from 'uuid';
import { db } from './database';
import type { Tag, TagNode } from '../types';

export async function getAllTags(): Promise<Tag[]> {
  return db.tags.toArray();
}

export async function createTag(
  name: string,
  parentId: string | null = null,
): Promise<Tag> {
  const tag: Tag = { id: uuidv4(), name, parentId };
  await db.tags.put(tag);
  return tag;
}

export async function renameTag(id: string, name: string): Promise<void> {
  await db.tags.update(id, { name });
}

/**
 * 删除标签：递归删除其所有后代标签，并从所有片段的 tagIds 中移除这些 id。
 * 用事务保证一致性。
 */
export async function deleteTag(id: string): Promise<void> {
  const allTags = await db.tags.toArray();
  const toDelete = collectDescendantIds(allTags, id); // 含自身

  await db.transaction('rw', db.tags, db.snippets, async () => {
    await db.tags.bulkDelete(toDelete);

    const affected = await db.snippets
      .filter((s) => s.tagIds.some((t) => toDelete.includes(t)))
      .toArray();
    for (const s of affected) {
      await db.snippets.update(s.id, {
        tagIds: s.tagIds.filter((t) => !toDelete.includes(t)),
      });
    }
  });
}

/** 由扁平标签列表构建树（按 name 排序） */
export function buildTagTree(tags: Tag[]): TagNode[] {
  const byId = new Map<string, TagNode>();
  tags.forEach((t) => byId.set(t.id, { ...t, children: [] }));

  const roots: TagNode[] = [];
  byId.forEach((node) => {
    if (node.parentId && byId.has(node.parentId)) {
      byId.get(node.parentId)!.children.push(node);
    } else {
      roots.push(node);
    }
  });

  const sortRec = (nodes: TagNode[]) => {
    nodes.sort((a, b) => a.name.localeCompare(b.name));
    nodes.forEach((n) => sortRec(n.children));
  };
  sortRec(roots);
  return roots;
}

/** 收集某标签及其所有后代的 id（含自身） */
export function collectDescendantIds(tags: Tag[], rootId: string): string[] {
  const childrenOf = new Map<string, string[]>();
  tags.forEach((t) => {
    if (t.parentId) {
      const arr = childrenOf.get(t.parentId) ?? [];
      arr.push(t.id);
      childrenOf.set(t.parentId, arr);
    }
  });

  const result: string[] = [];
  const stack = [rootId];
  while (stack.length) {
    const cur = stack.pop()!;
    result.push(cur);
    const kids = childrenOf.get(cur);
    if (kids) stack.push(...kids);
  }
  return result;
}
