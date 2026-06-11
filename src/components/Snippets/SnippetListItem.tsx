import type { Snippet } from '../../types';
import { getLanguageMeta } from '../../lib/languages';

interface Props {
  snippet: Snippet;
  active: boolean;
  onClick: () => void;
}

export function SnippetListItem({ snippet, active, onClick }: Props) {
  const lang = getLanguageMeta(snippet.language);
  return (
    <button
      className={`snippet-item${active ? ' active' : ''}`}
      onClick={onClick}
    >
      <div className="snippet-item-title">{snippet.title || '(无标题)'}</div>
      <div className="snippet-item-meta">
        <span className="lang-badge">{lang.label}</span>
        {snippet.sourceGistId && <span className="gist-badge">gist</span>}
      </div>
    </button>
  );
}
