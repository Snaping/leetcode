import { useSnippetStore } from '../../store/useSnippetStore';
import { useUIStore } from '../../store/useUIStore';
import { getLanguageMeta } from '../../lib/languages';
import type { LanguageId } from '../../types';

export function LanguageFilter() {
  const snippets = useSnippetStore((s) => s.snippets);
  const languageFilter = useUIStore((s) => s.languageFilter);
  const setLanguageFilter = useUIStore((s) => s.setLanguageFilter);

  // 仅列出实际使用到的语言，避免一长串无关项
  const usedLangs = Array.from(new Set(snippets.map((s) => s.language))).sort();

  return (
    <select
      className="input language-filter"
      value={languageFilter}
      onChange={(e) => setLanguageFilter(e.target.value as LanguageId | 'all')}
    >
      <option value="all">全部语言</option>
      {usedLangs.map((id) => (
        <option key={id} value={id}>
          {getLanguageMeta(id).label}
        </option>
      ))}
    </select>
  );
}
