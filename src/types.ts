// Core data types for the snippet manager

export type Language =
  | 'javascript'
  | 'typescript'
  | 'python'
  | 'java'
  | 'cpp'
  | 'csharp'
  | 'go'
  | 'rust'
  | 'html'
  | 'css'
  | 'sql'
  | 'shell'
  | 'json'
  | 'markdown'
  | 'other';

export const LANGUAGES: { value: Language; label: string; monacoLang: string }[] = [
  { value: 'javascript', label: 'JavaScript', monacoLang: 'javascript' },
  { value: 'typescript', label: 'TypeScript', monacoLang: 'typescript' },
  { value: 'python', label: 'Python', monacoLang: 'python' },
  { value: 'java', label: 'Java', monacoLang: 'java' },
  { value: 'cpp', label: 'C++', monacoLang: 'cpp' },
  { value: 'csharp', label: 'C#', monacoLang: 'csharp' },
  { value: 'go', label: 'Go', monacoLang: 'go' },
  { value: 'rust', label: 'Rust', monacoLang: 'rust' },
  { value: 'html', label: 'HTML', monacoLang: 'html' },
  { value: 'css', label: 'CSS', monacoLang: 'css' },
  { value: 'sql', label: 'SQL', monacoLang: 'sql' },
  { value: 'shell', label: 'Shell', monacoLang: 'shell' },
  { value: 'json', label: 'JSON', monacoLang: 'json' },
  { value: 'markdown', label: 'Markdown', monacoLang: 'markdown' },
  { value: 'other', label: 'Other', monacoLang: 'plaintext' },
];

export interface Tag {
  id: string;
  name: string;
  parentId: string | null; // null = root level tag
  color: string;
  children?: Tag[]; // for tree rendering
}

export interface CodeSnippet {
  id: string;
  title: string;
  language: Language;
  code: string;
  description: string;
  tags: string[]; // tag IDs
  createdAt: number;
  updatedAt: number;
  isFavorite: boolean;
  imports: string[]; // detected import paths
  gistId?: string; // linked GitHub gist ID
  gistFileSha?: string; // for sync tracking
}

export interface GistInfo {
  id: string;
  description: string;
  files: GistFile[];
  html_url: string;
  updated_at: string;
}

export interface GistFile {
  filename: string;
  language: string;
  raw_url: string;
  content?: string;
  sha?: string;
}

export interface ExecutionResult {
  output: string;
  error: string | null;
  duration: number;
}
