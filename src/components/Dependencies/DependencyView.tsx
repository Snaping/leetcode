import { useMemo } from 'react';
import { useSnippetStore } from '../../store/useSnippetStore';
import { useUIStore } from '../../store/useUIStore';
import { getSnippetDependencies } from '../../lib/dependency';

export function DependencyView({ snippetId }: { snippetId: string }) {
  const snippets = useSnippetStore((s) => s.snippets);
  const select = useUIStore((s) => s.select);

  const deps = useMemo(
    () => getSnippetDependencies(snippetId, snippets),
    [snippetId, snippets],
  );
  const titleById = useMemo(
    () => new Map(snippets.map((s) => [s.id, s.title])),
    [snippets],
  );

  const hasAny =
    deps.dependsOn.length > 0 ||
    deps.dependedBy.length > 0 ||
    deps.externalModules.length > 0;

  if (!hasAny) return null;

  return (
    <div className="dep-view">
      {deps.dependsOn.length > 0 && (
        <div className="dep-group">
          <span className="dep-title">依赖 ({deps.dependsOn.length})</span>
          <div className="dep-items">
            {deps.dependsOn.map((e) => (
              <button
                key={`${e.to}-${e.module}`}
                className="dep-item"
                onClick={() => select(e.to)}
                title={`via ${e.module}`}
              >
                {titleById.get(e.to) ?? '(未知)'}
                <span className="dep-mod">via {e.module}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {deps.dependedBy.length > 0 && (
        <div className="dep-group">
          <span className="dep-title">被依赖 ({deps.dependedBy.length})</span>
          <div className="dep-items">
            {deps.dependedBy.map((e) => (
              <button
                key={`${e.from}-${e.module}`}
                className="dep-item"
                onClick={() => select(e.from)}
                title={`via ${e.module}`}
              >
                {titleById.get(e.from) ?? '(未知)'}
                <span className="dep-mod">via {e.module}</span>
              </button>
            ))}
          </div>
        </div>
      )}

      {deps.externalModules.length > 0 && (
        <div className="dep-group">
          <span className="dep-title">外部模块</span>
          <div className="dep-items">
            {deps.externalModules.map((m) => (
              <span key={m} className="dep-ext">
                {m}
              </span>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}
