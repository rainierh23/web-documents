import { ObjectId } from 'mongodb'

export interface Document {
  _id: ObjectId | string
  filename: string
  originalName: string
  mimeType: string
  size: number
  s3Key: string
  bucket: string
  uploadedAt: Date
  metadata: Record<string, string>
  tags: string[]
}

export interface CreateDocumentInput {
  filename: string
  originalName: string
  mimeType: string
  size: number
  metadata: Record<string, string>
  tags: string[]
}

export interface MetadataEntry {
  key: string
  value: string
}
