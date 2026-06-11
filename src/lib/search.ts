import Fuse from 'fuse.js';
import type { Snippet, Tag } from '../types';

interface SearchableSnippet extends Snippet {
  tagNames: string;
}

/** 对片段做模糊搜索（标题/代码/标签名），返回按相关度排序的片段；空查询原样返回 */
export function searchSnippets(
  snippets: Snippet[],
  query: string,
  tags: Tag[],
): Snippet[] {
  if (!query.trim()) return snippets;

  const tagNameById = new Map(tags.map((t) => [t.id, t.name]));
  const searchable: SearchableSnippet[] = snippets.map((s) => ({
    ...s,
    tagNames: s.tagIds
      .map((id) => tagNameById.get(id) ?? '')
      .filter(Boolean)
      .join(' '),
  }));

  const fuse = new Fuse(searchable, {
    keys: [
      { name: 'title', weight: 2 },
      { name: 'tagNames', weight: 1.5 },
      { name: 'code', weight: 1 },
    ],
    threshold: 0.4,
    ignoreLocation: true,
    minMatchCharLength: 2,
  });

  return fuse.search(query).map((r) => {
    // 去掉临时 tagNames 字段，返回原始 Snippet
    const { tagNames: _omit, ...snippet } = r.item;
    void _omit;
    return snippet;
  });
}
