import { useState } from 'react';
import { useSnippetStore } from '../../store/useSnippetStore';
import { useTagStore } from '../../store/useTagStore';
import { useUIStore } from '../../store/useUIStore';
import { LANGUAGES } from '../../lib/languages';
import { MonacoEditor } from '../Editor/MonacoEditor';
import type { LanguageId } from '../../types';

export function SnippetEditor() {
  const mode = useUIStore((s) => s.mode);
  const selectedId = useUIStore((s) => s.selectedSnippetId);
  const view = useUIStore((s) => s.view);
  const select = useUIStore((s) => s.select);

  const editing = useSnippetStore((s) =>
    mode === 'edit' ? s.snippets.find((x) => x.id === selectedId) : undefined,
  );
  const create = useSnippetStore((s) => s.create);
  const update = useSnippetStore((s) => s.update);
  const allTags = useTagStore((s) => s.tags);

  const [title, setTitle] = useState(editing?.title ?? '');
  const [language, setLanguage] = useState<LanguageId>(
    editing?.language ?? 'javascript',
  );
  const [code, setCode] = useState(editing?.code ?? '');
  const [tagIds, setTagIds] = useState<string[]>(editing?.tagIds ?? []);

  const toggleTag = (id: string) => {
    setTagIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const handleSave = async () => {
    if (mode === 'edit' && editing) {
      await update(editing.id, { title, language, code, tagIds });
      view();
    } else {
      const created = await create({ title, language, code, tagIds });
      select(created.id);
    }
  };

  const handleCancel = () => {
    if (mode === 'edit' && editing) {
      view();
    } else {
      select(null);
    }
  };

  return (
    <div className="editor">
      <div className="editor-header">
        <h2>{mode === 'edit' ? '编辑片段' : '新建片段'}</h2>
        <div className="editor-actions">
          <button className="btn btn-sm" onClick={handleCancel}>
            取消
          </button>
          <button
            className="btn btn-sm btn-primary"
            onClick={handleSave}
            disabled={!title.trim()}
          >
            保存
          </button>
        </div>
      </div>

      <div className="editor-fields">
        <label className="field">
          <span>标题</span>
          <input
            className="input"
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            placeholder="片段标题"
            autoFocus
          />
        </label>

        <label className="field">
          <span>语言</span>
          <select
            className="input"
            value={language}
            onChange={(e) => setLanguage(e.target.value as LanguageId)}
          >
            {LANGUAGES.map((l) => (
              <option key={l.id} value={l.id}>
                {l.label}
              </option>
            ))}
          </select>
        </label>

        <div className="field tag-select-field">
          <span>标签</span>
          <div className="tag-checkboxes">
            {allTags.length === 0 && (
              <span className="empty-sm">暂无标签（可在左侧创建）</span>
            )}
            {allTags.map((t) => (
              <label key={t.id} className="tag-checkbox">
                <input
                  type="checkbox"
                  checked={tagIds.includes(t.id)}
                  onChange={() => toggleTag(t.id)}
                />
                {t.name}
              </label>
            ))}
          </div>
        </div>
      </div>

      <div className="field field-grow">
        <span>代码</span>
        <div className="monaco-wrap">
          <MonacoEditor value={code} language={language} onChange={setCode} />
        </div>
      </div>
    </div>
  );
}
