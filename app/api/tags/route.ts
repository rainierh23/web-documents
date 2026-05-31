import { NextResponse } from 'next/server'
import { getDb } from '@/lib/db'

export async function GET() {
  try {
    const db = await getDb()
    const documents = await db.collection('documents').find({}).project({ tags: 1 }).toArray()

    const tagsSet = new Set<string>()
    documents.forEach((doc: any) => {
      if (Array.isArray(doc.tags)) {
        doc.tags.forEach((tag: string) => tagsSet.add(tag))
      }
    })

    const tags = Array.from(tagsSet).sort()
    return NextResponse.json({ tags })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
