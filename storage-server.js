#!/usr/bin/env node
/**
 * Simple S3-compatible storage server para desarrollo local
 * Almacena archivos en /tmp/storage
 */

const http = require('http')
const fs = require('fs')
const path = require('path')
const url = require('url')

const STORAGE_PATH = '/tmp/storage'
const BUCKET_NAME = 'ia-documents'
const PORT = 9001

// Crear directorio de almacenamiento
if (!fs.existsSync(STORAGE_PATH)) {
  fs.mkdirSync(STORAGE_PATH, { recursive: true })
}

const bucketPath = path.join(STORAGE_PATH, BUCKET_NAME)
if (!fs.existsSync(bucketPath)) {
  fs.mkdirSync(bucketPath, { recursive: true })
}

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true)
  const pathname = parsedUrl.pathname

  // CORS headers
  res.setHeader('Access-Control-Allow-Origin', '*')
  res.setHeader('Access-Control-Allow-Methods', 'GET, PUT, POST, DELETE, OPTIONS')
  res.setHeader('Access-Control-Allow-Headers', 'Content-Type, Authorization')

  if (req.method === 'OPTIONS') {
    res.writeHead(200)
    res.end()
    return
  }

  // Rutas del bucket
  if (pathname === `/${BUCKET_NAME}` || pathname === `/${BUCKET_NAME}/`) {
    if (req.method === 'PUT') {
      // CreateBucket
      res.writeHead(200, { 'Content-Type': 'application/json' })
      res.end(JSON.stringify({ success: true }))
      return
    }
    if (req.method === 'HEAD') {
      // HeadBucket
      res.writeHead(200)
      res.end()
      return
    }
  }

  // Upload file: PUT /{bucket}/{key}
  if (pathname.startsWith(`/${BUCKET_NAME}/`)) {
    const key = pathname.substring(BUCKET_NAME.length + 2)

    if (req.method === 'PUT') {
      const filePath = path.join(bucketPath, key)
      const fileDir = path.dirname(filePath)

      // Crear directorio si no existe
      if (!fs.existsSync(fileDir)) {
        fs.mkdirSync(fileDir, { recursive: true })
      }

      const writeStream = fs.createWriteStream(filePath)
      let fileSize = 0

      req.on('data', (chunk) => {
        fileSize += chunk.length
      })

      req.pipe(writeStream)

      writeStream.on('finish', () => {
        console.log(`✓ Archivo guardado: ${key} (${fileSize} bytes)`)
        res.writeHead(200, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ success: true, key, size: fileSize }))
      })

      writeStream.on('error', (err) => {
        console.error(`✗ Error guardando archivo: ${err.message}`)
        res.writeHead(500, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: err.message }))
      })

      return
    }

    // Download file: GET /{bucket}/{key}
    if (req.method === 'GET') {
      const filePath = path.join(bucketPath, key)

      if (!fs.existsSync(filePath)) {
        res.writeHead(404, { 'Content-Type': 'application/json' })
        res.end(JSON.stringify({ error: 'Not found' }))
        return
      }

      const stat = fs.statSync(filePath)
      res.writeHead(200, {
        'Content-Type': 'application/octet-stream',
        'Content-Length': stat.size,
      })
      fs.createReadStream(filePath).pipe(res)
      return
    }

    // Delete file: DELETE /{bucket}/{key}
    if (req.method === 'DELETE') {
      const filePath = path.join(bucketPath, key)

      if (fs.existsSync(filePath)) {
        fs.unlinkSync(filePath)
        console.log(`✓ Archivo eliminado: ${key}`)
      }

      res.writeHead(204)
      res.end()
      return
    }
  }

  // 404
  res.writeHead(404, { 'Content-Type': 'application/json' })
  res.end(JSON.stringify({ error: 'Not found' }))
})

server.listen(PORT, '127.0.0.1', () => {
  console.log(`\n✓ Storage server corriendo en http://localhost:${PORT}`)
  console.log(`✓ Bucket: ${BUCKET_NAME}`)
  console.log(`✓ Path: ${bucketPath}\n`)
})
