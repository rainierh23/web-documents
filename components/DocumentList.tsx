'use client'

import { Document } from '@/lib/types'
import DocumentCard from './DocumentCard'
import { useGlobalContext } from '@/context/GlobalContext'

export default function DocumentList() {
  const { state } = useGlobalContext()
  const { documents, filter, sort } = state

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

  const sortedDocuments = [...filteredDocuments].sort((a, b) => {
    let compareValue = 0

    if (sort.by === 'date') {
      const dateA = new Date(a.uploadedAt).getTime()
      const dateB = new Date(b.uploadedAt).getTime()
      compareValue = dateA - dateB
    } else if (sort.by === 'name') {
      compareValue = a.originalName.localeCompare(b.originalName)
    }

    return sort.order === 'asc' ? compareValue : -compareValue
  })

  if (sortedDocuments.length === 0) {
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
      {sortedDocuments.map((doc) => (
        <DocumentCard key={String(doc._id)} document={doc} />
      ))}
    </div>
  )
}
