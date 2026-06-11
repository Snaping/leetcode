import type { LanguageId } from '../types';

export interface LanguageMeta {
  id: LanguageId;
  label: string;
  /** Monaco editor language id */
  monaco: string;
  /** 关联文件扩展名（用于从 gist filename 推断语言） */
  extensions: string[];
  /** 是否可在沙盒中运行（仅 JS/TS） */
  runnable: boolean;
}

export const LANGUAGES: LanguageMeta[] = [
  { id: 'javascript', label: 'JavaScript', monaco: 'javascript', extensions: ['.js', '.mjs', '.cjs', '.jsx'], runnable: true },
  { id: 'typescript', label: 'TypeScript', monaco: 'typescript', extensions: ['.ts', '.tsx'], runnable: true },
  { id: 'python', label: 'Python', monaco: 'python', extensions: ['.py'], runnable: false },
  { id: 'java', label: 'Java', monaco: 'java', extensions: ['.java'], runnable: false },
  { id: 'cpp', label: 'C++', monaco: 'cpp', extensions: ['.cpp', '.cc', '.cxx', '.h', '.hpp'], runnable: false },
  { id: 'csharp', label: 'C#', monaco: 'csharp', extensions: ['.cs'], runnable: false },
  { id: 'go', label: 'Go', monaco: 'go', extensions: ['.go'], runnable: false },
  { id: 'rust', label: 'Rust', monaco: 'rust', extensions: ['.rs'], runnable: false },
  { id: 'php', label: 'PHP', monaco: 'php', extensions: ['.php'], runnable: false },
  { id: 'ruby', label: 'Ruby', monaco: 'ruby', extensions: ['.rb'], runnable: false },
  { id: 'json', label: 'JSON', monaco: 'json', extensions: ['.json'], runnable: false },
  { id: 'markdown', label: 'Markdown', monaco: 'markdown', extensions: ['.md', '.markdown'], runnable: false },
  { id: 'html', label: 'HTML', monaco: 'html', extensions: ['.html', '.htm'], runnable: false },
  { id: 'css', label: 'CSS', monaco: 'css', extensions: ['.css'], runnable: false },
  { id: 'sql', label: 'SQL', monaco: 'sql', extensions: ['.sql'], runnable: false },
  { id: 'shell', label: 'Shell', monaco: 'shell', extensions: ['.sh', '.bash', '.zsh'], runnable: false },
  { id: 'yaml', label: 'YAML', monaco: 'yaml', extensions: ['.yml', '.yaml'], runnable: false },
  { id: 'plaintext', label: 'Plain Text', monaco: 'plaintext', extensions: ['.txt'], runnable: false },
];

export const LANGUAGE_MAP: Record<LanguageId, LanguageMeta> = Object.fromEntries(
  LANGUAGES.map((l) => [l.id, l]),
) as Record<LanguageId, LanguageMeta>;

export function getLanguageMeta(id: LanguageId): LanguageMeta {
  return LANGUAGE_MAP[id] ?? LANGUAGE_MAP.plaintext;
}

export function isRunnable(id: LanguageId): boolean {
  return getLanguageMeta(id).runnable;
}

/** 按文件名扩展名推断语言 */
export function languageFromFilename(filename: string): LanguageId {
  const lower = filename.toLowerCase();
  const dot = lower.lastIndexOf('.');
  if (dot >= 0) {
    const ext = lower.slice(dot);
    const found = LANGUAGES.find((l) => l.extensions.includes(ext));
    if (found) return found.id;
  }
  return 'plaintext';
}

/** 从 gist 的 language 字段（如 "JavaScript"）+ filename 归一化到 LanguageId */
export function languageFromGist(
  gistLanguage: string | null,
  filename: string,
): LanguageId {
  if (gistLanguage) {
    const norm = gistLanguage.toLowerCase();
    const byLabel = LANGUAGES.find(
      (l) => l.label.toLowerCase() === norm || l.id === norm,
    );
    if (byLabel) return byLabel.id;
  }
  return languageFromFilename(filename);
}
