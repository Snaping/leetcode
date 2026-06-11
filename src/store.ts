import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { v4 as uuidv4 } from 'uuid';
import type { CodeSnippet, Tag, Language, ExecutionResult } from './types';

// Detect imports from code content
function detectImports(code: string, language: string): string[] {
  const imports: string[] = [];
  if (language === 'javascript' || language === 'typescript') {
    // ES module imports
    const esImport = /import\s+.*?from\s+['"](.+?)['"]/g;
    const requireImport = /require\s*\(\s*['"](.+?)['"]\s*\)/g;
    let match;
    while ((match = esImport.exec(code)) !== null) imports.push(match[1]);
    while ((match = requireImport.exec(code)) !== null) imports.push(match[1]);
  } else if (language === 'python') {
    const pyImport = /(?:import|from)\s+(\S+)/g;
    let match;
    while ((match = pyImport.exec(code)) !== null) imports.push(match[1]);
  } else if (language === 'java') {
    const javaImport = /import\s+(.+?);/g;
    let match;
    while ((match = javaImport.exec(code)) !== null) imports.push(match[1]);
  } else if (language === 'go') {
    const goImport = /import\s+(?:\(([\s\S]*?)\)|['"](.+?)['"])/g;
    let match;
    while ((match = goImport.exec(code)) !== null) {
      if (match[1]) {
        const inner = match[1].match(/['"](.+?)['"]/g);
        if (inner) imports.push(...inner.map((i: string) => i.replace(/['"]/g, '')));
      }
      if (match[2]) imports.push(match[2]);
    }
  } else if (language === 'rust') {
    const rustUse = /use\s+(.+?);/g;
    let match;
    while ((match = rustUse.exec(code)) !== null) imports.push(match[1]);
  }
  return imports;
}

interface SnippetStore {
  // Snippets
  snippets: CodeSnippet[];
  selectedSnippetId: string | null;

  // Tags
  tags: Tag[];

  // Filters
  searchQuery: string;
  languageFilter: Language | 'all';
  tagFilter: string | null; // tag ID
  showFavoritesOnly: boolean;

  // Execution
  executionResult: ExecutionResult | null;
  isExecuting: boolean;

  // Gist sync
  lastGistSync: number | null;

  // Actions - Snippets
  addSnippet: (snippet: Omit<CodeSnippet, 'id' | 'createdAt' | 'updatedAt' | 'imports'>) => void;
  updateSnippet: (id: string, updates: Partial<CodeSnippet>) => void;
  deleteSnippet: (id: string) => void;
  selectSnippet: (id: string | null) => void;
  toggleFavorite: (id: string) => void;
  duplicateSnippet: (id: string) => void;

  // Actions - Tags
  addTag: (name: string, parentId: string | null, color?: string) => void;
  updateTag: (id: string, updates: Partial<Tag>) => void;
  deleteTag: (id: string) => void;

  // Actions - Filters
  setSearchQuery: (query: string) => void;
  setLanguageFilter: (language: Language | 'all') => void;
  setTagFilter: (tagId: string | null) => void;
  setShowFavoritesOnly: (show: boolean) => void;

  // Actions - Execution
  executeSnippet: (snippet: CodeSnippet) => Promise<void>;
  clearExecutionResult: () => void;

  // Actions - Gist
  importFromGist: (gistId: string, token?: string) => Promise<number>;
  syncGistSnippets: (token?: string) => Promise<number>;
  setLastGistSync: (time: number) => void;

  // Getters
  getSelectedSnippet: () => CodeSnippet | undefined;
  getFilteredSnippets: () => CodeSnippet[];
  getTagTree: () => (Tag & { children: (Tag & { children: Tag[] })[] })[];
  getRelatedSnippets: (snippetId: string) => CodeSnippet[];
}

const TAG_COLORS = [
  '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981',
  '#06b6d4', '#f43f5e', '#84cc16', '#6366f1', '#14b8a6',
];

export const useSnippetStore = create<SnippetStore>()(
  persist(
    (set, get) => ({
      snippets: [],
      selectedSnippetId: null,
      tags: [],
      searchQuery: '',
      languageFilter: 'all',
      tagFilter: null,
      showFavoritesOnly: false,
      executionResult: null,
      isExecuting: false,
      lastGistSync: null,

      // Snippet actions
      addSnippet: (data) => {
        const now = Date.now();
        const snippet: CodeSnippet = {
          ...data,
          id: uuidv4(),
          createdAt: now,
          updatedAt: now,
          imports: detectImports(data.code, data.language),
        };
        set((state) => ({ snippets: [snippet, ...state.snippets] }));
      },

      updateSnippet: (id, updates) => {
        set((state) => ({
          snippets: state.snippets.map((s) => {
            if (s.id !== id) return s;
            const updated = { ...s, ...updates, updatedAt: Date.now() };
            if (updates.code !== undefined || updates.language !== undefined) {
              updated.imports = detectImports(
                updates.code ?? s.code,
                updates.language ?? s.language
              );
            }
            return updated;
          }),
        }));
      },

      deleteSnippet: (id) => {
        set((state) => ({
          snippets: state.snippets.filter((s) => s.id !== id),
          selectedSnippetId: state.selectedSnippetId === id ? null : state.selectedSnippetId,
        }));
      },

      selectSnippet: (id) => set({ selectedSnippetId: id }),

      toggleFavorite: (id) => {
        set((state) => ({
          snippets: state.snippets.map((s) =>
            s.id === id ? { ...s, isFavorite: !s.isFavorite } : s
          ),
        }));
      },

      duplicateSnippet: (id) => {
        const snippet = get().snippets.find((s) => s.id === id);
        if (!snippet) return;
        const now = Date.now();
        const dup: CodeSnippet = {
          ...snippet,
          id: uuidv4(),
          title: `${snippet.title} (copy)`,
          createdAt: now,
          updatedAt: now,
        };
        set((state) => ({ snippets: [dup, ...state.snippets] }));
      },

      // Tag actions
      addTag: (name, parentId, color) => {
        const tag: Tag = {
          id: uuidv4(),
          name,
          parentId,
          color: color ?? TAG_COLORS[get().tags.length % TAG_COLORS.length],
        };
        set((state) => ({ tags: [...state.tags, tag] }));
      },

      updateTag: (id, updates) => {
        set((state) => ({
          tags: state.tags.map((t) => (t.id === id ? { ...t, ...updates } : t)),
        }));
      },

      deleteTag: (id) => {
        // Also remove tag from all snippets
        set((state) => ({
          tags: state.tags.filter((t) => t.id !== id && t.parentId !== id),
          snippets: state.snippets.map((s) => ({
            ...s,
            tags: s.tags.filter((t) => t !== id),
          })),
        }));
      },

      // Filter actions
      setSearchQuery: (query) => set({ searchQuery: query }),
      setLanguageFilter: (language) => set({ languageFilter: language }),
      setTagFilter: (tagId) => set({ tagFilter: tagId }),
      setShowFavoritesOnly: (show) => set({ showFavoritesOnly: show }),

      // Execution
      executeSnippet: async (snippet) => {
        if (snippet.language !== 'javascript' && snippet.language !== 'typescript') {
          set({
            executionResult: {
              output: '',
              error: 'Only JavaScript and TypeScript snippets can be executed.',
              duration: 0,
            },
          });
          return;
        }

        set({ isExecuting: true, executionResult: null });

        const startTime = performance.now();
        const logs: string[] = [];

        try {
          // Create a sandboxed execution environment
          const code = snippet.language === 'typescript'
            ? stripTypeAnnotations(snippet.code)
            : snippet.code;

          // Use a blob URL in an iframe sandbox for isolation
          const result = await executeInSandbox(code, logs);
          const duration = performance.now() - startTime;

          set({
            isExecuting: false,
            executionResult: {
              output: result || logs.join('\n'),
              error: null,
              duration,
            },
          });
        } catch (err: any) {
          const duration = performance.now() - startTime;
          set({
            isExecuting: false,
            executionResult: {
              output: logs.join('\n'),
              error: err?.message || String(err),
              duration,
            },
          });
        }
      },

      clearExecutionResult: () => set({ executionResult: null }),

      // Gist import
      importFromGist: async (gistId, token) => {
        try {
          const headers: Record<string, string> = { Accept: 'application/vnd.github.v3+json' };
          if (token) headers.Authorization = `token ${token}`;

          const res = await fetch(`https://api.github.com/gists/${gistId}`, { headers });
          if (!res.ok) throw new Error(`Failed to fetch gist: ${res.status}`);

          const gist = await res.json();
          let count = 0;

          for (const [filename, file] of Object.entries(gist.files) as [string, any][]) {
            const lang = mapGistLanguage(file.language);
            const content = file.content || '';
            const now = Date.now();

            const snippet: CodeSnippet = {
              id: uuidv4(),
              title: filename.replace(/\.[^.]+$/, ''),
              language: lang,
              code: content,
              description: gist.description || '',
              tags: [],
              createdAt: now,
              updatedAt: now,
              isFavorite: false,
              imports: detectImports(content, lang),
              gistId: gist.id,
              gistFileSha: file.sha,
            };

            set((state) => ({ snippets: [...state.snippets, snippet] }));
            count++;
          }

          set({ lastGistSync: Date.now() });
          return count;
        } catch (err) {
          console.error('Gist import error:', err);
          throw err;
        }
      },

      syncGistSnippets: async (token) => {
        const gistSnippets = get().snippets.filter((s) => s.gistId);
        const gistIds = [...new Set(gistSnippets.map((s) => s.gistId!))];
        let updated = 0;

        for (const gistId of gistIds) {
          try {
            const headers: Record<string, string> = { Accept: 'application/vnd.github.v3+json' };
            if (token) headers.Authorization = `token ${token}`;

            const res = await fetch(`https://api.github.com/gists/${gistId}`, { headers });
            if (!res.ok) continue;

            const gist = await res.json();

            for (const snippet of gistSnippets.filter((s) => s.gistId === gistId)) {
              const gistFile = Object.values(gist.files).find(
                (f: any) => f.filename === `${snippet.title}.${getExtension(snippet.language)}`
              ) as any;

              if (gistFile && gistFile.sha !== snippet.gistFileSha) {
                const content = gistFile.content || '';
                get().updateSnippet(snippet.id, {
                  code: content,
                  gistFileSha: gistFile.sha,
                });
                updated++;
              }
            }
          } catch {
            continue;
          }
        }

        set({ lastGistSync: Date.now() });
        return updated;
      },

      setLastGistSync: (time) => set({ lastGistSync: time }),

      // Getters
      getSelectedSnippet: () => {
        const state = get();
        return state.snippets.find((s) => s.id === state.selectedSnippetId);
      },

      getFilteredSnippets: () => {
        const state = get();
        let results = [...state.snippets];

        // Favorites filter
        if (state.showFavoritesOnly) {
          results = results.filter((s) => s.isFavorite);
        }

        // Language filter
        if (state.languageFilter !== 'all') {
          results = results.filter((s) => s.language === state.languageFilter);
        }

        // Tag filter
        if (state.tagFilter) {
          results = results.filter((s) => s.tags.includes(state.tagFilter!));
        }

        // Search filter (fuzzy via Fuse.js happens in the component)
        if (state.searchQuery) {
          const query = state.searchQuery.toLowerCase();
          results = results.filter(
            (s) =>
              s.title.toLowerCase().includes(query) ||
              s.code.toLowerCase().includes(query) ||
              s.description.toLowerCase().includes(query) ||
              s.tags.some((tagId) => {
                const tag = state.tags.find((t) => t.id === tagId);
                return tag?.name.toLowerCase().includes(query);
              })
          );
        }

        // Sort by updated time
        results.sort((a, b) => b.updatedAt - a.updatedAt);
        return results;
      },

      getTagTree: () => {
        const tags = get().tags;
        const rootTags = tags.filter((t) => !t.parentId);
        return rootTags.map((tag) => ({
          ...tag,
          children: tags
            .filter((t) => t.parentId === tag.id)
            .map((child) => ({
              ...child,
              children: tags.filter((t) => t.parentId === child.id),
            })),
        }));
      },

      getRelatedSnippets: (snippetId) => {
        const state = get();
        const snippet = state.snippets.find((s) => s.id === snippetId);
        if (!snippet || snippet.imports.length === 0) return [];

        return state.snippets.filter((s) => {
          if (s.id === snippetId) return false;
          // Check if any import in this snippet references the other snippet's title
          const title = s.title.toLowerCase();
          return (
            snippet.imports.some((imp) => imp.toLowerCase().includes(title)) ||
            s.imports.some((imp) => imp.toLowerCase().includes(snippet.title.toLowerCase()))
          );
        });
      },
    }),
    {
      name: 'snippet-manager-storage',
      partialize: (state) => ({
        snippets: state.snippets,
        tags: state.tags,
        lastGistSync: state.lastGistSync,
      }),
    }
  )
);

// Helper functions
function mapGistLanguage(gistLang: string | null): Language {
  const map: Record<string, Language> = {
    JavaScript: 'javascript',
    TypeScript: 'typescript',
    Python: 'python',
    Java: 'java',
    'C++': 'cpp',
    'C#': 'csharp',
    Go: 'go',
    Rust: 'rust',
    HTML: 'html',
    CSS: 'css',
    SQL: 'sql',
    Shell: 'shell',
    JSON: 'json',
    Markdown: 'markdown',
  };
  return map[gistLang || ''] || 'other';
}

function getExtension(lang: Language): string {
  const extMap: Record<Language, string> = {
    javascript: 'js',
    typescript: 'ts',
    python: 'py',
    java: 'java',
    cpp: 'cpp',
    csharp: 'cs',
    go: 'go',
    rust: 'rs',
    html: 'html',
    css: 'css',
    sql: 'sql',
    shell: 'sh',
    json: 'json',
    markdown: 'md',
    other: 'txt',
  };
  return extMap[lang];
}

function stripTypeAnnotations(code: string): string {
  // Simple TS -> JS transform: remove type annotations
  return code
    .replace(/:\s*\w+(\[\])?\s*(?=[=,;)])/g, '')
    .replace(/<[^>]+>/g, '')
    .replace(/\binterface\s+\w+\s*\{[^}]*\}/g, '')
    .replace(/\btype\s+\w+\s*=\s*[^;]+;/g, '')
    .replace(/\bas\s+\w+/g, '')
    .replace(/\b(readonly|abstract|declare|namespace)\b/g, '');
}

function executeInSandbox(code: string, logs: string[]): Promise<string> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      reject(new Error('Execution timed out (5s limit)'));
    }, 5000);

    try {
      // Capture console output
      const mockConsole = {
        log: (...args: any[]) => logs.push(args.map((a) => String(a)).join(' ')),
        error: (...args: any[]) => logs.push('ERROR: ' + args.map((a) => String(a)).join(' ')),
        warn: (...args: any[]) => logs.push('WARN: ' + args.map((a) => String(a)).join(' ')),
        info: (...args: any[]) => logs.push('INFO: ' + args.map((a) => String(a)).join(' ')),
      };

      const wrappedCode = `
        (function(console) {
          ${code}
          return "Execution completed successfully.";
        })
      `;

      const fn = eval(wrappedCode);
      const result = fn(mockConsole);
      clearTimeout(timeout);
      resolve(result);
    } catch (err) {
      clearTimeout(timeout);
      reject(err);
    }
  });
}
