import Editor from '@monaco-editor/react';
import { getLanguageMeta } from '../../lib/languages';
import type { LanguageId } from '../../types';

interface Props {
  value: string;
  language: LanguageId;
  onChange?: (value: string) => void;
  readOnly?: boolean;
  height?: string | number;
}

/**
 * Monaco 编辑器封装。
 * 默认通过 @monaco-editor/react 的 CDN loader 加载 monaco；
 * JS/TS 自带语言服务（语法高亮 + 自动补全），其它语言提供语法高亮。
 */
export function MonacoEditor({
  value,
  language,
  onChange,
  readOnly = false,
  height = '100%',
}: Props) {
  const monacoLang = getLanguageMeta(language).monaco;

  return (
    <Editor
      height={height}
      language={monacoLang}
      value={value}
      theme="vs-dark"
      loading={<div className="empty">编辑器加载中…</div>}
      onChange={(v) => onChange?.(v ?? '')}
      options={{
        readOnly,
        minimap: { enabled: false },
        fontSize: 13,
        scrollBeyondLastLine: false,
        automaticLayout: true,
        tabSize: 2,
        wordWrap: 'on',
        smoothScrolling: true,
        fixedOverflowWidgets: true,
      }}
    />
  );
}
