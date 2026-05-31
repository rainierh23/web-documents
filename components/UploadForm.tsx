'use client'

import { useState } from 'react'
import { useGlobalContext } from '@/context/GlobalContext'

export default function UploadForm() {
  const { addDocument, addTags, state } = useGlobalContext()
  const [file, setFile] = useState<File | null>(null)
  const [metadata, setMetadata] = useState<Array<{ key: string; value: string }>>([])
  const [tags, setTags] = useState<string>('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFile(e.target.files?.[0] || null)
  }

  const handleMetadataChange = (index: number, field: 'key' | 'value', value: string) => {
    const newMetadata = [...metadata]
    newMetadata[index] = { ...newMetadata[index], [field]: value }
    setMetadata(newMetadata)
  }

  const addMetadataField = () => {
    setMetadata([...metadata, { key: '', value: '' }])
  }

  const removeMetadataField = (index: number) => {
    setMetadata(metadata.filter((_, i) => i !== index))
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!file) {
      setError('Please select a file')
      return
    }

    setLoading(true)
    setError(null)

    try {
      const metadataObj = metadata.reduce(
        (acc, { key, value }) => {
          if (key) acc[key] = value
          return acc
        },
        {} as Record<string, string>
      )

      const tagsList = tags
        .split(',')
        .map((t) => t.trim())
        .filter((t) => t.length > 0)

      const formData = new FormData()
      formData.append('file', file)
      formData.append('metadata', JSON.stringify(metadataObj))
      formData.append('tags', JSON.stringify(tagsList))

      const response = await fetch('/api/documents', {
        method: 'POST',
        body: formData,
      })

      if (!response.ok) {
        const data = await response.json()
        throw new Error(data.error || 'Upload failed')
      }

      const document = await response.json()
      addDocument(document)

      // Actualizar tags si el documento tiene tags
      if (document.tags && document.tags.length > 0) {
        addTags(document.tags)
      }

      setFile(null)
      setMetadata([])
      setTags('')
      ;(e.target as HTMLFormElement).reset()
    } catch (err: any) {
      setError(err.message)
    } finally {
      setLoading(false)
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-white p-8 rounded-lg border border-blue-100">
      <h2 className="text-2xl font-bold text-blue-600 mb-6">Upload Document</h2>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">File</label>
        <input
          type="file"
          onChange={handleFileChange}
          className="block w-full text-sm text-gray-500 file:bg-blue-600 file:text-white file:px-4 file:py-2 file:rounded file:border-0 file:cursor-pointer"
          disabled={loading}
        />
        {file && <p className="text-sm text-gray-600 mt-2">Selected: {file.name}</p>}
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Metadata</label>
        <div className="space-y-2">
          {metadata.map((item, index) => (
            <div key={index} className="flex gap-2">
              <input
                type="text"
                placeholder="Key"
                value={item.key}
                onChange={(e) => handleMetadataChange(index, 'key', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm"
                disabled={loading}
              />
              <input
                type="text"
                placeholder="Value"
                value={item.value}
                onChange={(e) => handleMetadataChange(index, 'value', e.target.value)}
                className="flex-1 px-3 py-2 border border-gray-300 rounded text-sm"
                disabled={loading}
              />
              <button
                type="button"
                onClick={() => removeMetadataField(index)}
                className="px-3 py-2 bg-red-100 text-red-600 rounded text-sm font-medium hover:bg-red-200 disabled:opacity-50"
                disabled={loading}
              >
                Remove
              </button>
            </div>
          ))}
        </div>
        <button
          type="button"
          onClick={addMetadataField}
          className="mt-2 px-4 py-2 bg-blue-100 text-blue-600 rounded text-sm font-medium hover:bg-blue-200 disabled:opacity-50"
          disabled={loading}
        >
          Add Metadata
        </button>
      </div>

      <div className="mb-6">
        <label className="block text-sm font-medium text-gray-700 mb-2">Tags (comma-separated)</label>
        <input
          type="text"
          value={tags}
          onChange={(e) => setTags(e.target.value)}
          placeholder="e.g. important, review, archive"
          className="w-full px-3 py-2 border border-gray-300 rounded text-sm"
          disabled={loading}
        />
      </div>

      {error && <div className="mb-4 p-3 bg-red-100 text-red-600 rounded text-sm">{error}</div>}

      <button
        type="submit"
        disabled={loading || !file}
        className="w-full px-4 py-2 bg-blue-600 text-white rounded font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {loading ? 'Uploading...' : 'Upload'}
      </button>
    </form>
  )
}
