'use client'

import { createContext, useContext, useReducer, ReactNode } from 'react'
import { Document } from '@/lib/types'

interface GlobalState {
  documents: Document[]
  tags: string[]
  filter: {
    tag?: string
    search?: string
  }
  sort: {
    by: 'date' | 'name'
    order: 'asc' | 'desc'
  }
}

type Action =
  | { type: 'SET_DOCUMENTS'; payload: Document[] }
  | { type: 'ADD_DOCUMENT'; payload: Document }
  | { type: 'UPDATE_DOCUMENT'; payload: Document }
  | { type: 'REMOVE_DOCUMENT'; payload: string }
  | { type: 'SET_TAGS'; payload: string[] }
  | { type: 'ADD_TAGS'; payload: string[] }
  | { type: 'SET_FILTER'; payload: { tag?: string; search?: string } }
  | { type: 'SET_SORT'; payload: { by: 'date' | 'name'; order: 'asc' | 'desc' } }

const initialState: GlobalState = {
  documents: [],
  tags: [],
  filter: {},
  sort: { by: 'date', order: 'desc' },
}

function globalReducer(state: GlobalState, action: Action): GlobalState {
  switch (action.type) {
    case 'SET_DOCUMENTS':
      return { ...state, documents: action.payload }
    case 'ADD_DOCUMENT':
      return { ...state, documents: [action.payload, ...state.documents] }
    case 'UPDATE_DOCUMENT':
      return {
        ...state,
        documents: state.documents.map((doc) =>
          doc._id === action.payload._id ? action.payload : doc
        ),
      }
    case 'REMOVE_DOCUMENT':
      return {
        ...state,
        documents: state.documents.filter((doc) => doc._id !== action.payload),
      }
    case 'SET_TAGS':
      return { ...state, tags: action.payload }
    case 'ADD_TAGS': {
      const newTags = new Set(state.tags)
      action.payload.forEach((tag) => newTags.add(tag))
      return { ...state, tags: Array.from(newTags).sort() }
    }
    case 'SET_FILTER':
      return { ...state, filter: action.payload }
    case 'SET_SORT':
      return { ...state, sort: action.payload }
    default:
      return state
  }
}

const GlobalContext = createContext<{
  state: GlobalState
  setDocuments: (docs: Document[]) => void
  addDocument: (doc: Document) => void
  updateDocument: (doc: Document) => void
  removeDocument: (id: string) => void
  setTags: (tags: string[]) => void
  addTags: (tags: string[]) => void
  recalculateTags: (docs?: Document[]) => void
  setFilter: (filter: { tag?: string; search?: string }) => void
  setSort: (sort: { by: 'date' | 'name'; order: 'asc' | 'desc' }) => void
} | null>(null)

export function GlobalContextProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(globalReducer, initialState)

  const setDocuments = (docs: Document[]) => {
    dispatch({ type: 'SET_DOCUMENTS', payload: docs })
  }

  const addDocument = (doc: Document) => {
    dispatch({ type: 'ADD_DOCUMENT', payload: doc })
  }

  const updateDocument = (doc: Document) => {
    dispatch({ type: 'UPDATE_DOCUMENT', payload: doc })
  }

  const removeDocument = (id: string) => {
    dispatch({ type: 'REMOVE_DOCUMENT', payload: id })
  }

  const setTags = (tags: string[]) => {
    dispatch({ type: 'SET_TAGS', payload: tags })
  }

  const addTags = (tags: string[]) => {
    dispatch({ type: 'ADD_TAGS', payload: tags })
  }

  const recalculateTags = (docs?: Document[]) => {
    const documentsToUse = docs || state.documents
    const tagsSet = new Set<string>()
    documentsToUse.forEach((doc) => {
      doc.tags.forEach((tag) => tagsSet.add(tag))
    })
    const tags = Array.from(tagsSet).sort()
    dispatch({ type: 'SET_TAGS', payload: tags })
  }

  const setFilter = (filter: { tag?: string; search?: string }) => {
    dispatch({ type: 'SET_FILTER', payload: filter })
  }

  const setSort = (sort: { by: 'date' | 'name'; order: 'asc' | 'desc' }) => {
    dispatch({ type: 'SET_SORT', payload: sort })
  }

  return (
    <GlobalContext.Provider
      value={{ state, setDocuments, addDocument, updateDocument, removeDocument, setTags, addTags, recalculateTags, setFilter, setSort }}
    >
      {children}
    </GlobalContext.Provider>
  )
}

export function useGlobalContext() {
  const context = useContext(GlobalContext)
  if (!context) {
    throw new Error('useGlobalContext must be used within GlobalContextProvider')
  }
  return context
}
