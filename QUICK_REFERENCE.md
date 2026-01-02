# 🚀 Quick Reference: Backend-Frontend Connection

## ✅ What's Fixed
Your frontend and backend are now properly connected with:
- ✅ API utility for easy backend communication
- ✅ React hooks for data fetching
- ✅ Connection status indicator
- ✅ Proper environment configuration
- ✅ Works in Docker and local development

---

## 📁 New Files Created

| File | Purpose |
|------|---------|
| `web-client/src/lib/api.ts` | Core API utility with all methods |
| `web-client/src/hooks/useApi.ts` | React hooks for data fetching |
| `web-client/src/components/ConnectionStatus.tsx` | Connection status indicator |
| `BACKEND_FRONTEND_CONNECTION.md` | Complete documentation |
| `CONNECTION_SETUP_SUMMARY.md` | Setup summary |
| `ARCHITECTURE_DIAGRAM.md` | Visual architecture guide |
| `test-connection.sh` | Connection test script |

---

## 🎯 Quick Start

### Start with Docker
```bash
docker-compose up -d
```
Access: http://localhost:3000

### Start Locally
```bash
# Terminal 1 - Backend
cd crm-app && npm run dev

# Terminal 2 - Frontend
cd web-client && npm run dev
```

### Test Connection
```bash
./test-connection.sh
```

---

## 💻 Usage Examples

### 1. Fetch Data
```typescript
import { useLeads } from '@/hooks/useApi';

const { data, loading, error } = useLeads();
```

### 2. Create Record
```typescript
import { api } from '@/lib/api';

await api.leads.create({ name: 'John', email: 'john@email.com' });
```

### 3. Update Record
```typescript
await api.leads.update(id, { status: 'contacted' });
```

### 4. Check Health
```typescript
await api.health(); // { status: 'ok', service: 'crm-core' }
```

---

## 🌐 URLs

| Service | URL | Purpose |
|---------|-----|---------|
| Frontend | http://localhost:3000 | Next.js UI |
| Backend | http://localhost:8080 | NestJS API |
| Health Check | http://localhost:8080/health | Backend status |
| Database | localhost:5432 | PostgreSQL |

---

## 📝 Available API Methods

```typescript
import { api } from '@/lib/api';

// Health
api.health()

// Leads (CRUD)
api.leads.getAll()
api.leads.getById(id)
api.leads.create(data)
api.leads.update(id, data)
api.leads.delete(id)

// Internal
api.internal.createLead(data)
```

---

## 🎨 Connection Status Component

Add to any page:
```tsx
import ConnectionStatus from '@/components/ConnectionStatus';

<ConnectionStatus />
```

Shows:
- 🟢 Connected to crm-core
- 🔴 Backend Disconnected
- 🟡 Checking connection...

---

## 🔧 Environment Variables

### Local (.env.local)
```env
NEXT_PUBLIC_API_URL=http://localhost:8080
NEXT_PUBLIC_EXTERNAL_API_URL=http://localhost:8080
```

### Docker (docker-compose.yml)
```yaml
NEXT_PUBLIC_API_URL: http://crm-app:8080
NEXT_PUBLIC_EXTERNAL_API_URL: http://localhost:8080
```

---

## 🐛 Troubleshooting

### Backend not responding?
```bash
docker-compose ps                    # Check status
docker-compose logs crm-app          # View logs
curl http://localhost:8080/health    # Test API
```

### Frontend not connecting?
```bash
docker-compose logs web-client       # Check logs
docker-compose restart web-client    # Restart service
```

### Rebuild everything
```bash
docker-compose down
docker-compose build --no-cache
docker-compose up -d
```

---

## 📚 Documentation

| File | Description |
|------|-------------|
| [CONNECTION_SETUP_SUMMARY.md](./CONNECTION_SETUP_SUMMARY.md) | Complete setup guide |
| [BACKEND_FRONTEND_CONNECTION.md](./BACKEND_FRONTEND_CONNECTION.md) | Full documentation |
| [ARCHITECTURE_DIAGRAM.md](./ARCHITECTURE_DIAGRAM.md) | Visual architecture |

---

## ✨ Next Steps

1. **Integrate API in your pages**
   ```typescript
   // Replace mock data with real API calls
   const { data: patients } = useLeads();
   ```

2. **Add more endpoints**
   ```typescript
   // In lib/api.ts, add new methods
   tasks: {
     getAll: async () => apiRequest('/tasks'),
   }
   ```

3. **Add authentication**
   ```typescript
   // Update apiRequest to include auth token
   headers: { 'Authorization': `Bearer ${token}` }
   ```

---

## 🎉 You're Ready!

Your backend and frontend are fully connected and ready to use!

Need help? Check the full documentation in `BACKEND_FRONTEND_CONNECTION.md`
