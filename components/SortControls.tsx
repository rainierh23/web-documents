'use client'

import { useGlobalContext } from '@/context/GlobalContext'

export default function SortControls() {
  const { state, setSort } = useGlobalContext()
  const { by, order } = state.sort

  const handleSortBy = (sortBy: 'date' | 'name') => {
    if (by === sortBy) {
      setSort({ by, order: order === 'asc' ? 'desc' : 'asc' })
    } else {
      setSort({ by: sortBy, order: 'desc' })
    }
  }

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200">
      <h3 className="font-bold text-gray-900 mb-3">Sort by</h3>
      <div className="space-y-2">
        <button
          onClick={() => handleSortBy('date')}
          className={`w-full text-left px-3 py-2 rounded text-sm font-medium transition-colors ${
            by === 'date'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          📅 Date {by === 'date' && (order === 'desc' ? '↓' : '↑')}
        </button>
        <button
          onClick={() => handleSortBy('name')}
          className={`w-full text-left px-3 py-2 rounded text-sm font-medium transition-colors ${
            by === 'name'
              ? 'bg-blue-600 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          📝 Name {by === 'name' && (order === 'desc' ? '↓' : '↑')}
        </button>
      </div>
    </div>
  )
}
