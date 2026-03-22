#!/bin/bash

# ChronoVault Full Stack Development Setup Script

echo "🚀 ChronoVault Development Environment Setup"
echo "=============================================="
echo ""

# Colors
GREEN='\033[0;32m'
BLUE='\033[0;34m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Step 1: Frontend Setup
echo -e "${BLUE}Step 1: Setting up Frontend...${NC}"
cd "$(dirname "$0")/chrono-vault-frontend"

if [ ! -f ".env.local" ]; then
    echo "Creating .env.local from example..."
    cp .env.local.example .env.local
    echo -e "${GREEN}✓ .env.local created${NC}"
    echo "  (Update API_URL in .env.local if needed)"
else
    echo -e "${GREEN}✓ .env.local already exists${NC}"
fi

if [ ! -d "node_modules" ]; then
    echo "Installing frontend dependencies..."
    npm install
    echo -e "${GREEN}✓ Frontend dependencies installed${NC}"
else
    echo -e "${GREEN}✓ Frontend dependencies already installed${NC}"
fi

# Step 2: Backend Setup
echo ""
echo -e "${BLUE}Step 2: Setting up Backend...${NC}"
cd "../chrono-vault-backend"

if [ ! -f ".env" ]; then
    echo "Creating .env file..."
    cat > .env << EOF
# Server Configuration
NODE_ENV=development
PORT=3000
HOST=localhost

# Database
MONGODB_URI=mongodb://localhost:27017/chronovault

# JWT Secrets (Change these in production!)
JWT_SECRET=your-super-secret-access-token-key-min-32-chars
JWT_REFRESH_SECRET=your-super-secret-refresh-token-key-32-char
JWT_ACCESS_EXPIRY=15m
JWT_REFRESH_EXPIRY=7d

# Email Configuration (Optional)
SMTP_HOST=localhost
SMTP_PORT=1025
SMTP_USER=
SMTP_PASS=

# OAuth Configuration (Get from providers)
GOOGLE_CLIENT_ID=
GOOGLE_CLIENT_SECRET=
FACEBOOK_APP_ID=
FACEBOOK_APP_SECRET=
TWITTER_API_KEY=
TWITTER_API_SECRET=

# Frontend URL (for CORS)
FRONTEND_URL=http://localhost:3001
EOF
    echo -e "${GREEN}✓ .env created${NC}"
    echo "  (Update with your actual secrets and API keys)"
else
    echo -e "${GREEN}✓ .env already exists${NC}"
fi

if [ ! -d "node_modules" ]; then
    echo "Installing backend dependencies..."
    npm install
    echo -e "${GREEN}✓ Backend dependencies installed${NC}"
else
    echo -e "${GREEN}✓ Backend dependencies already installed${NC}"
fi

# Step 3: Display Next Steps
echo ""
echo -e "${GREEN}=============================================="
echo "✅ Setup Complete!"
echo "===============================================${NC}"
echo ""
echo -e "${YELLOW}📋 Next Steps:${NC}"
echo ""
echo "1. ${BLUE}Start Backend Server:${NC}"
echo "   cd chrono-vault-backend"
echo "   npm run dev"
echo "   (Runs on http://localhost:3000)"
echo ""
echo "2. ${BLUE}Start Frontend Server (in new terminal):${NC}"
echo "   cd chrono-vault-frontend"
echo "   npm run dev"
echo "   (Runs on http://localhost:3001)"
echo ""
echo "3. ${BLUE}Open in Browser:${NC}"
echo "   http://localhost:3001"
echo ""
echo -e "${YELLOW}🔐 Test Credentials:${NC}"
echo "   Email: test@example.com"
echo "   Password: Password123!"
echo ""
echo -e "${YELLOW}📖 Documentation:${NC}"
echo "   Backend: cat BACKEND_LOGIN_METHODS.md"
echo "   Frontend: cat FRONTEND_AUTH_SETUP.md"
echo ""
echo -e "${YELLOW}🌐 Pages to Visit:${NC}"
echo "   Login: http://localhost:3001/auth/login"
echo "   Register: http://localhost:3001/auth/register"
echo "   Dashboard: http://localhost:3001/dashboard (after login)"
echo ""
