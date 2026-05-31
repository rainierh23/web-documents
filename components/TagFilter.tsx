'use client'

import { useGlobalContext } from '@/context/GlobalContext'

export default function TagFilter() {
  const { state, setFilter } = useGlobalContext()
  const { tags, filter } = state

  const handleTagClick = (tag: string) => {
    if (filter.tag === tag) {
      setFilter({ ...filter, tag: undefined })
    } else {
      setFilter({ ...filter, tag })
    }
  }

  const handleClearFilter = () => {
    setFilter({ ...filter, tag: undefined })
  }

  return (
    <div className="bg-white p-4 rounded-lg border border-gray-200">
      <h3 className="font-bold text-gray-900 mb-4">Tags</h3>

      {tags.length === 0 ? (
        <p className="text-sm text-gray-500">No tags yet</p>
      ) : (
        <div className="space-y-2">
          {tags.map((tag) => (
            <button
              key={tag}
              onClick={() => handleTagClick(tag)}
              className={`block w-full text-left px-3 py-2 rounded text-sm font-medium transition-colors ${
                filter.tag === tag
                  ? 'bg-blue-600 text-white'
                  : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
              }`}
            >
              {tag}
            </button>
          ))}
        </div>
      )}

      {filter.tag && (
        <button
          onClick={handleClearFilter}
          className="w-full mt-4 px-3 py-2 bg-gray-100 text-gray-700 rounded text-sm font-medium hover:bg-gray-200 transition-colors"
        >
          Clear Filter
        </button>
      )}
    </div>
  )
}
