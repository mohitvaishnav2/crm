#!/bin/bash

# Database Setup Test Script
# Verifies that databases are properly set up after building and running

echo "🧪 Testing Database Automatic Setup"
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo ""

# Colors
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# Test 1: Check if CRM database exists
echo "📊 Test 1: Checking CRM Database..."
if docker exec crm-postgres psql -U postgres -d crm -c '\dt' > /dev/null 2>&1; then
    echo -e "${GREEN}✅ CRM database exists${NC}"
    
    # Count tables
    TABLES=$(docker exec crm-postgres psql -U postgres -d crm -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';")
    echo "   Found $TABLES table(s)"
    
    # Show tables
    echo "   Tables:"
    docker exec crm-postgres psql -U postgres -d crm -c '\dt' | grep public || echo "   No tables yet"
else
    echo -e "${RED}❌ CRM database not accessible${NC}"
fi

echo ""

# Test 2: Check if Ingestion database exists
echo "📊 Test 2: Checking Ingestion Database..."
if docker exec ingestion-postgres psql -U postgres -d ingestion -c '\dt' > /dev/null 2>&1; then
    echo -e "${GREEN}✅ Ingestion database exists${NC}"
    
    # Count tables
    TABLES=$(docker exec ingestion-postgres psql -U postgres -d ingestion -t -c "SELECT COUNT(*) FROM information_schema.tables WHERE table_schema = 'public';")
    echo "   Found $TABLES table(s)"
    
    # Show tables
    echo "   Tables:"
    docker exec ingestion-postgres psql -U postgres -d ingestion -c '\dt' | grep public || echo "   No tables yet"
else
    echo -e "${RED}❌ Ingestion database not accessible${NC}"
fi

echo ""

# Test 3: Check migration logs
echo "📝 Test 3: Checking Migration Logs..."
echo ""
echo "CRM App migration logs:"
docker-compose logs crm-app | grep -E "(migration|PostgreSQL|database)" | tail -10
echo ""
echo "Ingestion Client migration logs:"
docker-compose logs ingestion-client | grep -E "(migration|PostgreSQL|database)" | tail -10

echo ""
echo "━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━━"
echo "✅ Database setup test complete!"
echo ""
echo "To manually check databases:"
echo "  docker exec -it crm-postgres psql -U postgres -d crm"
echo "  docker exec -it ingestion-postgres psql -U postgres -d ingestion"
