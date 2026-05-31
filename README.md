# Web Documents 📄

Aplicación web de gestión de documentos. Permite subir, organizar, buscar, filtrar y descargar archivos con metadata flexible y tags. Sin autenticación (ideal para uso en LAN interna).

---

## 🚀 Inicio Rápido

### Prerequisitos
- **Node.js** 18+
- **MongoDB** instalado localmente
- **Docker** (para Rustfs S3-compatible storage)

### Instalación y Setup

1. **Clonar e instalar dependencias:**
   ```bash
   npm install
   ```

2. **Configurar variables de entorno:**
   ```bash
   cp .env.example .env
   ```
   
   Las variables necesarias son:
   - `MONGODB_URI` - Conexión a MongoDB (ej: `mongodb://localhost:27017`)
   - `MONGODB_DB` - Nombre de la base de datos (ej: `web_documents`)
   - `AWS_*` - Credenciales y URL de Rustfs

3. **Iniciar servicios:**
   ```bash
   ./start-services.sh
   ```
   
   Esto inicia automáticamente:
   - ✅ **MongoDB** en `localhost:27017`
   - ✅ **Rustfs** en `localhost:9001` (almacenamiento S3-compatible)
   - ✅ **Next.js Dev Server** en `localhost:3000`

4. **Abrir la aplicación:**
   ```
   http://localhost:3000
   ```

---

## ⛔ Detener Servicios

```bash
./stop-services.sh
```

Detiene automáticamente todos los servicios (MongoDB, Rustfs, Next.js).

---

## 🔧 Configuración de Ambiente

### Variables Requeridas

| Variable | Descripción | Ejemplo |
|----------|-------------|---------|
| `MONGODB_URI` | Conexión a MongoDB | `mongodb://localhost:27017` |
| `MONGODB_DB` | Nombre de la base de datos | `web_documents` |
| `MONGODB_DATA_DIR` | Directorio para datos de MongoDB (persistencia) | `~/.mongodb/data` |
| `AWS_USERNAME` | Usuario para Rustfs | `rustfsadmin` |
| `AWS_PASSWORD` | Contraseña para Rustfs | `rustfsadmin` |
| `AWS_REGION` | Región AWS (Rustfs) | `us-east-1` |
| `AWS_URL` | Endpoint de Rustfs | `http://localhost:9001` |

Ver [.env.example](./.env.example) para configuración completa.

### Configuración de Persistencia MongoDB

Los datos de MongoDB se guardan en un directorio **fuera del repositorio** para que sean persistentes entre sesiones:

```bash
# Por defecto: ~/.mongodb/data (en el home del usuario)
# Para personalizar, edita el .env:
MONGODB_DATA_DIR=/ruta/a/tus/datos

# Ejemplos:
MONGODB_DATA_DIR=~/.mongodb/data              # Default - home directory
MONGODB_DATA_DIR=/var/lib/mongodb/data        # Producción
MONGODB_DATA_DIR=/mnt/data/mongodb            # Unidad externa
```

**Ventaja:** Los datos persisten entre reinicios y limpiezas de `/tmp`.

---

## 📚 Documentación

- **Arquitectura y Decisiones Técnicas:** [AGENTS.md](./AGENTS.md)
- **Retrospectiva de Desarrollo:** [RETROSPECTIVA_SESION.md](./RETROSPECTIVA_SESION.md)

---

## 🎯 Funcionalidades

✅ Subir archivos (cualquier tipo MIME)  
✅ Organizar con metadata (clave/valor) y tags  
✅ Buscar por nombre de archivo  
✅ Filtrar por tags  
✅ Ordenar por fecha o nombre (ascendente/descendente)  
✅ Editar tags y renombrar archivos  
✅ Descargar y eliminar documentos  
✅ Interfaz responsive (móvil y desktop)  

---

## 🐛 Solución de Problemas

### "La aplicación se inicia pero no muestra documentos"

**Causa:** Variables de entorno no configuradas correctamente.

**Solución:**
1. Verifica que existe el archivo `.env` en la raíz del proyecto
2. Verifica que contiene `MONGODB_URI` y `MONGODB_DB`
3. Reinicia Next.js: `npm run dev`

```bash
# Ver la configuración actual
cat .env
```

### "MongoDB: No se puede conectar"

**Solución:**
```bash
# Verificar que MongoDB está corriendo
mongosh --eval "db.adminCommand('ping')"

# Reiniciar MongoDB si es necesario
./stop-services.sh
./start-services.sh
```

### "Rustfs: Error 403 o 404"

**Solución:**
```bash
# Verificar que Rustfs está corriendo
docker ps | grep rustfs

# Verificar logs de Rustfs
docker logs rustfs
```

### "Los datos desaparecieron después de reiniciar"

**Causa:** MongoDB estaba usando almacenamiento temporal (`/tmp`).

**Solución:** Asegurate de tener configurada la variable `MONGODB_DATA_DIR`:
```bash
# Verificar que .env existe y contiene:
cat .env | grep MONGODB_DATA_DIR

# Si no está, cópiala de .env.example
cp .env.example .env

# Y reinicia los servicios
./stop-services.sh
./start-services.sh
```

La variable por defecto es `~/.mongodb/data` que persiste entre sesiones.

---

## 📊 Stack Tecnológico

| Capa | Tecnología |
|------|-----------|
| Frontend | Next.js 16 + React 19 + TypeScript |
| Backend | Node.js (via Next.js) |
| Database | MongoDB |
| Storage | Rustfs (S3-compatible) |
| Styling | Tailwind CSS v4 |

---

## 💡 Notas de Desarrollo

- La aplicación usa **Server Components** para cargar datos iniciales
- **GlobalContext** para state management (sin Redux)
- **Singleton pattern** para conexión a MongoDB (reutiliza conexión en hot-reloads)
- TypeScript estricto (sin `any` types)

Ver [AGENTS.md](./AGENTS.md) para más detalles arquitectónicos.
