import { NextRequest, NextResponse } from 'next/server'
import { getDb } from '@/lib/db'
import { Document } from '@/lib/types'
import { s3Client, BUCKET } from '@/lib/storage'
import { GetObjectCommand } from '@aws-sdk/client-s3'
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

    // Obtener archivo de S3/Rustfs
    const command = new GetObjectCommand({
      Bucket: BUCKET,
      Key: document.s3Key,
    })

    const s3Response = await s3Client.send(command)

    // Convertir Body a Buffer
    let buffer: Buffer
    if (s3Response.Body) {
      const chunks: Uint8Array[] = []
      const body = s3Response.Body as any

      if (body[Symbol.asyncIterator]) {
        // Es un stream iterable
        for await (const chunk of body) {
          chunks.push(chunk)
        }
        buffer = Buffer.concat(chunks)
      } else {
        // Es un Blob o similar
        buffer = Buffer.from(await body.arrayBuffer())
      }
    } else {
      return NextResponse.json({ error: 'Failed to read file' }, { status: 500 })
    }

    // Codificar filename para RFC 2231 (soporta caracteres especiales)
    const encodedFilename = encodeURIComponent(document.originalName)
    // Fallback ASCII-safe para navegadores antiguos
    const safeFilename = document.originalName
      .replace(/[^\x20-\x7E]/g, '_') // Reemplazar caracteres no-ASCII con underscore
      .replace(/"/g, '') // Remover comillas

    // Retornar archivo con headers de descarga
    return new NextResponse(new Uint8Array(buffer), {
      status: 200,
      headers: {
        'Content-Type': document.mimeType,
        'Content-Disposition': `attachment; filename*=UTF-8''${encodedFilename}; filename="${safeFilename}"`,
        'Content-Length': buffer.length.toString(),
      },
    })
  } catch (error: any) {
    console.error('Download error:', error)
    return NextResponse.json({ error: error.message }, { status: 500 })
  }
}
