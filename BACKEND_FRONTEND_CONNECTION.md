# Backend-Frontend Connection Guide

## Overview

The frontend (Next.js) and backend (NestJS) are now properly connected. This document explains how the connection works and how to use it.

## Architecture

### Connection Flow

```
Browser → Next.js Frontend → CRM Backend API
  ↓                ↓              ↓
Port 3000      Port 3000      Port 8080
```

### Environment Variables

The application uses different API URLs depending on where the code is running:

1. **Server-Side (Next.js Server)**:
   - Uses `NEXT_PUBLIC_API_URL=http://crm-app:8080`
   - Communicates within Docker network using container names
   - Faster and more secure

2. **Client-Side (Browser)**:
   - Uses `NEXT_PUBLIC_EXTERNAL_API_URL=http://localhost:8080`
   - Communicates directly with backend exposed on host machine
   - Required for browser-based requests

## Configuration Files

### 1. `/web-client/.env.local` (Local Development)
```env
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_EXTERNAL_API_URL=http://localhost:8080
```
Used when running `npm run dev` locally.

### 2. `docker-compose.yml` (Production/Docker)
```yaml
web-client:
  environment:
    NEXT_PUBLIC_API_URL: http://crm-app:8080           # Server-side
    NEXT_PUBLIC_EXTERNAL_API_URL: http://localhost:8080 # Client-side
```
Used when running with Docker Compose.

## API Utility

### Location
`/web-client/src/lib/api.ts`

### Features
- ✅ Automatic URL selection (server-side vs client-side)
- ✅ Error handling
- ✅ Type-safe API methods
- ✅ Centralized configuration

### Usage Examples

#### 1. Health Check
```typescript
import { api } from '@/lib/api';

const checkHealth = async () => {
  const response = await api.health();
  console.log(response); // { status: 'ok', service: 'crm-core' }
};
```

#### 2. Get All Leads/Patients
```typescript
const fetchLeads = async () => {
  const leads = await api.leads.getAll();
  console.log(leads);
};
```

#### 3. Create a Lead
```typescript
const createLead = async () => {
  const newLead = await api.leads.create({
    name: 'John Doe',
    email: 'john@example.com',
    phone: '+1234567890',
    source: 'website'
  });
  console.log(newLead);
};
```

#### 4. Update a Lead
```typescript
const updateLead = async (id: string) => {
  const updated = await api.leads.update(id, {
    status: 'contacted'
  });
  console.log(updated);
};
```

#### 5. Custom API Request
```typescript
import { apiRequest } from '@/lib/api';

const customRequest = async () => {
  const data = await apiRequest<YourType>('/custom-endpoint', {
    method: 'POST',
    body: JSON.stringify({ key: 'value' })
  });
};
```

## Connection Status Component

A `ConnectionStatus` component has been added to the Dashboard to show real-time backend connection status.

### Location
`/web-client/src/components/ConnectionStatus.tsx`

### Usage
```tsx
import ConnectionStatus from '@/components/ConnectionStatus';

<ConnectionStatus />
```

### Features
- 🟢 Connected: Backend is responding
- 🔴 Disconnected: Backend is not responding
- 🟡 Checking: Currently checking connection
- Auto-refresh every 30 seconds

## Running the Application

### Option 1: Docker Compose (Recommended)
```bash
# Start all services
docker-compose up -d

# Check logs
docker-compose logs -f web-client
docker-compose logs -f crm-app

# Access
Frontend: http://localhost:3000
Backend: http://localhost:8080
```

### Option 2: Local Development
```bash
# Terminal 1 - Backend
cd crm-app
npm install
npm run dev

# Terminal 2 - Frontend
cd web-client
npm install
npm run dev

# Access
Frontend: http://localhost:3000
Backend: http://localhost:8080
```

## Testing the Connection

### 1. Check Backend Health
```bash
curl http://localhost:8080/health
```
Expected response:
```json
{
  "status": "ok",
  "service": "crm-core"
}
```

### 2. Check Frontend Connection
1. Open http://localhost:3000
2. Navigate to Dashboard
3. Look for the "Backend Connection" section
4. You should see: 🟢 "Connected to crm-core"

### 3. Test API from Browser Console
```javascript
fetch('http://localhost:8080/health')
  .then(r => r.json())
  .then(console.log);
```

## Backend API Endpoints

### Public API (Port 8080)

#### Health Check
```
GET /health
Response: { status: 'ok', service: 'crm-core' }
```

#### Leads Management
```
GET    /leads          # Get all leads
GET    /leads/:id      # Get lead by ID
POST   /leads          # Create new lead
PUT    /leads/:id      # Update lead
DELETE /leads/:id      # Delete lead
```

#### Internal API (Restricted)
```
POST /internal/leads   # Create lead (internal use)
```

## Troubleshooting

### Issue: "Backend Disconnected" shows on Dashboard

**Solution 1**: Check if backend is running
```bash
docker-compose ps
# or
curl http://localhost:8080/health
```

**Solution 2**: Check CORS configuration
The backend should allow requests from `http://localhost:3000`. Check `crm-app/src/main.ts`:
```typescript
app.enableCors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
});
```

**Solution 3**: Check environment variables
```bash
# In docker-compose.yml, verify:
crm-app:
  environment:
    ALLOWED_ORIGINS: http://localhost:3000,http://web-client:3000
```

### Issue: CORS errors in browser console

**Solution**: Update backend CORS settings
```typescript
// crm-app/src/main.ts
app.enableCors({
  origin: ['http://localhost:3000', 'http://web-client:3000'],
  credentials: true,
});
```

### Issue: Connection works locally but not in Docker

**Solution**: Verify Docker network configuration
```bash
# Check if services are on the same network
docker network inspect crm-network

# Verify web-client can reach crm-app
docker exec web-client ping crm-app
```

## Next Steps

### 1. Integrate with Pages
Update your existing pages to use the API:

```typescript
// Example: In manage-patients/page.tsx
import { api } from '@/lib/api';
import { useEffect, useState } from 'react';

export default function ManagePatientsPage() {
  const [patients, setPatients] = useState([]);
  
  useEffect(() => {
    api.leads.getAll()
      .then(setPatients)
      .catch(console.error);
  }, []);
  
  // ... rest of component
}
```

### 2. Add Loading States
```typescript
const [loading, setLoading] = useState(true);

useEffect(() => {
  setLoading(true);
  api.leads.getAll()
    .then(setPatients)
    .catch(console.error)
    .finally(() => setLoading(false));
}, []);
```

### 3. Add Error Handling
```typescript
const [error, setError] = useState(null);

useEffect(() => {
  api.leads.getAll()
    .then(setPatients)
    .catch(err => {
      setError(err.message);
      console.error(err);
    });
}, []);
```

### 4. Add Authentication
When you add authentication, update the API utility:

```typescript
// In lib/api.ts
export async function apiRequest<T>(
  endpoint: string,
  options?: RequestInit
): Promise<T> {
  const token = getAuthToken(); // Your auth logic
  
  const response = await fetch(`${API_URL}${endpoint}`, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      'Authorization': token ? `Bearer ${token}` : '',
      ...options?.headers,
    },
  });
  
  // ... rest of the function
}
```

## Summary

✅ Frontend and backend are now properly connected
✅ API utility provides type-safe methods for backend communication
✅ Environment variables configured for both Docker and local development
✅ Connection status component shows real-time backend availability
✅ Ready to integrate API calls into your pages

For questions or issues, check the troubleshooting section or the backend API documentation.
