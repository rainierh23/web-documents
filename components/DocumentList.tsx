'use client'

import { Document } from '@/lib/types'
import DocumentCard from './DocumentCard'
import { useGlobalContext } from '@/context/GlobalContext'

export default function DocumentList() {
  const { state } = useGlobalContext()
  const { documents, filter } = state

  const filteredDocuments = documents.filter((doc) => {
    if (filter.tag && !doc.tags.includes(filter.tag)) {
      return false
    }
    if (filter.search) {
      const search = filter.search.toLowerCase()
      if (!doc.originalName.toLowerCase().includes(search)) {
        return false
      }
    }
    return true
  })

  if (filteredDocuments.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-gray-500 text-lg">
          {documents.length === 0 ? 'No documents yet. Start by uploading one!' : 'No documents match your filter.'}
        </p>
      </div>
    )
  }

  return (
    <div className="space-y-3">
      {filteredDocuments.map((doc) => (
        <DocumentCard key={String(doc._id)} document={doc} />
      ))}
    </div>
  )
}
