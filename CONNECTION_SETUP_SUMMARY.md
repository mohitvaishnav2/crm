# ✅ Backend-Frontend Connection - COMPLETED

## What Was Fixed

Your backend (NestJS) and frontend (Next.js) were not properly connected. I've implemented a complete connection solution with proper configuration for both Docker and local development.

## Changes Made

### 1. Created API Utility (`/web-client/src/lib/api.ts`)
- ✅ Centralized API configuration
- ✅ Automatic URL selection for server-side vs client-side requests
- ✅ Type-safe API methods
- ✅ Error handling
- ✅ Methods for leads management (GET, POST, PUT, DELETE)

### 2. Created React Hooks (`/web-client/src/hooks/useApi.ts`)
- ✅ `useLeads()` - Fetch all leads with loading/error states
- ✅ `useLead(id)` - Fetch single lead by ID
- ✅ `useBackendHealth()` - Monitor backend connection status

### 3. Created Connection Status Component (`/web-client/src/components/ConnectionStatus.tsx`)
- ✅ Real-time backend connection indicator
- ✅ Visual status: 🟢 Connected / 🔴 Disconnected / 🟡 Checking
- ✅ Auto-refresh every 30 seconds
- ✅ Shows which service is connected

### 4. Updated Dashboard (`/web-client/src/app/Dashboard/page.tsx`)
- ✅ Added Connection Status section
- ✅ Demonstrates backend connectivity

### 5. Updated Docker Compose (`/docker-compose.yml`)
- ✅ Added build args for environment variables
- ✅ Proper configuration for Docker network communication
- ✅ Set `NEXT_PUBLIC_API_URL` for server-side (container-to-container)
- ✅ Set `NEXT_PUBLIC_EXTERNAL_API_URL` for client-side (browser)

### 6. Updated Environment Variables (`/web-client/.env.local`)
- ✅ Configured for local development
- ✅ Both URLs point to localhost:8080

### 7. Created Documentation (`/BACKEND_FRONTEND_CONNECTION.md`)
- ✅ Complete connection guide
- ✅ Usage examples
- ✅ Troubleshooting section
- ✅ API endpoint reference

## How It Works

### Environment-Aware API Calls

The system automatically uses the correct API URL:

```typescript
// Server-side (Next.js SSR/SSG)
// Uses: http://crm-app:8080 (Docker network)

// Client-side (Browser)
// Uses: http://localhost:8080 (Host machine)
```

### Architecture

```
┌─────────────┐      ┌──────────────┐      ┌──────────────┐
│   Browser   │─────▶│  Next.js     │─────▶│  NestJS      │
│ localhost:  │      │  Frontend    │      │  Backend     │
│    3000     │      │  Port 3000   │      │  Port 8080   │
└─────────────┘      └──────────────┘      └──────────────┘
                            │                      ▲
                            └──────────────────────┘
                            Docker: crm-app:8080
                            Local:  localhost:8080
```

## Quick Start

### Using Docker (Recommended)

```bash
# Start all services
docker-compose up -d

# View logs
docker-compose logs -f

# Access the application
# Frontend: http://localhost:3000
# Backend:  http://localhost:8080
```

### Using Local Development

```bash
# Terminal 1 - Backend
cd crm-app
npm install
npm run dev

# Terminal 2 - Frontend  
cd web-client
npm install
npm run dev
```

## Verify Connection

### 1. Open the Dashboard
Navigate to http://localhost:3000

You should see:
```
Backend Connection
🟢 Connected to crm-core
This indicator shows the connection status to the CRM backend service.
```

### 2. Test Backend API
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

### 3. Test from Browser Console
```javascript
fetch('http://localhost:8080/health')
  .then(r => r.json())
  .then(console.log);
```

## Usage Examples

### Example 1: Fetch All Patients/Leads

```typescript
'use client';
import { useLeads } from '@/hooks/useApi';

export default function PatientsPage() {
  const { data: patients, loading, error } = useLeads();

  if (loading) return <div>Loading...</div>;
  if (error) return <div>Error: {error}</div>;

  return (
    <div>
      {patients?.map(patient => (
        <div key={patient.id}>{patient.name}</div>
      ))}
    </div>
  );
}
```

### Example 2: Create a New Lead

