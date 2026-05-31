'use client'

import { useEffect } from 'react'
import { useGlobalContext } from '@/context/GlobalContext'
import { Document } from '@/lib/types'

export function InitialDataLoader({ documents, tags }: { documents: Document[]; tags: string[] }) {
  const { setDocuments, setTags } = useGlobalContext()

  useEffect(() => {
    setDocuments(documents)
    setTags(tags)
  }, [])

  return null
}
