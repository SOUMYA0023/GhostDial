#!/bin/bash

# Ghost Dial - Quick Setup Script
# Created by: Soumya Suman Kar

echo "🚗 Ghost Dial - Setup Script"
echo "=============================="
echo ""

# Check Node.js version
echo "Checking Node.js version..."
NODE_VERSION=$(node -v | cut -d'v' -f2 | cut -d'.' -f1)
if [ "$NODE_VERSION" -lt 18 ]; then
    echo "❌ Error: Node.js 18 or higher is required"
    echo "Current version: $(node -v)"
    exit 1
fi
echo "✅ Node.js version: $(node -v)"
echo ""

# Navigate to project root
cd "$(dirname "$0")"

# Backend Setup
echo "📦 Setting up Backend..."
echo "------------------------"
cd backend

if [ ! -f ".env" ]; then
    echo "Creating .env file..."
    cp .env.example .env
    echo "⚠️  Please update .env with your credentials"
fi

echo "Installing dependencies..."
npm install

echo "Generating Prisma client..."
npx prisma generate

echo ""
read -p "Do you want to run database migrations? (y/n) " -n 1 -r
echo
if [[ $REPLY =~ ^[Yy]$ ]]; then
    npx prisma migrate dev --name init
fi

cd ..

# Frontend Setup
echo ""
echo "🎨 Setting up Frontend..."
echo "------------------------"
cd frontend

if [ ! -f ".env.local" ]; then
    echo "Creating .env.local file..."
    cp .env.local.example .env.local
    echo "⚠️  Please update .env.local with your API URL"
fi

echo "Installing dependencies..."
npm install

cd ..

echo ""
echo "✅ Setup Complete!"
echo ""
echo "📝 Next Steps:"
echo "1. Update backend/.env with your credentials:"
echo "   - Database URL (PostgreSQL)"
echo "   - Twilio credentials"
echo "   - Stripe API keys"
echo "   - JWT secret"
echo ""
echo "2. Update frontend/.env.local with:"
echo "   - API URL"
echo "   - Stripe public key"
echo ""
echo "3. Start the development servers:"
echo "   Backend:  cd backend && npm run dev"
echo "   Frontend: cd frontend && npm run dev"
echo ""
echo "4. Visit http://localhost:3000"
echo ""
echo "📚 For more information, see README.md"
echo ""
