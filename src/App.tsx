import { useEffect } from 'react';
import { useSnippetStore } from './store/useSnippetStore';
import { useTagStore } from './store/useTagStore';
import { useSettingsStore } from './store/useSettingsStore';
import { useUIStore } from './store/useUIStore';
import { Sidebar } from './components/Layout/Sidebar';
import { SnippetList } from './components/Snippets/SnippetList';
import { SnippetDetail } from './components/Snippets/SnippetDetail';
import { SnippetEditor } from './components/Snippets/SnippetEditor';
import { useSyncScheduler } from './hooks/useSyncScheduler';

export default function App() {
  const loadSnippets = useSnippetStore((s) => s.load);
  const loadTags = useTagStore((s) => s.load);
  const loadSettings = useSettingsStore((s) => s.load);
  const mode = useUIStore((s) => s.mode);

  useEffect(() => {
    loadSnippets();
    loadTags();
    loadSettings();
  }, [loadSnippets, loadTags, loadSettings]);

  // 启动 gist 定期同步定时器
  useSyncScheduler();

  return (
    <div className="app">
      <Sidebar />
      <SnippetList />
      <main className="main">
        {mode === 'create' || mode === 'edit' ? (
          <SnippetEditor />
        ) : (
          <SnippetDetail />
        )}
      </main>
    </div>
  );
}
