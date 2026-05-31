'use client'

import { useState } from 'react'
import { Document } from '@/lib/types'
import { useGlobalContext } from '@/context/GlobalContext'
import EditTagsModal from './EditTagsModal'
import RenameModal from './RenameModal'

function getMimeTypeIcon(mimeType: string): { bg: string; text: string; icon: string } {
  if (mimeType === 'application/pdf') {
    return { bg: 'bg-red-100', text: 'text-red-600', icon: 'PDF' }
  }
  if (mimeType.startsWith('video/')) {
    return { bg: 'bg-purple-100', text: 'text-purple-600', icon: 'VID' }
  }
  if (mimeType.startsWith('audio/')) {
    return { bg: 'bg-green-100', text: 'text-green-600', icon: 'AUD' }
  }
  return { bg: 'bg-gray-100', text: 'text-gray-600', icon: 'FILE' }
}

function formatFileSize(bytes: number): string {
  if (bytes === 0) return '0 Bytes'
  const k = 1024
  const sizes = ['Bytes', 'KB', 'MB', 'GB']
  const i = Math.floor(Math.log(bytes) / Math.log(k))
  return Math.round((bytes / Math.pow(k, i)) * 100) / 100 + ' ' + sizes[i]
}

export default function DocumentCard({ document: doc }: { document: Document }) {
  const { removeDocument, recalculateTags, state } = useGlobalContext()
  const [isEditTagsOpen, setIsEditTagsOpen] = useState(false)
  const [isRenameOpen, setIsRenameOpen] = useState(false)
  const { bg, text, icon } = getMimeTypeIcon(doc.mimeType)
  const uploadDate = new Date(doc.uploadedAt).toLocaleDateString()

  const handleDownload = async () => {
    try {
      const response = await fetch(`/api/documents/${doc._id}/download`)
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}))
        throw new Error(`Download failed: ${response.status} ${response.statusText} - ${errorData.error || ''}`)
      }
      const blob = await response.blob()
      const url = window.URL.createObjectURL(blob)
      const a = document.createElement('a')
      a.href = url
      a.download = doc.originalName
      document.body.appendChild(a)
      a.click()
      window.URL.revokeObjectURL(url)
      a.remove()
    } catch (error) {
      console.error('Download failed:', error)
      alert(`Download failed: ${error instanceof Error ? error.message : String(error)}`)
    }
  }

  const handleDelete = async () => {
    if (confirm('Are you sure you want to delete this document?')) {
      try {
        const response = await fetch(`/api/documents/${doc._id}`, {
          method: 'DELETE',
        })
        if (response.ok) {
          removeDocument(String(doc._id))
          // Calcular tags con los documentos restantes (sin el eliminado)
          const remainingDocs = state.documents.filter((d) => d._id !== String(doc._id))
          recalculateTags(remainingDocs)
        }
      } catch (error) {
        console.error('Delete failed:', error)
      }
    }
  }

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200 hover:border-blue-200 transition-colors">
      <div className="flex gap-4">
        <div className={`${bg} ${text} rounded w-16 h-16 flex items-center justify-center font-bold text-sm flex-shrink-0`}>
          {icon}
        </div>

        <div className="flex-1 min-w-0">
          <h3 className="font-medium text-gray-900 truncate">{doc.originalName}</h3>
          <p className="text-sm text-gray-500">{formatFileSize(doc.size)}</p>
          <p className="text-xs text-gray-400">Uploaded {uploadDate}</p>

          {doc.tags.length > 0 && (
            <div className="flex flex-wrap gap-1 mt-2">
              {doc.tags.map((tag) => (
                <span key={tag} className="inline-block px-2 py-1 bg-blue-100 text-blue-700 rounded text-xs">
                  {tag}
                </span>
              ))}
            </div>
          )}

          {Object.keys(doc.metadata).length > 0 && (
            <div className="text-xs text-gray-600 mt-2">
              {Object.entries(doc.metadata).map(([key, value]) => (
                <div key={key}>
                  <span className="font-medium">{key}:</span> {value}
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-col gap-2 flex-shrink-0">
          <button
            onClick={handleDownload}
            className="px-3 py-1 bg-blue-100 text-blue-600 rounded text-sm font-medium hover:bg-blue-200 transition-colors"
          >
            Download
          </button>
          <button
            onClick={() => setIsRenameOpen(true)}
            className="px-3 py-1 bg-green-100 text-green-600 rounded text-sm font-medium hover:bg-green-200 transition-colors"
          >
            Rename
          </button>
          <button
            onClick={() => setIsEditTagsOpen(true)}
            className="px-3 py-1 bg-purple-100 text-purple-600 rounded text-sm font-medium hover:bg-purple-200 transition-colors"
          >
            Edit Tags
          </button>
          <button
            onClick={handleDelete}
            className="px-3 py-1 bg-red-100 text-red-600 rounded text-sm font-medium hover:bg-red-200 transition-colors"
          >
            Delete
          </button>
        </div>
      </div>

      <EditTagsModal document={doc} isOpen={isEditTagsOpen} onClose={() => setIsEditTagsOpen(false)} />
      <RenameModal document={doc} isOpen={isRenameOpen} onClose={() => setIsRenameOpen(false)} />
    </div>
  )
}
