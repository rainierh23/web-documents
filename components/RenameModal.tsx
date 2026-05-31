'use client'

import { useState } from 'react'
import { Document } from '@/lib/types'
import { useGlobalContext } from '@/context/GlobalContext'

interface RenameModalProps {
  document: Document
  isOpen: boolean
  onClose: () => void
}

export default function RenameModal({ document, isOpen, onClose }: RenameModalProps) {
  const { updateDocument } = useGlobalContext()
  const [newName, setNewName] = useState(document.originalName)
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleSave = async () => {
    if (!newName.trim()) {
      setError('File name cannot be empty')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const response = await fetch(`/api/documents/${document._id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ originalName: newName.trim() }),
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Update failed')
      }

      const updatedDoc = await response.json()
      updateDocument(updatedDoc)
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
        <h2 className="text-xl font-bold text-gray-900 mb-4">Rename File</h2>
        <p className="text-sm text-gray-600 mb-4">Current: {document.originalName}</p>

        <input
          type="text"
          value={newName}
          onChange={(e) => setNewName(e.target.value)}
          placeholder="Enter new file name"
          className="w-full px-3 py-2 border border-gray-300 rounded text-sm mb-4"
          disabled={loading}
          autoFocus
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
            className="flex-1 px-4 py-2 bg-green-600 text-white rounded font-medium hover:bg-green-700 disabled:opacity-50"
          >
            {loading ? 'Saving...' : 'Rename'}
          </button>
        </div>
      </div>
    </div>
  )
}
