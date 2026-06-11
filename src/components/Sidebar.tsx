import { useState } from 'react'
import { useSnippetStore } from '../store'
import { LANGUAGES, type Language } from '../types'

interface SidebarProps {
  onOpenTagManager: () => void
}

export function Sidebar({ onOpenTagManager }: SidebarProps) {
  const {
    languageFilter,
    setLanguageFilter,
    showFavoritesOnly,
    setShowFavoritesOnly,
    tagFilter,
    setTagFilter,
    getTagTree,
    snippets,
  } = useSnippetStore()

  const [expandedTags, setExpandedTags] = useState<Set<string>>(new Set())
  const [newTagName, setNewTagName] = useState('')
  const [addingTagParent, setAddingTagParent] = useState<string | null>(null)

  const tagTree = getTagTree()

  const toggleTag = (tagId: string) => {
    setExpandedTags((prev) => {
      const next = new Set(prev)
      if (next.has(tagId)) next.delete(tagId)
      else next.add(tagId)
      return next
    })
  }

  const handleAddTag = (parentId: string | null) => {
    if (!newTagName.trim()) return
    useSnippetStore.getState().addTag(newTagName.trim(), parentId)
    setNewTagName('')
    setAddingTagParent(null)
  }

  const langCounts = LANGUAGES.map((l) => ({
    ...l,
    count: snippets.filter((s) => s.language === l.value).length,
  })).filter((l) => l.count > 0)

  const favCount = snippets.filter((s) => s.isFavorite).length

  return (
    <div className="sidebar">
      <div className="sidebar-header">
        <h1>
          <span className="icon">📋</span>
          Snippet Manager
        </h1>
      </div>

      {/* Quick filters */}
      <div className="sidebar-section">
        <div className="sidebar-section-title">Quick Filters</div>
        <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
          <div
            className={`tag-tree-item ${!showFavoritesOnly ? 'active' : ''}`}
            onClick={() => setShowFavoritesOnly(false)}
          >
            <span>📁</span> All Snippets ({snippets.length})
          </div>
          <div
            className={`tag-tree-item ${showFavoritesOnly ? 'active' : ''}`}
            onClick={() => setShowFavoritesOnly(!showFavoritesOnly)}
          >
            <span>⭐</span> Favorites ({favCount})
          </div>
        </div>
      </div>

      {/* Language filter */}
      <div className="sidebar-section">
        <div className="sidebar-section-title">Languages</div>
        <div className="lang-filter-list">
          <span
            className={`lang-chip ${languageFilter === 'all' ? 'active' : ''}`}
            onClick={() => setLanguageFilter('all')}
          >
            All
          </span>
          {langCounts.map((l) => (
            <span
              key={l.value}
              className={`lang-chip ${languageFilter === l.value ? 'active' : ''}`}
              onClick={() => setLanguageFilter(l.value as Language)}
            >
              {l.label} ({l.count})
            </span>
          ))}
        </div>
      </div>

      {/* Tag tree */}
      <div className="sidebar-section" style={{ flex: 1, overflow: 'auto' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
          <div className="sidebar-section-title" style={{ margin: 0 }}>Tags</div>
          <div style={{ display: 'flex', gap: 4 }}>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => setAddingTagParent(null)}
              style={{ padding: '2px 6px', fontSize: 14 }}
              title="Add tag"
            >
              +
            </button>
            <button
              className="btn btn-ghost btn-sm"
              onClick={onOpenTagManager}
              style={{ padding: '2px 6px', fontSize: 11 }}
              title="Manage tags"
            >
              ⚙
            </button>
          </div>
        </div>

        {addingTagParent === null && newTagName === '' && (
          <div
            className="tag-tree-item"
            onClick={() => { setTagFilter(null); }}
            style={{ opacity: tagFilter === null ? 1 : 0.6 }}
          >
            <span className="tag-dot" style={{ background: '#94a3b8' }} />
            All Tags
          </div>
        )}

        {(addingTagParent === undefined || addingTagParent === null) && newTagName !== '' && (
          <div className="tag-add-form">
            <input
              className="input"
              value={newTagName}
              onChange={(e) => setNewTagName(e.target.value)}
              placeholder="New root tag..."
              onKeyDown={(e) => e.key === 'Enter' && handleAddTag(null)}
              autoFocus
            />
            <button className="btn btn-primary btn-sm" onClick={() => handleAddTag(null)}>
              Add
            </button>
          </div>
        )}

        <div className="tag-tree">
          {tagTree.map((tag) => (
            <TagTreeItem
              key={tag.id}
              tag={tag}
              level={0}
              expanded={expandedTags}
              activeTag={tagFilter}
              onToggle={toggleTag}
              onSelect={(id) => setTagFilter(id === tagFilter ? null : id)}
              onAddChild={(parentId) => setAddingTagParent(parentId)}
              addingParent={addingTagParent}
              newTagName={newTagName}
              setNewTagName={setNewTagName}
              onAddTag={handleAddTag}
            />
          ))}
        </div>
      </div>
    </div>
  )
}

interface TagTreeItemProps {
  tag: any
  level: number
  expanded: Set<string>
  activeTag: string | null
  onToggle: (id: string) => void
  onSelect: (id: string) => void
  onAddChild: (parentId: string) => void
  addingParent: string | null
  newTagName: string
  setNewTagName: (name: string) => void
  onAddTag: (parentId: string | null) => void
}

function TagTreeItem({
  tag,
  level,
  expanded,
  activeTag,
  onToggle,
  onSelect,
  onAddChild,
  addingParent,
  newTagName,
  setNewTagName,
  onAddTag,
}: TagTreeItemProps) {
  const hasChildren = tag.children && tag.children.length > 0
  const isExpanded = expanded.has(tag.id)
  const snippetCount = useSnippetStore((s) =>
    s.snippets.filter((sn) => sn.tags.includes(tag.id)).length
  )

  return (
    <div>
      <div
        className={`tag-tree-item ${activeTag === tag.id ? 'active' : ''}`}
        style={{ paddingLeft: 8 + level * 16 }}
      >
        {hasChildren ? (
          <span className="tag-toggle" onClick={() => onToggle(tag.id)}>
            {isExpanded ? '▼' : '▶'}
          </span>
        ) : (
          <span style={{ width: 16 }} />
        )}
        <span className="tag-dot" style={{ background: tag.color }} />
        <span
          style={{ flex: 1, cursor: 'pointer' }}
          onClick={() => onSelect(tag.id)}
        >
          {tag.name}
        </span>
        <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{snippetCount}</span>
        <button
          className="btn btn-ghost btn-sm"
          style={{ padding: '0 4px', fontSize: 12, opacity: 0.5 }}
          onClick={(e) => {
            e.stopPropagation()
            onAddChild(tag.id)
          }}
          title="Add sub-tag"
        >
          +
        </button>
      </div>

      {addingParent === tag.id && (
        <div className="tag-add-form" style={{ paddingLeft: 24 + level * 16 }}>
          <input
            className="input"
            value={newTagName}
            onChange={(e) => setNewTagName(e.target.value)}
            placeholder="Sub-tag name..."
            onKeyDown={(e) => e.key === 'Enter' && onAddTag(tag.id)}
            autoFocus
          />
          <button className="btn btn-primary btn-sm" onClick={() => onAddTag(tag.id)}>
            Add
          </button>
        </div>
      )}

      {hasChildren && isExpanded && (
        <div className="tag-children">
          {tag.children.map((child: any) => (
            <TagTreeItem
              key={child.id}
              tag={child}
              level={level + 1}
              expanded={expanded}
              activeTag={activeTag}
              onToggle={onToggle}
              onSelect={onSelect}
              onAddChild={onAddChild}
              addingParent={addingParent}
              newTagName={newTagName}
              setNewTagName={setNewTagName}
              onAddTag={onAddTag}
            />
          ))}
        </div>
      )}
    </div>
  )
}
