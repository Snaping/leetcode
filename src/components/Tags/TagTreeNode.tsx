import { useState } from 'react';
import type { TagNode } from '../../types';
import { useUIStore } from '../../store/useUIStore';
import { useTagStore } from '../../store/useTagStore';

interface Props {
  node: TagNode;
  depth: number;
}

export function TagTreeNode({ node, depth }: Props) {
  const [expanded, setExpanded] = useState(true);
  const selectedTagId = useUIStore((s) => s.selectedTagId);
  const setSelectedTag = useUIStore((s) => s.setSelectedTag);
  const addTag = useTagStore((s) => s.addTag);
  const renameTag = useTagStore((s) => s.renameTag);
  const deleteTag = useTagStore((s) => s.deleteTag);

  const hasChildren = node.children.length > 0;
  const active = selectedTagId === node.id;

  const handleAddChild = (e: React.MouseEvent) => {
    e.stopPropagation();
    const name = prompt(`在「${node.name}」下新建子标签`);
    if (name?.trim()) {
      addTag(name.trim(), node.id);
      setExpanded(true);
    }
  };

  const handleRename = (e: React.MouseEvent) => {
    e.stopPropagation();
    const name = prompt('重命名标签', node.name);
    if (name?.trim() && name.trim() !== node.name) renameTag(node.id, name.trim());
  };

  const handleDelete = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (
      confirm(
        `删除标签「${node.name}」${hasChildren ? '及其所有子标签' : ''}？片段将解除该标签关联。`,
      )
    ) {
      deleteTag(node.id);
    }
  };

  return (
    <div className="tag-branch">
      <div
        className={`tag-node${active ? ' active' : ''}`}
        style={{ paddingLeft: depth * 14 + 8 }}
        onClick={() => setSelectedTag(active ? null : node.id)}
      >
        <span
          className="tag-toggle"
          onClick={(e) => {
            e.stopPropagation();
            if (hasChildren) setExpanded(!expanded);
          }}
        >
          {hasChildren ? (expanded ? '▾' : '▸') : ''}
        </span>
        <span className="tag-label">{node.name}</span>
        <span className="tag-actions">
          <button className="icon-btn" title="新建子标签" onClick={handleAddChild}>
            +
          </button>
          <button className="icon-btn" title="重命名" onClick={handleRename}>
            ✎
          </button>
          <button className="icon-btn" title="删除" onClick={handleDelete}>
            ×
          </button>
        </span>
      </div>
      {expanded &&
        node.children.map((child) => (
          <TagTreeNode key={child.id} node={child} depth={depth + 1} />
        ))}
    </div>
  );
}
