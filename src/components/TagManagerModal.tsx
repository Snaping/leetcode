import { useState } from 'react'
import { useSnippetStore } from '../store'

interface TagManagerModalProps {
  onClose: () => void
}

export function TagManagerModal({ onClose }: TagManagerModalProps) {
  const { tags, updateTag, deleteTag, snippets } = useSnippetStore()
  const [editingId, setEditingId] = useState<string | null>(null)
  const [editName, setEditName] = useState('')
  const [editColor, setEditColor] = useState('')

  const COLORS = [
    '#3b82f6', '#8b5cf6', '#ec4899', '#f59e0b', '#10b981',
    '#06b6d4', '#f43f5e', '#84cc16', '#6366f1', '#14b8a6',
    '#f97316', '#a855f7', '#e11d48', '#0ea5e9', '#84cc16',
  ]

  const startEdit = (tag: typeof tags[0]) => {
    setEditingId(tag.id)
    setEditName(tag.name)
    setEditColor(tag.color)
  }

  const saveEdit = () => {
    if (editingId && editName.trim()) {
      updateTag(editingId, { name: editName.trim(), color: editColor })
    }
    setEditingId(null)
  }

  const handleDelete = (id: string) => {
    const tag = tags.find((t) => t.id === id)
    const usageCount = snippets.filter((s) => s.tags.includes(id)).length
    if (confirm(`Delete tag "${tag?.name}"? It's used in ${usageCount} snippet(s).`)) {
      deleteTag(id)
    }
  }

  // Build tree for display
  const rootTags = tags.filter((t) => !t.parentId)
  const getChildren = (parentId: string) => tags.filter((t) => t.parentId === parentId)

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()} style={{ maxWidth: 550 }}>
        <div className="modal-title">⚙ Manage Tags</div>
        <div className="modal-body">
          {tags.length === 0 ? (
            <div style={{ textAlign: 'center', padding: 20, color: 'var(--text-muted)' }}>
              No tags created yet. Create tags from the sidebar.
            </div>
          ) : (
            <div style={{ maxHeight: 400, overflowY: 'auto' }}>
              {rootTags.map((tag) => (
                <TagRow
                  key={tag.id}
                  tag={tag}
                  level={0}
                  getChildren={getChildren}
                  editingId={editingId}
                  editName={editName}
                  editColor={editColor}
                  setEditName={setEditName}
                  setEditColor={setEditColor}
                  startEdit={startEdit}
                  saveEdit={saveEdit}
                  handleDelete={handleDelete}
                  COLORS={COLORS}
                  snippets={snippets}
                />
              ))}
            </div>
          )}
        </div>
        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>
            Close
          </button>
        </div>
      </div>
    </div>
  )
}

interface TagRowProps {
  tag: any
  level: number
  getChildren: (parentId: string) => any[]
  editingId: string | null
  editName: string
  editColor: string
  setEditName: (name: string) => void
  setEditColor: (color: string) => void
  startEdit: (tag: any) => void
  saveEdit: () => void
  handleDelete: (id: string) => void
  COLORS: string[]
  snippets: any[]
}

function TagRow({
  tag,
  level,
  getChildren,
  editingId,
  editName,
  editColor,
  setEditName,
  setEditColor,
  startEdit,
  saveEdit,
  handleDelete,
  COLORS,
  snippets,
}: TagRowProps) {
  const children = getChildren(tag.id)
  const usageCount = snippets.filter((s: any) => s.tags.includes(tag.id)).length

  return (
    <div>
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 8,
          padding: '6px 8px',
          paddingLeft: 8 + level * 20,
          borderRadius: 6,
          marginBottom: 2,
        }}
      >
        {editingId === tag.id ? (
          <>
            <span className="tag-dot" style={{ background: editColor }} />
            <input
              className="input"
              value={editName}
              onChange={(e) => setEditName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && saveEdit()}
              autoFocus
              style={{ flex: 1, padding: '4px 8px', fontSize: 12 }}
            />
            <div style={{ display: 'flex', gap: 2 }}>
              {COLORS.slice(0, 8).map((c) => (
                <span
                  key={c}
                  onClick={() => setEditColor(c)}
                  style={{
                    width: 16,
                    height: 16,
                    borderRadius: '50%',
                    background: c,
                    cursor: 'pointer',
                    border: editColor === c ? '2px solid white' : '2px solid transparent',
                  }}
                />
              ))}
            </div>
            <button className="btn btn-primary btn-sm" onClick={saveEdit} style={{ fontSize: 11 }}>
              Save
            </button>
          </>
        ) : (
          <>
            <span className="tag-dot" style={{ background: tag.color }} />
            <span style={{ flex: 1, fontSize: 13 }}>{tag.name}</span>
            <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{usageCount} used</span>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => startEdit(tag)}
              style={{ fontSize: 11, padding: '2px 6px' }}
            >
              Edit
            </button>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => handleDelete(tag.id)}
              style={{ fontSize: 11, padding: '2px 6px', color: 'var(--danger)' }}
            >
              Delete
            </button>
          </>
        )}
      </div>
      {children.map((child: any) => (
        <TagRow
          key={child.id}
          tag={child}
          level={level + 1}
          getChildren={getChildren}
          editingId={editingId}
          editName={editName}
          editColor={editColor}
          setEditName={setEditName}
          setEditColor={setEditColor}
          startEdit={startEdit}
          saveEdit={saveEdit}
          handleDelete={handleDelete}
          COLORS={COLORS}
          snippets={snippets}
        />
      ))}
    </div>
  )
}