```typescript
import { api } from '@/lib/api';

const handleCreatePatient = async (formData) => {
  try {
    const newPatient = await api.leads.create({
      name: formData.name,
      email: formData.email,
      phone: formData.phone,
      source: 'website'
    });
    console.log('Created:', newPatient);
  } catch (error) {
    console.error('Failed to create patient:', error);
  }
};
```

### Example 3: Update a Lead

```typescript
import { api } from '@/lib/api';

const handleUpdateStatus = async (patientId, newStatus) => {
  try {
    const updated = await api.leads.update(patientId, {
      status: newStatus
    });
    console.log('Updated:', updated);
  } catch (error) {
    console.error('Failed to update patient:', error);
  }
};
```

## Available API Methods

```typescript
import { api } from '@/lib/api';

// Health check
await api.health();

// Leads
await api.leads.getAll();
await api.leads.getById(id);
await api.leads.create(data);
await api.leads.update(id, data);
await api.leads.delete(id);

// Internal API
await api.internal.createLead(data);
```

## Backend API Endpoints

### CRM Core Service (Port 8080)

- `GET /health` - Health check
- `GET /leads` - Get all leads
- `GET /leads/:id` - Get lead by ID
- `POST /leads` - Create new lead
- `PUT /leads/:id` - Update lead
- `DELETE /leads/:id` - Delete lead
- `POST /internal/leads` - Internal lead creation

## File Structure

```
web-client/
├── src/
│   ├── lib/
│   │   └── api.ts                    # ← API utility (NEW)
│   ├── hooks/
│   │   └── useApi.ts                 # ← React hooks (NEW)
│   ├── components/
│   │   └── ConnectionStatus.tsx      # ← Connection indicator (NEW)
│   └── app/
│       └── Dashboard/
│           └── page.tsx              # ← Updated with connection status
├── .env.local                        # ← Updated
└── Dockerfile

docker-compose.yml                    # ← Updated
BACKEND_FRONTEND_CONNECTION.md        # ← Complete documentation (NEW)
CONNECTION_SETUP_SUMMARY.md           # ← This file (NEW)
```

## Next Steps

### 1. Integrate API Calls in Your Pages

Replace mock data with real API calls:

```typescript
// Before (mock data)
const patients = MOCK_PATIENTS;

// After (real API)
const { data: patients, loading, error } = useLeads();
```

### 2. Add More API Endpoints

As you build more backend endpoints, add them to `/web-client/src/lib/api.ts`:

```typescript
export const api = {
  // ... existing methods
  
  tasks: {
    getAll: async () => apiRequest<any[]>('/tasks'),
    create: async (data) => apiRequest('/tasks', { method: 'POST', body: JSON.stringify(data) }),
  },
  
  opportunities: {
    getAll: async () => apiRequest<any[]>('/opportunities'),
  },
};
```

### 3. Add Authentication

When ready, update the API utility to include authentication tokens:

```typescript
// In lib/api.ts
const token = localStorage.getItem('authToken');
headers: {
  'Authorization': token ? `Bearer ${token}` : '',
  ...
}
```

## Troubleshooting

### Issue: "Backend Disconnected" on Dashboard

**Check if backend is running:**
```bash
docker-compose ps
curl http://localhost:8080/health
```

**Check Docker logs:**
```bash
docker-compose logs crm-app
docker-compose logs web-client
```

### Issue: CORS Errors

The backend is already configured to allow requests from `localhost:3000`. If you see CORS errors, verify the backend configuration in `crm-app/src/main.ts`:

```typescript
app.enableCors({
  origin: process.env.ALLOWED_ORIGINS?.split(',') || '*',
});
```

### Issue: Environment Variables Not Working

**Docker:** Rebuild the containers
```bash
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

**Local:** Restart the dev server
```bash
# Stop the server (Ctrl+C)
# Then restart
npm run dev
```

## Summary

✅ **API Utility**: Centralized, type-safe API communication  
✅ **React Hooks**: Easy data fetching with loading/error states  
✅ **Connection Status**: Real-time backend monitoring  
✅ **Environment Config**: Proper setup for Docker and local dev  
✅ **Documentation**: Complete guides and examples  

**Your frontend and backend are now fully connected and ready to use!** 🎉

## Questions?

See the full documentation in [BACKEND_FRONTEND_CONNECTION.md](./BACKEND_FRONTEND_CONNECTION.md)
