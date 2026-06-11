import { useState } from 'react'
import { useSnippetStore } from '../store'
import { LANGUAGES, type Language } from '../types'

interface SnippetListProps {
  onOpenGistImport: () => void
}

export function SnippetList({ onOpenGistImport }: SnippetListProps) {
  const {
    searchQuery,
    setSearchQuery,
    getFilteredSnippets,
    selectSnippet,
    selectedSnippetId,
    addSnippet,
    toggleFavorite,
    tags,
  } = useSnippetStore()

  const [showAddForm, setShowAddForm] = useState(false)
  const [newTitle, setNewTitle] = useState('')
  const [newLang, setNewLang] = useState<Language>('javascript')

  const filteredSnippets = getFilteredSnippets()

  const handleAdd = () => {
    if (!newTitle.trim()) return
    addSnippet({
      title: newTitle.trim(),
      language: newLang,
      code: getDefaultCode(newLang),
      description: '',
      tags: [],
      isFavorite: false,
    })
    setNewTitle('')
    setShowAddForm(false)
  }

  const formatDate = (ts: number) => {
    const d = new Date(ts)
    const now = new Date()
    if (d.toDateString() === now.toDateString()) {
      return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })
    }
    return d.toLocaleDateString([], { month: 'short', day: 'numeric' })
  }

  return (
    <div className="snippet-list">
      <div className="snippet-list-header">
        <div className="search-box">
          <span className="search-icon">🔍</span>
          <input
            className="input"
            style={{ paddingLeft: 32 }}
            placeholder="Search snippets... (title, code, tags)"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="snippet-list-actions">
          <button
            className="btn btn-primary btn-sm"
            onClick={() => setShowAddForm(true)}
          >
            + New
          </button>
          <button
            className="btn btn-ghost btn-sm"
            onClick={onOpenGistImport}
            title="Import from GitHub Gist"
          >
            📥 Import
          </button>
          <span className="snippet-count">{filteredSnippets.length} snippets</span>
        </div>
      </div>

      {/* Quick add form */}
      {showAddForm && (
        <div style={{ padding: 12, borderBottom: '1px solid var(--border-color)', display: 'flex', flexDirection: 'column', gap: 8 }}>
          <input
            className="input"
            value={newTitle}
            onChange={(e) => setNewTitle(e.target.value)}
            placeholder="Snippet title..."
            onKeyDown={(e) => e.key === 'Enter' && handleAdd()}
            autoFocus
          />
          <div style={{ display: 'flex', gap: 6 }}>
            <select
              className="select"
              value={newLang}
              onChange={(e) => setNewLang(e.target.value as Language)}
            >
              {LANGUAGES.map((l) => (
                <option key={l.value} value={l.value}>
                  {l.label}
                </option>
              ))}
            </select>
            <button className="btn btn-primary btn-sm" onClick={handleAdd}>
              Create
            </button>
            <button
              className="btn btn-ghost btn-sm"
              onClick={() => { setShowAddForm(false); setNewTitle(''); }}
            >
              Cancel
            </button>
          </div>
        </div>
      )}

      {/* Snippet items */}
      <div className="snippet-items">
        {filteredSnippets.length === 0 ? (
          <div className="empty-state" style={{ padding: 40 }}>
            <p style={{ fontSize: 13 }}>
              {searchQuery ? 'No matching snippets found.' : 'No snippets yet. Create one to get started!'}
            </p>
          </div>
        ) : (
          filteredSnippets.map((snippet) => (
            <div
              key={snippet.id}
              className={`snippet-item ${selectedSnippetId === snippet.id ? 'active' : ''}`}
              onClick={() => selectSnippet(snippet.id)}
            >
              <div className="snippet-item-title">
                {snippet.isFavorite && <span className="snippet-item-fav">⭐</span>}
                <span style={{ flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {snippet.title}
                </span>
              </div>
              <div className="snippet-item-meta">
                <span className="snippet-item-lang">
                  {LANGUAGES.find((l) => l.value === snippet.language)?.label || snippet.language}
                </span>
                <span>{formatDate(snippet.updatedAt)}</span>
                {snippet.gistId && <span title="Synced from Gist">🔗</span>}
              </div>
              {snippet.tags.length > 0 && (
                <div className="snippet-item-tags">
                  {snippet.tags.slice(0, 3).map((tagId) => {
                    const tag = tags.find((t) => t.id === tagId)
                    return tag ? (
                      <span key={tagId} className="snippet-item-tag" style={{ borderLeft: `2px solid ${tag.color}` }}>
                        {tag.name}
                      </span>
                    ) : null
                  })}
                  {snippet.tags.length > 3 && (
                    <span className="snippet-item-tag">+{snippet.tags.length - 3}</span>
                  )}
                </div>
              )}
              <div className="snippet-item-preview">
                {snippet.code.split('\n')[0]?.slice(0, 60) || 'Empty snippet'}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  )
}

function getDefaultCode(lang: Language): string {
  const defaults: Record<string, string> = {
    javascript: '// JavaScript snippet\n\n',
    typescript: '// TypeScript snippet\n\n',
    python: '# Python snippet\n\n',
    java: '// Java snippet\npublic class Main {\n    public static void main(String[] args) {\n        \n    }\n}\n',
    cpp: '// C++ snippet\n#include <iostream>\n\nint main() {\n    \n    return 0;\n}\n',
    csharp: '// C# snippet\nusing System;\n\nclass Program {\n    static void Main() {\n        \n    }\n}\n',
    go: 'package main\n\nimport "fmt"\n\nfunc main() {\n    \n}\n',
    rust: 'fn main() {\n    \n}\n',
    html: '<!DOCTYPE html>\n<html>\n<head>\n  <title></title>\n</head>\n<body>\n  \n</body>\n</html>\n',
    css: '/* CSS snippet */\n\n',
    sql: '-- SQL snippet\nSELECT * FROM table;\n',
    shell: '#!/bin/bash\n\n',
    json: '{\n  \n}\n',
    markdown: '# Title\n\n',
    other: '',
  }
  return defaults[lang] || ''
}
