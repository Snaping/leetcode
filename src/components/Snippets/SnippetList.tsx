import { useSnippetStore } from '../../store/useSnippetStore';
import { useUIStore } from '../../store/useUIStore';
import { useFilteredSnippets } from '../../hooks/useFilteredSnippets';
import { SnippetListItem } from './SnippetListItem';

export function SnippetList() {
  const loaded = useSnippetStore((s) => s.loaded);
  const totalCount = useSnippetStore((s) => s.snippets.length);
  const snippets = useFilteredSnippets();
  const selectedId = useUIStore((s) => s.selectedSnippetId);
  const select = useUIStore((s) => s.select);

  return (
    <div className="snippet-list">
      <div className="snippet-list-head">
        片段 <span className="count">{snippets.length}</span>
        {snippets.length !== totalCount && (
          <span className="count-total"> / {totalCount}</span>
        )}
      </div>
      <div className="snippet-list-body">
        {!loaded && <div className="empty">加载中…</div>}
        {loaded && snippets.length === 0 && (
          <div className="empty">
            {totalCount === 0
              ? '还没有片段，点击「+ 新建」开始'
              : '没有匹配的片段'}
          </div>
        )}
        {snippets.map((s) => (
          <SnippetListItem
            key={s.id}
            snippet={s}
            active={s.id === selectedId}
            onClick={() => select(s.id)}
          />
        ))}
      </div>
    </div>
  );
}
