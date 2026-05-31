import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { deleteFile } from '@/lib/storage'
import { Document } from '@/lib/types'
import { ObjectId } from 'mongodb'

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const db = await getDb()
    const document = await db.collection<Document>('documents').findOne({
      _id: new ObjectId(id),
    })

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    return NextResponse.json(document)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function PATCH(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const body = await request.json()
    const db = await getDb()

    const updateData: any = {}
    if (body.tags !== undefined) {
      updateData.tags = body.tags
    }
    if (body.originalName !== undefined) {
      updateData.originalName = body.originalName
    }

    await db.collection<Document>('documents').findOneAndUpdate(
      { _id: new ObjectId(id) },
      { $set: updateData }
    )

    const updatedDoc = await db.collection<Document>('documents').findOne({
      _id: new ObjectId(id),
    })

    if (!updatedDoc) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    return NextResponse.json(updatedDoc)
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}

export async function DELETE(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await params
    const db = await getDb()

    const document = await db.collection<Document>('documents').findOne({
      _id: new ObjectId(id),
    })

    if (!document) {
      return NextResponse.json({ error: 'Document not found' }, { status: 404 })
    }

    await deleteFile(document.s3Key)
    await db.collection('documents').deleteOne({
      _id: new ObjectId(id),
    })

    return NextResponse.json({ success: true })
  } catch (error: any) {
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
