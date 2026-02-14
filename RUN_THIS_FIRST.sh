#!/bin/bash

# My Library - Automated Setup Script
# This script will set up and run the entire application

set -e

echo "🚀 My Library - Automated Setup"
echo "================================"
echo ""

# Colors for output
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
RED='\033[0;31m'
NC='\033[0m' # No Color

# Check if Docker is running
echo "📦 Checking Docker..."
if ! docker info > /dev/null 2>&1; then
    echo -e "${RED}❌ Docker is not running. Please start Docker Desktop first.${NC}"
    exit 1
fi
echo -e "${GREEN}✅ Docker is running${NC}"

# Start PostgreSQL
echo ""
echo "🗄️  Starting PostgreSQL..."
docker-compose down -v > /dev/null 2>&1 || true
docker-compose up -d
echo -e "${GREEN}✅ PostgreSQL started${NC}"

# Wait for PostgreSQL to be ready
echo "⏳ Waiting for database to be ready..."
sleep 5

# Setup Backend
echo ""
echo "🔧 Setting up Backend..."
cd backend

echo "  📥 Installing dependencies..."
npm install > /dev/null 2>&1
echo -e "${GREEN}  ✅ Dependencies installed${NC}"

echo "  🔨 Generating Prisma Client..."
npm run prisma:generate > /dev/null 2>&1
echo -e "${GREEN}  ✅ Prisma Client generated${NC}"

echo "  📊 Running migrations..."
npm run prisma:migrate > /dev/null 2>&1
echo -e "${GREEN}  ✅ Migrations completed${NC}"

echo "  🌱 Seeding database..."
npm run prisma:seed > /dev/null 2>&1
echo -e "${GREEN}  ✅ Database seeded${NC}"

cd ..

# Setup Frontend
echo ""
echo "🎨 Setting up Frontend..."
cd frontend

echo "  📥 Installing dependencies..."
npm install > /dev/null 2>&1
echo -e "${GREEN}  ✅ Dependencies installed${NC}"

cd ..

# Success message
echo ""
echo "================================"
echo -e "${GREEN}🎉 Setup Complete!${NC}"
echo "================================"
echo ""
echo "📝 To start the application, open 2 terminals:"
echo ""
echo -e "${YELLOW}Terminal 1 - Backend:${NC}"
echo "  cd backend"
echo "  npm run start:dev"
echo ""
echo -e "${YELLOW}Terminal 2 - Frontend:${NC}"
echo "  cd frontend"
echo "  npm run dev"
echo ""
echo "🌐 Then open: http://localhost:3000"
echo ""
echo "🔐 Login with:"
echo "  Email: demo@example.com"
echo "  Password: demo123456"
echo ""
echo "📚 For detailed instructions, see: START_HERE.md"
echo ""
