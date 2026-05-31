import { getDb } from '@/lib/db'
import { Document } from '@/lib/types'
import UploadForm from '@/components/UploadForm'
import DocumentList from '@/components/DocumentList'
import TagFilter from '@/components/TagFilter'
import SortControls from '@/components/SortControls'
import SearchInput from '@/components/SearchInput'
import { InitialDataLoader } from '@/components/InitialDataLoader'

export const dynamic = 'force-dynamic'

async function loadInitialData() {
  try {
    const db = await getDb()
    const documents = await db.collection<Document>('documents').find({}).toArray()

    // Convertir ObjectId a string para serialización
    const serializedDocuments = documents.map((doc) => ({
      ...doc,
      _id: String(doc._id),
    }))

    const tagsSet = new Set<string>()
    documents.forEach((doc) => {
      doc.tags.forEach((tag) => tagsSet.add(tag))
    })
    const tags = Array.from(tagsSet).sort()

    return { documents: serializedDocuments, tags }
  } catch (error) {
    console.error('Failed to load documents:', error)
    return { documents: [], tags: [] }
  }
}

export default async function Home() {
  const { documents, tags } = await loadInitialData()

  return (
    <>
      <InitialDataLoader documents={documents} tags={tags} />
      <div className="min-h-screen bg-gray-50">
        <header className="bg-white border-b border-gray-200 py-6 px-8">
          <div className="max-w-7xl mx-auto">
            <h1 className="text-4xl font-bold text-gray-900">IA Documents</h1>
            <p className="text-gray-600 mt-2">Upload, organize, and manage your files with metadata and tags</p>
          </div>
        </header>

        <main className="flex-1">
          <div className="max-w-7xl mx-auto px-8 py-12">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              <div className="lg:col-span-1">
                <div className="sticky top-8 space-y-4">
                  <TagFilter />
                  <SortControls />
                </div>
              </div>

              <div className="lg:col-span-3 space-y-8">
                <UploadForm />
                <SearchInput />
                <div>
                  <h2 className="text-2xl font-bold text-gray-900 mb-6">Documents</h2>
                  <DocumentList />
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </>
  )
}
