#!/bin/bash

# Backend-Frontend Connection Test Script
# This script verifies that the backend and frontend are properly connected

echo "🔍 Testing Backend-Frontend Connection..."
echo ""

# Colors for output
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# Test 1: Check if backend is running
echo "📡 Test 1: Checking if backend is running..."
if curl -s -f http://localhost:8080/health > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Backend is running${NC}"
    BACKEND_RESPONSE=$(curl -s http://localhost:8080/health)
    echo "   Response: $BACKEND_RESPONSE"
else
    echo -e "${RED}❌ Backend is not responding at http://localhost:8080${NC}"
    echo "   Please start the backend with: docker-compose up -d crm-app"
    exit 1
fi

echo ""

# Test 2: Check if frontend is running
echo "🌐 Test 2: Checking if frontend is running..."
if curl -s -f http://localhost:3000 > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Frontend is running${NC}"
else
    echo -e "${YELLOW}⚠️  Frontend is not responding at http://localhost:3000${NC}"
    echo "   Please start the frontend with: docker-compose up -d web-client"
fi

echo ""

# Test 3: Check CORS
echo "🔒 Test 3: Checking CORS configuration..."
CORS_HEADER=$(curl -s -I -X OPTIONS http://localhost:8080/health | grep -i "access-control-allow-origin")
if [ -n "$CORS_HEADER" ]; then
    echo -e "${GREEN}✅ CORS is enabled${NC}"
    echo "   $CORS_HEADER"
else
    echo -e "${YELLOW}⚠️  CORS headers not found (might be OK)${NC}"
fi

echo ""

# Test 4: Check Docker services
echo "🐳 Test 4: Checking Docker services..."
if command -v docker-compose &> /dev/null; then
    if docker-compose ps | grep -q "crm-app.*Up"; then
        echo -e "${GREEN}✅ crm-app container is running${NC}"
    else
        echo -e "${YELLOW}⚠️  crm-app container is not running${NC}"
    fi
    
    if docker-compose ps | grep -q "web-client.*Up"; then
        echo -e "${GREEN}✅ web-client container is running${NC}"
    else
        echo -e "${YELLOW}⚠️  web-client container is not running${NC}"
    fi
else
    echo -e "${YELLOW}⚠️  docker-compose not found - skipping Docker checks${NC}"
fi

echo ""

# Test 5: Check environment variables
echo "📋 Test 5: Checking environment configuration..."
if [ -f "web-client/.env.local" ]; then
    echo -e "${GREEN}✅ web-client/.env.local exists${NC}"
    cat web-client/.env.local | grep -v "^#" | grep -v "^$"
else
    echo -e "${RED}❌ web-client/.env.local not found${NC}"
fi

echo ""

# Summary
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "📊 Connection Test Summary"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""
echo "Access URLs:"
echo "  • Frontend: http://localhost:3000"
echo "  • Backend:  http://localhost:8080"
echo "  • Health:   http://localhost:8080/health"
echo ""
echo "Next Steps:"
echo "  1. Open http://localhost:3000 in your browser"
echo "  2. Navigate to Dashboard"
echo "  3. Check the 'Backend Connection' section"
echo "  4. You should see: 🟢 Connected to crm-core"
echo ""
echo "If you see issues:"
echo "  • Start services: docker-compose up -d"
echo "  • View logs: docker-compose logs -f"
echo "  • Rebuild: docker-compose down && docker-compose build --no-cache && docker-compose up -d"
echo ""
