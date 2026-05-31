# Web Documents 📄

Aplicación de gestión de documentos sin autenticación. Permite subir, organizar, buscar y descargar archivos con metadata flexible y tags.

**Caso de uso:** Repositorio de archivos para equipos en LAN interna confiada.

---

## 🚀 Quick Start

### Prerequisitos
- **Node.js 18+** (incluye npm)
- **MongoDB** instalado localmente
- **Docker** (para Rustfs y Mailhog)

---

## 📋 Iniciar la Aplicación

### 1️⃣ **Preparar Servicios (Docker)**

```bash
# Inicia MongoDB local (si no está corriendo)
# En otra terminal:
mongod

# Inicia Rustfs (S3-compatible storage) y Mailhog
docker compose up -d
```

**O manualmente:**

```bash
# Terminal 1: Rustfs (puerto 9001)
docker run -d \
  -p 9001:9000 \
  -e MINIO_ROOT_USER=rustfsadmin \
  -e MINIO_ROOT_PASSWORD=rustfsadmin \
  --name rustfs \
  minio/minio server /data

# Terminal 2: Mailhog (puerto 1025 para SMTP, 8025 para UI)
docker run -d \
  -p 1025:1025 \
  -p 8025:8025 \
  --name mailhog \
  mailhog/mailhog
```

### 2️⃣ **Instalar Dependencias**

```bash
npm install
```

### 3️⃣ **Verificar Variables de Ambiente**

El archivo `.env.local` ya está configurado:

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

Si cambias las credenciales de Docker, actualiza este archivo.

### 4️⃣ **Iniciar Servidor de Desarrollo**

```bash
npm run dev
```

Abre [http://localhost:3000](http://localhost:3000) en el navegador.

---

## ✨ Verificar que Todo Funciona

1. **Frontend cargó:** Ves interfaz de Web Documents
2. **Base de datos conectada:** Puedes subir un archivo
3. **Storage funciona:** El archivo se guarda y puedes descargarlo
4. **Búsqueda y filtros:** Puedes buscar por nombre y filtrar por tags

**Logs esperados en terminal:**
```
✓ Compiled successfully in X.Xs
✓ Ready in Xms
✓ MongoDB connected to web_documents
```

---

## ⛔ Detener la Aplicación

### Opción 1: Detener solo la App (mantener servicios)

```bash
# En la terminal donde corre `npm run dev`:
Ctrl + C
```

Los servicios MongoDB, Rustfs y Mailhog siguen corriendo.

### Opción 2: Detener Todo

```bash
# Detener servicios Docker
docker compose down

# O manualmente:
docker stop rustfs mailhog
docker rm rustfs mailhog

# Detener MongoDB (en su terminal):
Ctrl + C
```

---

## 🔨 Comandos Útiles

```bash
# Desarrollo
npm run dev          # Inicia servidor dev con hot-reload

# Producción
npm run build        # Compila para producción
npm start            # Inicia servidor de producción

# Linting
npm run lint         # Verifica código

# Testing (cuando esté implementado)
npm test             # Ejecuta tests (Jest + Playwright)
```

---

## 🗂️ Estructura del Proyecto

```
web-documents/
├── app/
│   ├── api/              # API routes (Next.js)
│   ├── layout.tsx        # Root layout con GlobalContext
│   ├── page.tsx          # Home page
│   └── globals.css       # Tailwind styles
├── components/           # React components
├── context/             # GlobalContext (state management)
├── lib/                 # Utilitarios (db, storage, types)
├── .env.local          # Variables de ambiente
└── package.json
```

---

## 📊 Puertos Usados

| Servicio | Puerto | URL |
|----------|--------|-----|
| **Next.js Dev** | 3000 | http://localhost:3000 |
| **Rustfs (S3)** | 9001 | http://localhost:9001 |
| **Mailhog UI** | 8025 | http://localhost:8025 |
| **Mailhog SMTP** | 1025 | localhost:1025 |
| **MongoDB** | 27017 | mongodb://localhost:27017 |

---

## 🔍 Troubleshooting

### Error: "Cannot connect to MongoDB"
```bash
# Verifica que MongoDB esté corriendo
mongod

# O conéctate manualmente
mongo mongodb://localhost:27017/web_documents
```

### Error: "Rustfs connection refused"
```bash
# Verifica que Docker está corriendo
docker ps

# Inicia Rustfs
docker run -d -p 9001:9000 \
  -e MINIO_ROOT_USER=rustfsadmin \
  -e MINIO_ROOT_PASSWORD=rustfsadmin \
  --name rustfs \
  minio/minio server /data
```

### Error: "Port 3000 already in use"
```bash
# Mata el proceso en el puerto
lsof -ti:3000 | xargs kill -9

# O usa otro puerto
PORT=3001 npm run dev
```

### Los documentos no aparecen después de subir
- Verifica que Rustfs está corriendo: `docker ps | grep rustfs`
- Verifica MongoDB: `mongo --eval "db.web_documents.documents.find()" mongodb://localhost:27017/web_documents`
- Revisa la consola del navegador (F12) para errores de red

---

## ✨ Features

✅ **Subir archivos** (cualquier tipo MIME)  
✅ **Metadata flexible** (clave/valor)  
✅ **Tags** para organización  
✅ **Búsqueda** por nombre  
✅ **Filtrado** por tag  
✅ **Ordenación** por fecha o nombre  
✅ **Renombrar** documentos  
✅ **Editar tags** de documentos  
✅ **Descargar** archivos  
✅ **Eliminar** documentos  

---

## 🔒 Seguridad

⚠️ **Sin autenticación:** Esta app está diseñada para redes internas confiadas.

Para producción pública, agrega:
- OAuth2 / JWT authentication
- Rate limiting
- Validación de MIME types
- Virus scanning
- Logging y auditoría

---

## 📖 Documentación Adicional

- **Arquitectura:** Ver [AGENTS.md](./AGENTS.md)
- **Retrospectiva:** Ver [RETROSPECTIVA_SESION.md](./RETROSPECTIVA_SESION.md)
- **Patrones:** Ver [Memoria del Proyecto](/.claude/projects/-home-master-ia-master-projects-web-documents/memory/)

---

## 💡 Próximos Pasos

1. Implementar tests e2e (Playwright)
2. Agregar pagination si > 100 documentos
3. Preview de PDF/video en modal
4. Múltiples uploads simultáneos
5. Autenticación para producción

---

**Última actualización:** 2026-05-31  
**Estado:** ✅ Production-ready (LAN interna)
