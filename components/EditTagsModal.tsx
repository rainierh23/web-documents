'use client'

import { useState } from 'react'
import { Document } from '@/lib/types'
import { useGlobalContext } from '@/context/GlobalContext'

interface EditTagsModalProps {
  document: Document
  isOpen: boolean
  onClose: () => void
}

export default function EditTagsModal({ document, isOpen, onClose }: EditTagsModalProps) {
  const { updateDocument, recalculateTags, state } = useGlobalContext()
  const [tags, setTags] = useState(document.tags.join(', '))
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSave = async () => {
    setLoading(true)
    setError(null)

    try {
      const tagsList = tags
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0)

      const response = await fetch(`/api/documents/${document._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ tags: tagsList }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Update failed')
      }

      const updatedDoc = await response.json()
      updateDocument(updatedDoc)
      // Calcular tags con el documento actualizado
      const updatedDocs = state.documents.map((d) =>
        d._id === document._id ? updatedDoc : d
      )
      recalculateTags(updatedDocs)
      onClose()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
      <div className="bg-white rounded-lg p-6 max-w-md w-full mx-4">
        <h2 className="text-xl font-bold text-gray-900 mb-4">Edit Tags</h2>
        <p className="text-sm text-gray-600 mb-4">{document.originalName}</p>

        <textarea
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="Enter tags separated by commas"
          className="w-full px-3 py-2 border border-gray-300 rounded text-sm mb-4"
          rows={4}
          disabled={loading}
        />

        {error && <div className="mb-4 p-3 bg-red-100 text-red-600 rounded text-sm">{error}</div>}

        <div className="flex gap-2">
          <button
            onClick={onClose}
            disabled={loading}
            className="flex-1 px-4 py-2 bg-gray-200 text-gray-700 rounded font-medium hover:bg-gray-300 disabled:opacity-50"
          >
            Cancel
          </button>
          <button
            onClick={handleSave}
            disabled={loading}
            className="flex-1 px-4 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Save'}
          </button>
        </div>
      </div>
    </div>
  )
}
