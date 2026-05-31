# IA Documents — Setup & Running

## Prerequisites

Estos servicios deben estar ejecutándose antes de usar la aplicación:

### 1. MongoDB

```bash
# Asegúrate de que MongoDB está corriendo en localhost:27017
mongod --dbpath=/your/data/path
```

### 2. Rustfs (S3-compatible storage)

```bash
# Ejecutar en Docker
docker run -d --name rustfs \
  -p 9001:9001 \
  -e STORAGE_PATH=/data \
  -v rustfs-data:/data \
  rustfs/rustfs:latest
```

### 3. Mailhog (Email testing)

```bash
# Ejecutar en Docker
docker run -d --name mailhog \
  -p 1025:1025 \
  -p 8025:8025 \
  mailhog/mailhog
```

## Environment Setup

El fichero `.env.local` ya está configurado con:

```env
MONGODB_URI=mongodb://localhost:27017
MONGODB_DB=web_documents
AWS_USERNAME=rustfsadmin
AWS_PASSWORD=rustfsadmin
AWS_REGION=us-east-1
AWS_URL=http://localhost:9001
MAILHOG_HOST=localhost
MAILHOG_PORT=1025
```

Si necesitas cambiar algún valor, edita `.env.local`.

## Running the Application

### Development

```bash
npm run dev
```

Accede a http://localhost:3000

### Production

```bash
npm run build
npm start
```

## Features

✅ **Upload documents** — sube archivos con metadata y tags
✅ **Metadata** — añade pares clave/valor a cada documento
✅ **Tags** — asigna tags y filtra por ellos
✅ **Storage** — los archivos se guardan en Rustfs (S3-compatible)
✅ **Database** — metadatos en MongoDB
✅ **No Auth** — acceso público sin autenticación

## API Endpoints

- `GET /api/documents` — lista todos los documentos
- `POST /api/documents` — sube un nuevo documento (FormData)
- `GET /api/documents/[id]` — obtiene un documento por ID
- `DELETE /api/documents/[id]` — elimina un documento
- `GET /api/tags` — lista todos los tags únicos

## Project Structure

```
├── app/
│   ├── api/              # Route handlers
│   ├── layout.tsx        # Root layout con GlobalContextProvider
│   ├── page.tsx          # Home page (dinámica)
│   └── globals.css       # Tailwind + estilos globales
├── components/
│   ├── UploadForm.tsx    # Formulario de upload
│   ├── DocumentCard.tsx  # Tarjeta de documento
│   ├── DocumentList.tsx  # Grid de documentos
│   ├── TagFilter.tsx     # Sidebar de filtros
│   └── InitialDataLoader.tsx
├── context/
│   └── GlobalContext.tsx # State management
├── lib/
│   ├── db.ts            # MongoDB singleton
│   ├── storage.ts       # S3/Rustfs client
│   ├── mail.ts          # Mailhog transporter
│   └── types.ts         # TypeScript interfaces
├── proxy.ts             # Next.js 16 proxy (reemplaza middleware)
└── AGENTS.md            # Reglas y arquitectura del proyecto
```

## Troubleshooting

### MongoDB connection error

Asegúrate de que MongoDB está corriendo:

```bash
# Verificar conexión
mongosh --eval "db.version()"
```

### Rustfs bucket not found

El bucket `ia-documents` se crea automáticamente en la primera solicitud. Si hay error:

```bash
# Acceder a la UI de Rustfs
# http://localhost:9001
# (usuario: rustfsadmin / contraseña: rustfsadmin)
```

### Port already in use

Si el puerto 3000 ya está en uso:

```bash
npm run dev -- -p 3001
```

## Database Schema

### Collection: documents

```javascript
{
  _id: ObjectId,
  filename: string,           // nombre del archivo
  originalName: string,       // nombre original
  mimeType: string,           // ej. "application/pdf"
  size: number,               // tamaño en bytes
  s3Key: string,              // clave en S3/Rustfs
  bucket: string,             // "ia-documents"
  uploadedAt: Date,
  metadata: {                 // pares clave/valor
    [key]: string
  },
  tags: [string]              // array de tags
}
```

## Performance Notes

- MongoDB singleton reutiliza conexión entre requests
- S3/Rustfs client se inicializa una sola vez
- GlobalContext optimizado con `useReducer` en lugar de múltiples states
- Página es dinámica (`force-dynamic`) para mejor manejo de errores

## Next Steps

1. Inicia los servicios (MongoDB, Rustfs, Mailhog)
2. Ejecuta `npm run dev`
3. Abre http://localhost:3000
4. Sube un archivo de prueba
5. Verifica que aparece en la lista y en Rustfs
6. Prueba filtrado por tags
