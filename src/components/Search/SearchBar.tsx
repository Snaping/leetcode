import { useUIStore } from '../../store/useUIStore';

export function SearchBar() {
  const searchQuery = useUIStore((s) => s.searchQuery);
  const setSearchQuery = useUIStore((s) => s.setSearchQuery);

  return (
    <div className="search-bar">
      <input
        className="input search-input"
        type="search"
        placeholder="搜索标题 / 内容 / 标签…"
        value={searchQuery}
        onChange={(e) => setSearchQuery(e.target.value)}
      />
    </div>
  );
}
