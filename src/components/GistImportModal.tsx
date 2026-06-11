import { useState } from 'react'
import { useSnippetStore } from '../store'

interface GistImportModalProps {
  onClose: () => void
}

export function GistImportModal({ onClose }: GistImportModalProps) {
  const { importFromGist, syncGistSnippets, lastGistSync, snippets } = useSnippetStore()

  const [gistId, setGistId] = useState('')
  const [token, setToken] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)
  const [result, setResult] = useState<string | null>(null)

  const gistCount = snippets.filter((s) => s.gistId).length

  const handleImport = async () => {
    if (!gistId.trim()) return
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      // Extract gist ID from URL if full URL was pasted
      let id = gistId.trim()
      if (id.includes('gist.github.com')) {
        const match = id.match(/\/([a-f0-9]+)\/?$/)
        if (match) id = match[1]
      }

      const count = await importFromGist(id, token.trim() || undefined)
      setResult(`Successfully imported ${count} snippet(s) from gist.`)
      setGistId('')
    } catch (err: any) {
      setError(err.message || 'Failed to import gist')
    } finally {
      setLoading(false)
    }
  }

  const handleSync = async () => {
    setLoading(true)
    setError(null)
    setResult(null)

    try {
      const updated = await syncGistSnippets(token.trim() || undefined)
      setResult(`Sync complete. ${updated} snippet(s) updated.`)
    } catch (err: any) {
      setError(err.message || 'Failed to sync')
    } finally {
      setLoading(false)
    }
  }

  const formatSyncTime = (ts: number | null) => {
    if (!ts) return 'Never'
    const d = new Date(ts)
    return d.toLocaleString()
  }

  return (
    <div className="modal-overlay" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <div className="modal-title">📥 Import from GitHub Gist</div>
        <div className="modal-body">
          <div className="form-group">
            <label className="form-label">Gist ID or URL</label>
            <input
              className="input"
              value={gistId}
              onChange={(e) => setGistId(e.target.value)}
              placeholder="e.g. abc123def456 or https://gist.github.com/user/abc123..."
              onKeyDown={(e) => e.key === 'Enter' && handleImport()}
            />
          </div>

          <div className="form-group">
            <label className="form-label">GitHub Token (optional, for private gists)</label>
            <input
              className="input"
              type="password"
              value={token}
              onChange={(e) => setToken(e.target.value)}
              placeholder="ghp_xxxx..."
            />
          </div>

          {error && (
            <div style={{ color: 'var(--danger)', fontSize: 13, padding: 8, background: 'rgba(239,68,68,0.1)', borderRadius: 6 }}>
              ❌ {error}
            </div>
          )}

          {result && (
            <div style={{ color: 'var(--success)', fontSize: 13, padding: 8, background: 'rgba(34,197,94,0.1)', borderRadius: 6 }}>
              ✓ {result}
            </div>
          )}

          <div style={{ fontSize: 12, color: 'var(--text-muted)', borderTop: '1px solid var(--border-color)', paddingTop: 12 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: 8 }}>
              <span>Synced gist snippets: {gistCount}</span>
              <span>Last sync: {formatSyncTime(lastGistSync)}</span>
            </div>
            {gistCount > 0 && (
              <button
                className="btn btn-ghost btn-sm"
                onClick={handleSync}
                disabled={loading}
                style={{ width: '100%' }}
              >
                🔄 Sync All Gist Snippets
              </button>
            )}
          </div>
        </div>

        <div className="modal-footer">
          <button className="btn btn-ghost" onClick={onClose}>
            Cancel
          </button>
          <button
            className="btn btn-primary"
            onClick={handleImport}
            disabled={loading || !gistId.trim()}
          >
            {loading ? 'Importing...' : 'Import'}
          </button>
        </div>
      </div>
    </div>
  )
}
