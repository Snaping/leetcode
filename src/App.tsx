import { useState } from 'react'
import { useSnippetStore } from './store'
import { Sidebar } from './components/Sidebar'
import { SnippetList } from './components/SnippetList'
import { EditorPanel } from './components/EditorPanel'
import { GistImportModal } from './components/GistImportModal'
import { TagManagerModal } from './components/TagManagerModal'

export default function App() {
  const [showGistModal, setShowGistModal] = useState(false)
  const [showTagManager, setShowTagManager] = useState(false)

  return (
    <div className="app-layout">
      <Sidebar onOpenTagManager={() => setShowTagManager(true)} />
      <SnippetList onOpenGistImport={() => setShowGistModal(true)} />
      <EditorPanel />

      {showGistModal && (
        <GistImportModal onClose={() => setShowGistModal(false)} />
      )}

      {showTagManager && (
        <TagManagerModal onClose={() => setShowTagManager(false)} />
      )}
    </div>
  )
}
