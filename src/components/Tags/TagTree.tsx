import { useTagStore } from '../../store/useTagStore';
import { useUIStore } from '../../store/useUIStore';
import { TagTreeNode } from './TagTreeNode';

export function TagTree() {
  const tree = useTagStore((s) => s.tree);
  const selectedTagId = useUIStore((s) => s.selectedTagId);
  const setSelectedTag = useUIStore((s) => s.setSelectedTag);

  return (
    <div className="tag-tree">
      <div
        className={`tag-node${selectedTagId === null ? ' active' : ''}`}
        style={{ paddingLeft: 8 }}
        onClick={() => setSelectedTag(null)}
      >
        <span className="tag-toggle" />
        <span className="tag-label">全部</span>
      </div>
      {tree.map((node) => (
        <TagTreeNode key={node.id} node={node} depth={0} />
      ))}
      {tree.length === 0 && <div className="empty-sm">暂无标签，点击 + 添加</div>}
    </div>
  );
}
