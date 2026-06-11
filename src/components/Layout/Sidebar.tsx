import { useState } from 'react';
import { useUIStore } from '../../store/useUIStore';
import { SearchBar } from '../Search/SearchBar';
import { LanguageFilter } from '../Filters/LanguageFilter';
import { TagManager } from '../Tags/TagManager';
import { TagTree } from '../Tags/TagTree';
import { GistImportDialog } from '../Gist/GistImportDialog';

export function Sidebar() {
  const startCreate = useUIStore((s) => s.startCreate);
  const [gistOpen, setGistOpen] = useState(false);

  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <span className="app-title">片段库</span>
        <button className="btn btn-primary btn-sm" onClick={startCreate}>
          + 新建
        </button>
      </div>

      <div className="sidebar-body">
        <SearchBar />
        <div className="sidebar-section">
          <LanguageFilter />
        </div>
        <div className="sidebar-section">
          <TagManager />
          <TagTree />
        </div>
      </div>

      <div className="sidebar-footer">
        <button className="btn btn-sm sidebar-gist-btn" onClick={() => setGistOpen(true)}>
          ⬇ Gist 导入 / 同步
        </button>
      </div>

      <GistImportDialog open={gistOpen} onClose={() => setGistOpen(false)} />
    </aside>
  );
}
