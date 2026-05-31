'use client'

import { useGlobalContext } from '@/context/GlobalContext'

export default function SearchInput() {
  const { state, setFilter } = useGlobalContext()
  const { filter } = state

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const value = e.target.value
    setFilter({ ...filter, search: value || undefined })
  }

  const handleClear = () => {
    setFilter({ ...filter, search: undefined })
  }

  return (
    <div className="relative">
      <input
        type="text"
        placeholder="Buscar documentos..."
        value={filter.search || ''}
        onChange={handleChange}
        className="w-full px-4 py-2 border border-gray-300 rounded-lg text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
      />
      {filter.search && (
        <button
          onClick={handleClear}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 transition-colors"
          aria-label="Limpiar búsqueda"
        >
          ✕
        </button>
      )}
    </div>
  )
}
