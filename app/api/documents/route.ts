import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { uploadFile } from '@/lib/storage'
import { Document } from '@/lib/types'
import { ObjectId } from 'mongodb'

export async function GET() {
  try {
    const db = await getDb()
    const documents = await db.collection<Document>('documents').find({}).toArray()
    return NextResponse.json(documents)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function POST(request: NextRequest) {
  try {
    const formData = await request.formData()
    const file = formData.get('file') as File
    const metadata = JSON.parse((formData.get('metadata') as string) || '{}')
    const tags = JSON.parse((formData.get('tags') as string) || '[]')

    if (!file) {
      return NextResponse.json({ error: 'No file provided' }, { status: 400 })
    }

    const buffer = Buffer.from(await file.arrayBuffer())
    const s3Key = `${Date.now()}-${file.name}`

    await uploadFile(s3Key, buffer, file.type)

    const db = await getDb()
    const documentId = new ObjectId()
    const document: Document = {
      _id: documentId,
      filename: file.name,
      originalName: file.name,
      mimeType: file.type,
      size: file.size,
      s3Key,
      bucket: 'ia-documents',
      uploadedAt: new Date(),
      metadata,
      tags,
    }

    await db.collection<Document>('documents').insertOne(document as any)

    return NextResponse.json(document, { status: 201 })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
