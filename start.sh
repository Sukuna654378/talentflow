#!/bin/bash
# TalentFlow Enterprise Startup Script

echo "🚀 Starting TalentFlow Infrastructure (Docker)..."
docker-compose up -d

echo "⏳ Waiting for services to initialize..."
sleep 5

echo "🛠️ Synchronizing Database Schema..."
cd server
npx prisma migrate dev --name bridge_final --skip-generate
npm run dev &
BACKEND_PID=$!

echo "🎨 Starting Frontend Development Server..."
cd ../client
npm run dev

# Cleanup background process on exit
trap "kill $BACKEND_PID" EXIT
