#!/bin/bash

# Script para detener todos los servicios de IA Documents

echo "🛑 Deteniendo servicios para IA Documents..."
echo ""

# 1. Detener Next.js Dev Server
echo "1️⃣  Deteniendo Next.js Dev Server..."
pkill -f "next dev" 2>/dev/null || true
sleep 1
echo "   ✓ Next.js detenido"

# 2. Detener MongoDB
echo ""
echo "2️⃣  Deteniendo MongoDB..."
mongosh --eval "db.adminCommand('shutdown')" 2>/dev/null || pkill -9 mongod 2>/dev/null || true
sleep 1
echo "   ✓ MongoDB detenido"

# 3. Detener Rustfs (Docker)
echo ""
echo "3️⃣  Deteniendo Rustfs (Docker)..."
if docker ps | grep -q rustfs; then
  docker stop rustfs > /dev/null 2>&1
  echo "   ✓ Rustfs detenido"
else
  echo "   (No estaba corriendo)"
fi

# 4. Detener Storage Server (si está corriendo)
echo ""
echo "4️⃣  Deteniendo Storage Server..."
pkill -f "node.*storage-server.js" 2>/dev/null || true
sleep 1
echo "   ✓ Storage Server detenido"

echo ""
echo "================================"
echo "✅ Todos los servicios detenidos"
echo "================================"
echo ""
echo "Para reiniciar, ejecuta:"
echo "  ./start-services.sh"
echo ""
