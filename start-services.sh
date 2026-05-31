#!/bin/bash

# Script para iniciar todos los servicios necesarios para IA Documents

set -e

echo "🚀 Iniciando servicios para IA Documents..."
echo ""

# Verificar que Docker está corriendo
if ! command -v docker &> /dev/null; then
  echo "❌ Docker no está disponible"
  echo "Asegúrate de que Docker Desktop está corriendo"
  exit 1
fi

# 1. MongoDB
echo "1️⃣  Iniciando MongoDB..."

# Load environment variables from .env if exists
if [ -f .env ]; then
  export $(grep -v '^#' .env | xargs)
fi

# Use MONGODB_DATA_DIR environment variable or default to ~/.mongodb/data
MONGODB_DATA_DIR=${MONGODB_DATA_DIR:-~/.mongodb/data}
# Expand ~ to actual home directory
MONGODB_DATA_DIR="${MONGODB_DATA_DIR/#\~/$HOME}"

mkdir -p "$MONGODB_DATA_DIR"
mongod --dbpath="$MONGODB_DATA_DIR" --logpath=/tmp/mongodb.log --fork > /dev/null 2>&1
sleep 2

# Verificar que MongoDB está corriendo
if mongosh --eval "db.version()" > /dev/null 2>&1; then
  echo "   ✓ MongoDB corriendo en localhost:27017"
else
  echo "   ✗ Error iniciando MongoDB"
  exit 1
fi

# 2. Rustfs (Docker)
echo ""
echo "2️⃣  Iniciando Rustfs en Docker..."

# Detener contenedor anterior si existe
docker stop rustfs 2>/dev/null || true
docker rm rustfs 2>/dev/null || true
sleep 1

docker run -d --name rustfs \
  -p 9001:9001 \
  -e STORAGE_PATH=/data \
  -e RUSTFS_ALLOW_INSECURE_DEFAULT_CREDENTIALS=true \
  -v rustfs-data:/data \
  --restart unless-stopped \
  rustfs/rustfs:latest > /dev/null 2>&1

sleep 3

if curl -s -X HEAD http://localhost:9001/ia-documents > /dev/null 2>&1; then
  echo "   ✓ Rustfs corriendo en http://localhost:9001 (Docker)"
else
  echo "   ✗ Error iniciando Rustfs"
  docker logs rustfs | head -10
  exit 1
fi

# 3. Next.js Dev Server
echo ""
echo "3️⃣  Iniciando Next.js Dev Server..."

cd "$(dirname "$0")"

npm run dev > /tmp/dev-server.log 2>&1 &
DEV_PID=$!
sleep 5

if curl -s http://localhost:3000 | grep -q "IA Documents"; then
  echo "   ✓ Next.js Dev Server corriendo en http://localhost:3000"
else
  echo "   ✗ Error iniciando Next.js Dev Server"
  echo "   Logs:"
  tail -10 /tmp/dev-server.log
  kill $DEV_PID 2>/dev/null || true
  exit 1
fi

echo ""
echo "================================"
echo "✅ Todos los servicios iniciados"
echo "================================"
echo ""
echo "🌐 Accede a http://localhost:3000"
echo ""
echo "Servicios corriendo:"
echo "  • MongoDB: localhost:27017"
echo "  • Rustfs:  localhost:9001 (Docker)"
echo "  • Next.js: localhost:3000"
echo ""
echo "Para detener los servicios, ejecuta:"
echo "  pkill mongod"
echo "  docker stop rustfs"
echo "  pkill -f 'next dev'"
echo ""
