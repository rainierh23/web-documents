#!/bin/bash

# Script para iniciar todos los servicios necesarios para IA Documents

set -e

echo "🚀 Iniciando servicios para IA Documents..."
echo ""

# 1. MongoDB
echo "1️⃣  Iniciando MongoDB..."
mkdir -p /tmp/mongodb/data
mongod --dbpath=/tmp/mongodb/data --logpath=/tmp/mongodb.log --fork > /dev/null 2>&1
sleep 2

# Verificar que MongoDB está corriendo
if mongosh --eval "db.version()" > /dev/null 2>&1; then
  echo "   ✓ MongoDB corriendo en localhost:27017"
else
  echo "   ✗ Error iniciando MongoDB"
  exit 1
fi

# 2. Storage Server
echo ""
echo "2️⃣  Iniciando Storage Server..."
cd "$(dirname "$0")"

# Matar proceso anterior si existe
pkill -f "node.*storage-server.js" 2>/dev/null || true
sleep 1

node storage-server.js > /tmp/storage-server.log 2>&1 &
STORAGE_PID=$!
sleep 2

if curl -s -X HEAD http://localhost:9001/ia-documents > /dev/null 2>&1; then
  echo "   ✓ Storage Server corriendo en http://localhost:9001"
else
  echo "   ✗ Error iniciando Storage Server"
  kill $STORAGE_PID 2>/dev/null || true
  exit 1
fi

# 3. Next.js Dev Server
echo ""
echo "3️⃣  Iniciando Next.js Dev Server..."

# Matar proceso anterior si existe
pkill -f "next dev" 2>/dev/null || true
sleep 1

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
echo "  • MongoDB:        localhost:27017"
echo "  • Storage Server: localhost:9001"
echo "  • Next.js:        localhost:3000"
echo ""
echo "Para detener los servicios, ejecuta:"
echo "  pkill mongod"
echo "  pkill -f 'node.*storage-server.js'"
echo "  pkill -f 'next dev'"
echo ""
