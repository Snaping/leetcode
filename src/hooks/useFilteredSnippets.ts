import { useMemo } from 'react';
import { useSnippetStore } from '../store/useSnippetStore';
import { useTagStore } from '../store/useTagStore';
import { useUIStore } from '../store/useUIStore';
import { collectDescendantIds } from '../db/tags';
import { searchSnippets } from '../lib/search';
import type { Snippet } from '../types';

/**
 * 组合过滤管线：语言筛选 → 标签筛选（含后代）→ 模糊搜索排序。
 */
export function useFilteredSnippets(): Snippet[] {
  const snippets = useSnippetStore((s) => s.snippets);
  const tags = useTagStore((s) => s.tags);
  const languageFilter = useUIStore((s) => s.languageFilter);
  const selectedTagId = useUIStore((s) => s.selectedTagId);
  const searchQuery = useUIStore((s) => s.searchQuery);

  return useMemo(() => {
    let result = snippets;

    if (languageFilter !== 'all') {
      result = result.filter((s) => s.language === languageFilter);
    }

    if (selectedTagId) {
      const ids = new Set(collectDescendantIds(tags, selectedTagId));
      result = result.filter((s) => s.tagIds.some((t) => ids.has(t)));
    }

    if (searchQuery.trim()) {
      result = searchSnippets(result, searchQuery, tags);
    }

    return result;
  }, [snippets, tags, languageFilter, selectedTagId, searchQuery]);
}
