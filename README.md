# Web Documents 📄

Aplicación de gestión de documentos. Permite subir, organizar, buscar y descargar archivos con metadata flexible y tags.

---

## 🚀 Iniciar la Aplicación

**Prerequisitos:**
- Node.js 18+
- MongoDB instalado
- Docker (para Rustfs)

**Ejecuta:**

```bash
./start-services.sh
```

Esto inicia automáticamente:
- ✅ MongoDB en `localhost:27017`
- ✅ Rustfs en `localhost:9001`
- ✅ Next.js Dev Server en `localhost:3000`

Abre http://localhost:3000

---

## ⛔ Detener Todo

```bash
./stop-services.sh
```

Detiene automáticamente:
- MongoDB
- Rustfs
- Next.js Dev Server

---

## 📚 Documentación Completa

- **Arquitectura:** [AGENTS.md](./AGENTS.md)
- **Sesión:** [RETROSPECTIVA_SESION.md](./RETROSPECTIVA_SESION.md)
