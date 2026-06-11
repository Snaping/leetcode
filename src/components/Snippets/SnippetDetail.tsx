import { useState } from 'react';
import { useSnippetStore } from '../../store/useSnippetStore';
import { useUIStore } from '../../store/useUIStore';
import { getLanguageMeta } from '../../lib/languages';
import { copyToClipboard } from '../../lib/clipboard';
import { MonacoEditor } from '../Editor/MonacoEditor';
import { DependencyView } from '../Dependencies/DependencyView';

export function SnippetDetail() {
  const selectedId = useUIStore((s) => s.selectedSnippetId);
  const startEdit = useUIStore((s) => s.startEdit);
  const snippet = useSnippetStore((s) =>
    s.snippets.find((x) => x.id === selectedId),
  );
  const remove = useSnippetStore((s) => s.remove);
  const [copied, setCopied] = useState(false);

  if (!snippet) {
    return <div className="detail-empty">从左侧选择一个片段查看详情</div>;
  }

  const lang = getLanguageMeta(snippet.language);

  const handleCopy = async () => {
    const ok = await copyToClipboard(snippet.code);
    if (ok) {
      setCopied(true);
      setTimeout(() => setCopied(false), 1500);
    }
  };

  const handleDelete = async () => {
    if (confirm(`确定删除片段「${snippet.title}」？`)) {
      await remove(snippet.id);
      useUIStore.getState().select(null);
    }
  };

  return (
    <div className="detail">
      <div className="detail-header">
        <h2 className="detail-title">{snippet.title || '(无标题)'}</h2>
        <div className="detail-actions">
          <button className="btn btn-sm" onClick={handleCopy}>
            {copied ? '已复制' : '复制'}
          </button>
          <button className="btn btn-sm" onClick={startEdit}>
            编辑
          </button>
          <button className="btn btn-sm btn-danger" onClick={handleDelete}>
            删除
          </button>
        </div>
      </div>

      <div className="detail-meta">
        <span className="lang-badge">{lang.label}</span>
      </div>

      <div className="monaco-wrap detail-code">
        <MonacoEditor
          value={snippet.code}
          language={snippet.language}
          readOnly
        />
      </div>

      <DependencyView snippetId={snippet.id} />
    </div>
  );
}
