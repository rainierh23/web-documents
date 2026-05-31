# IA Documents — Setup & Running

## Quick Start (Recomendado)

```bash
# Ejecuta este script que inicia todos los servicios automáticamente
./start-services.sh
```

Luego accede a http://localhost:3000

## Manual Setup

Si prefieres iniciar los servicios manualmente:

### 1. MongoDB

```bash
# Asegúrate de que MongoDB está corriendo en localhost:27017
mkdir -p /tmp/mongodb/data
mongod --dbpath=/tmp/mongodb/data
```

### 2. Storage Server (para desarrollo local)

```bash
# La aplicación incluye un servidor de almacenamiento local
# que simula S3 (compatible con Rustfs)
node storage-server.js

# O para producción, usa Rustfs en Docker:
docker run -d --name rustfs \
  -p 9001:9001 \
  -e STORAGE_PATH=/data \
  -v rustfs-data:/data \
  rustfs/rustfs:latest
```

### 3. Mailhog (Email testing - opcional)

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

### Development (con servicios)

```bash
# Opción 1: Usar el script automático (recomendado)
./start-services.sh

# Opción 2: Iniciar manualmente
# Terminal 1: MongoDB
mongod --dbpath=/tmp/mongodb/data

# Terminal 2: Storage Server
node storage-server.js

# Terminal 3: Next.js
npm run dev
```

Accede a http://localhost:3000

### Production

```bash
npm run build
npm start
```

**Nota:** Para producción, reemplaza `storage-server.js` con Rustfs en Docker o S3 real.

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
├── start-services.sh     # Script para iniciar todos los servicios
├── storage-server.js     # Storage server local (desarrollo)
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

## Storage Server (Desarrollo)

Para desarrollo local, la aplicación incluye un servidor de almacenamiento simple (`storage-server.js`) que simula S3:

- **Puerto:** 9001
- **Ruta de archivos:** `/tmp/storage/ia-documents/`
- **Implementa:** HeadBucket, PutObject, GetObject, DeleteObject (compatible S3)

### Características del Storage Server:
- ✅ Compatible con AWS SDK S3
- ✅ Crea automáticamente el bucket `ia-documents`
- ✅ Almacena archivos en el filesystem
- ✅ CORS habilitado para desarrollo
- ✅ Manejo de errores y logging

### Para Producción:
Reemplaza `storage-server.js` con:
- **Rustfs en Docker:** (incluido en AGENTS.md)
- **AWS S3 real:** (cambia AWS_URL en .env.local)
- **MinIO:** (S3-compatible)

## Next Steps

1. Ejecuta `./start-services.sh` (inicia todos los servicios)
2. Abre http://localhost:3000
3. Sube un archivo de prueba con metadatos y tags
4. Verifica que aparece en la lista
5. Descarga o elimina el documento
6. Prueba filtrado por tags
7. Verifica que los archivos se guardaron en `/tmp/storage/ia-documents/`
