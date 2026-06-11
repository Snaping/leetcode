import { useState, useCallback, useRef, useEffect } from 'react'
import Editor from '@monaco-editor/react'
import { useSnippetStore } from '../store'
import { LANGUAGES, type Language } from '../types'

export function EditorPanel() {
  const {
    getSelectedSnippet,
    selectedSnippetId,
    updateSnippet,
    deleteSnippet,
    toggleFavorite,
    duplicateSnippet,
    selectSnippet,
    executeSnippet,
    executionResult,
    isExecuting,
    clearExecutionResult,
    tags,
    getRelatedSnippets,
  } = useSnippetStore()

  const snippet = getSelectedSnippet()
  const [copied, setCopied] = useState(false)
  const [showDescription, setShowDescription] = useState(false)
  const [editingDesc, setEditingDesc] = useState(false)
  const [descText, setDescText] = useState('')
  const [showTagDropdown, setShowTagDropdown] = useState(false)
  const tagDropdownRef = useRef<HTMLDivElement>(null)

  const relatedSnippets = selectedSnippetId ? getRelatedSnippets(selectedSnippetId) : []

  useEffect(() => {
    if (snippet) {
      setDescText(snippet.description)
    }
  }, [snippet?.id])

  // Close tag dropdown on outside click
  useEffect(() => {
    const handleClick = (e: MouseEvent) => {
      if (tagDropdownRef.current && !tagDropdownRef.current.contains(e.target as Node)) {
        setShowTagDropdown(false)
      }
    }
    document.addEventListener('mousedown', handleClick)
    return () => document.removeEventListener('mousedown', handleClick)
  }, [])

  const handleCodeChange = useCallback(
    (value: string | undefined) => {
      if (snippet && value !== undefined) {
        updateSnippet(snippet.id, { code: value })
      }
    },
    [snippet?.id]
  )

  const handleTitleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (snippet) {
      updateSnippet(snippet.id, { title: e.target.value })
    }
  }

  const handleLangChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    if (snippet) {
      updateSnippet(snippet.id, { language: e.target.value as Language })
    }
  }

  const handleCopy = async () => {
    if (!snippet) return
    await navigator.clipboard.writeText(snippet.code)
    setCopied(true)
    setTimeout(() => setCopied(false), 2000)
  }

  const handleDelete = () => {
    if (!snippet) return
    if (confirm(`Delete "${snippet.title}"?`)) {
      deleteSnippet(snippet.id)
    }
  }

  const handleRun = () => {
    if (snippet) {
      executeSnippet(snippet)
    }
  }

  const handleDescSave = () => {
    if (snippet) {
      updateSnippet(snippet.id, { description: descText })
    }
    setEditingDesc(false)
    setShowDescription(false)
  }

  const handleToggleTag = (tagId: string) => {
    if (!snippet) return
    const newTags = snippet.tags.includes(tagId)
      ? snippet.tags.filter((t) => t !== tagId)
      : [...snippet.tags, tagId]
    updateSnippet(snippet.id, { tags: newTags })
  }

  const monacoLang = LANGUAGES.find((l) => l.value === snippet?.language)?.monacoLang || 'plaintext'
  const canRun = snippet?.language === 'javascript' || snippet?.language === 'typescript'

  if (!snippet) {
    return (
      <div className="main-content">
        <div className="empty-state">
          <div className="icon">📝</div>
          <p>Select a snippet to view and edit</p>
          <p style={{ fontSize: 12, color: 'var(--text-muted)' }}>
            Or create a new one from the list
          </p>
        </div>
      </div>
    )
  }

  return (
    <div className="main-content">
      {/* Header */}
      <div className="editor-header">
        <button
          className={`fav-btn ${snippet.isFavorite ? 'active' : ''}`}
          onClick={() => toggleFavorite(snippet.id)}
          title={snippet.isFavorite ? 'Remove from favorites' : 'Add to favorites'}
        >
          {snippet.isFavorite ? '⭐' : '☆'}
        </button>
        <input
          className="editor-title"
          value={snippet.title}
          onChange={handleTitleChange}
          placeholder="Snippet title..."
        />
        <div className="editor-actions">
          <button className="btn btn-ghost btn-sm" onClick={handleCopy}>
            {copied ? '✓ Copied' : '📋 Copy'}
          </button>
          <button className="btn btn-ghost btn-sm" onClick={() => duplicateSnippet(snippet.id)}>
            📄 Duplicate
          </button>
          {canRun && (
            <button
              className="btn btn-primary btn-sm"
              onClick={handleRun}
              disabled={isExecuting}
            >
              {isExecuting ? '⏳ Running...' : '▶ Run'}
            </button>
          )}
          <button className="btn btn-danger btn-sm" onClick={handleDelete}>
            🗑
          </button>
        </div>
      </div>

      {/* Meta bar */}
      <div className="editor-meta-bar">
        <select className="select" value={snippet.language} onChange={handleLangChange}>
          {LANGUAGES.map((l) => (
            <option key={l.value} value={l.value}>
              {l.label}
            </option>
          ))}
        </select>

        <div className="tag-selector" ref={tagDropdownRef}>
          {snippet.tags.map((tagId) => {
            const tag = tags.find((t) => t.id === tagId)
            if (!tag) return null
            return (
              <span
                key={tagId}
                className="tag-badge"
                style={{ background: tag.color + '30', color: tag.color, border: `1px solid ${tag.color}50` }}
              >
                {tag.name}
                <span className="remove-tag" onClick={() => handleToggleTag(tagId)}>
                  ×
                </span>
              </span>
            )
          })}
          <div style={{ position: 'relative' }}>
            <button className="add-tag-btn" onClick={() => setShowTagDropdown(!showTagDropdown)}>
              + Tag
            </button>
            {showTagDropdown && (
              <div
                style={{
                  position: 'absolute',
                  top: '100%',
                  left: 0,
                  marginTop: 4,
                  background: 'var(--bg-secondary)',
                  border: '1px solid var(--border-color)',
                  borderRadius: 8,
                  padding: 4,
                  minWidth: 180,
                  maxHeight: 200,
                  overflowY: 'auto',
                  zIndex: 50,
                  boxShadow: '0 8px 24px rgba(0,0,0,0.3)',
                }}
              >
                {tags.map((tag) => (
                  <div
                    key={tag.id}
                    className="tag-tree-item"
                    onClick={() => handleToggleTag(tag.id)}
                    style={{ fontSize: 12 }}
                  >
                    <input
                      type="checkbox"
                      checked={snippet.tags.includes(tag.id)}
                      onChange={() => {}}
                      style={{ marginRight: 6 }}
                    />
                    <span className="tag-dot" style={{ background: tag.color }} />
                    {tag.name}
                  </div>
                ))}
                {tags.length === 0 && (
                  <div style={{ padding: 8, fontSize: 12, color: 'var(--text-muted)' }}>
                    No tags yet. Create some in the sidebar.
                  </div>
                )}
              </div>
            )}
          </div>
        </div>

        <span style={{ fontSize: 11, color: 'var(--text-muted)', whiteSpace: 'nowrap' }}>
          {snippet.imports.length > 0 && `📦 ${snippet.imports.length} imports`}
        </span>

        <button
          className="btn btn-ghost btn-sm"
          onClick={() => setShowDescription(!showDescription)}
          style={{ fontSize: 11 }}
        >
          {showDescription ? 'Hide Notes' : '📝 Notes'}
        </button>
      </div>

      {/* Description */}
      {showDescription && (
        <div className="description-display">
          {editingDesc ? (
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
              <textarea
                className="textarea"
                value={descText}
                onChange={(e) => setDescText(e.target.value)}
                placeholder="Add notes or description..."
                autoFocus
                style={{ flex: 1 }}
              />
              <button className="btn btn-primary btn-sm" onClick={handleDescSave}>
                Save
              </button>
            </div>
          ) : (
            <div onClick={() => setEditingDesc(true)}>
              {snippet.description || 'Click to add description...'}
            </div>
          )}
        </div>
      )}

      {/* Editor */}
      <div className="editor-area">
        <div className="editor-wrapper">
          <Editor
            height="100%"
            language={monacoLang}
            value={snippet.code}
            onChange={handleCodeChange}
            theme="vs-dark"
            options={{
              fontSize: 14,
              fontFamily: "'Fira Code', 'Cascadia Code', 'Consolas', monospace",
              fontLigatures: true,
              minimap: { enabled: true },
              scrollBeyondLastLine: false,
              automaticLayout: true,
              tabSize: 2,
              wordWrap: 'on',
              lineNumbers: 'on',
              bracketPairColorization: { enabled: true },
              suggest: {
                showMethods: true,
                showFunctions: true,
                showConstructors: true,
                showFields: true,
                showVariables: true,
                showClasses: true,
                showStructs: true,
                showInterfaces: true,
                showModules: true,
                showProperties: true,
                showEvents: true,
                showOperators: true,
                showUnits: true,
                showValues: true,
                showConstants: true,
                showEnums: true,
                showEnumMembers: true,
                showKeywords: true,
                showWords: true,
                showColors: true,
                showFiles: true,
                showReferences: true,
                showFolders: true,
                showTypeParameters: true,
                showSnippets: true,
              },
              padding: { top: 12 },
            }}
          />
        </div>

        {/* Execution panel */}
        {(executionResult || isExecuting) && (
          <div className="execution-panel">
            <div className="execution-header">
              <span>
                {isExecuting ? '⏳ Executing...' : '▶ Output'}
                {executionResult && !isExecuting && (
                  <span className="execution-time"> ({executionResult.duration.toFixed(1)}ms)</span>
                )}
              </span>
              <button
                className="btn btn-ghost btn-sm"
                onClick={clearExecutionResult}
              >
                ✕
              </button>
            </div>
            <div className="execution-body">
              {isExecuting && <div style={{ color: 'var(--text-muted)' }}>Running...</div>}
              {executionResult && !isExecuting && (
                <>
                  {executionResult.output && (
                    <div className="execution-output">{executionResult.output}</div>
                  )}
                  {executionResult.error && (
                    <div className="execution-error">{executionResult.error}</div>
                  )}
                </>
              )}
            </div>
          </div>
        )}

        {/* Related snippets (dependency analysis) */}
        {relatedSnippets.length > 0 && (
          <div className="related-panel">
            <div className="related-title">📦 Related Snippets (Import Analysis)</div>
            <div className="related-list">
              {relatedSnippets.map((rs) => (
                <span
                  key={rs.id}
                  className="related-item"
                  onClick={() => selectSnippet(rs.id)}
                >
                  {rs.title}
                </span>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
