# Backend-Frontend Connection Architecture

## System Architecture

```
┌─────────────────────────────────────────────────────────────────────────┐
│                              User's Browser                              │
│                         http://localhost:3000                            │
└────────────────┬────────────────────────────────┬────────────────────────┘
                 │                                │
                 │ 1. Page Load                   │ 2. API Requests
                 │    (HTML/CSS/JS)               │    (fetch/axios)
                 ▼                                ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                          Next.js Frontend                                │
│                      Container: web-client                               │
│                         Port: 3000                                       │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                           │
│  ┌─────────────────┐  ┌──────────────────┐  ┌────────────────────┐    │
│  │   Pages         │  │   Components     │  │   Hooks            │    │
│  │                 │  │                  │  │                    │    │
│  │ • Dashboard     │  │ • Header         │  │ • useLeads()       │    │
│  │ • Patients      │  │ • Sidebar        │  │ • useLead(id)      │    │
│  │ • Tasks         │  │ • Connection     │  │ • useBackendHealth │    │
│  │ • Activities    │  │   Status         │  │                    │    │
│  └─────────────────┘  └──────────────────┘  └────────────────────┘    │
│                                │                                         │
│                                ▼                                         │
│                     ┌────────────────────┐                              │
│                     │   API Utility      │                              │
│                     │   (lib/api.ts)     │                              │
│                     │                    │                              │
│                     │ • apiRequest()     │                              │
│                     │ • api.health()     │                              │
│                     │ • api.leads.*      │                              │
│                     └────────────────────┘                              │
│                                │                                         │
│                ┌───────────────┴────────────────┐                       │
│                ▼                                 ▼                       │
│    Server-Side Requests          Client-Side Requests                   │
│    (SSR/SSG/API Routes)          (Browser fetch)                        │
│    → crm-app:8080               → localhost:8080                        │
│    (Docker network)             (Host machine)                          │
└────────────────┬──────────────────────────────┬─────────────────────────┘
                 │                               │
                 └───────────────┬───────────────┘
                                 │
                                 ▼
         ┌────────────────────────────────────────────────────────┐
         │            Docker Bridge Network                        │
         │            Name: crm-network                            │
         └────────────────────┬───────────────────────────────────┘
                              │
                              ▼
┌─────────────────────────────────────────────────────────────────────────┐
│                          NestJS Backend                                  │
│                       Container: crm-app                                 │
│                          Port: 8080                                      │
├─────────────────────────────────────────────────────────────────────────┤
│                                                                           │
│  ┌──────────────┐  ┌──────────────┐  ┌───────────────┐                │
│  │ Controllers  │  │  Services    │  │   Database    │                │
│  │              │  │              │  │               │                │
│  │ • Health     │  │ • Leads      │  │ • Drizzle ORM │                │
│  │ • Leads      │  │ • Validation │  │ • PostgreSQL  │                │
│  │ • Internal   │  │ • Business   │  │               │                │
│  │              │  │   Logic      │  │               │                │
│  └──────────────┘  └──────────────┘  └───────┬───────┘                │
│                                               │                          │
└───────────────────────────────────────────────┼──────────────────────────┘
                                                │
                                                ▼
                                    ┌────────────────────┐
                                    │   PostgreSQL       │
                                    │   Container:       │
                                    │   postgres-crm     │
                                    │   Port: 5432       │
                                    └────────────────────┘
```

## Request Flow

### 1. Initial Page Load (Server-Side)

```
User → Browser → Next.js Server → crm-app:8080 → Database
                                  (Docker network)
     ← HTML ←
```

1. User opens http://localhost:3000
2. Next.js server fetches data from backend using `crm-app:8080`
3. Server renders page with data
4. Sends HTML to browser

### 2. Client-Side API Request

```
User → Browser → localhost:8080 → crm-app container → Database
               (exposed port)
     ← JSON ←
```

1. User clicks a button in the browser
2. JavaScript makes fetch request to `localhost:8080`
3. Request goes through exposed port to crm-app container
4. Backend processes request and returns JSON
5. Frontend updates UI

### 3. Health Check Flow

```
Browser → GET http://localhost:8080/health
       ← { status: 'ok', service: 'crm-core' }
```

Connection Status Component:
- Checks every 30 seconds
- Updates indicator: 🟢/🔴/🟡
- Displays service name

## Environment Variables

### Development (.env.local)
```
┌──────────────────────────────────────┐
│ NEXT_PUBLIC_API_URL                  │
│ → http://localhost:8080              │
│                                      │
│ NEXT_PUBLIC_EXTERNAL_API_URL         │
│ → http://localhost:8080              │
└──────────────────────────────────────┘
Both point to localhost when running
locally (npm run dev)
```

### Production (docker-compose.yml)
```
┌──────────────────────────────────────┐
│ NEXT_PUBLIC_API_URL                  │
│ → http://crm-app:8080                │
│   (Server-side, Docker network)      │
│                                      │
│ NEXT_PUBLIC_EXTERNAL_API_URL         │
│ → http://localhost:8080              │
│   (Client-side, browser)             │
└──────────────────────────────────────┘
Different URLs for server vs client
```

## Port Mapping

```
┌─────────────────────────────────────────────────────────────┐
│                     Host Machine                             │
│                                                              │
│  localhost:3000 ──────────┐                                 │
│                            │                                 │
│  localhost:8080 ────────┐ │                                 │
│                          │ │                                 │
└──────────────────────────┼─┼─────────────────────────────────┘
                           │ │
            ┌──────────────┘ └──────────────┐
            │                                │
            ▼                                ▼
┌─────────────────────┐        ┌─────────────────────┐
│   web-client:3000   │───────▶│   crm-app:8080      │
│   (Container)       │        │   (Container)       │
│                     │        │                     │
│   Internal:         │        │   Internal:         │
│   web-client:3000   │        │   crm-app:8080      │
│                     │        │   0.0.0.0:8080      │
│   Exposed:          │        │                     │
│   0.0.0.0:3000      │        │   Exposed:          │
│   → localhost:3000  │        │   0.0.0.0:8080      │
│                     │        │   → localhost:8080  │
└─────────────────────┘        └─────────────────────┘
```

## API Utility Logic

```typescript
// lib/api.ts

const getApiUrl = (): string => {
  // Check if running on server or client
  if (typeof window === 'undefined') {
    // SERVER-SIDE (Next.js server in container)
    // Uses Docker network for fast internal communication
    return 'http://crm-app:8080';
  } else {
    // CLIENT-SIDE (Browser)
    // Uses exposed port on host machine
    return 'http://localhost:8080';
  }
};

                    ┌──────────────────┐
                    │   Request Made   │
                    └────────┬─────────┘
                             │
                    ┌────────▼─────────┐
                    │ typeof window?   │
                    └────────┬─────────┘
                             │
             ┌───────────────┼───────────────┐
             │                               │
        undefined                         defined
             │                               │
     ┌───────▼────────┐            ┌────────▼────────┐
     │  Server-Side   │            │  Client-Side    │
     │  crm-app:8080  │            │ localhost:8080  │
     └───────┬────────┘            └────────┬────────┘
             │                               │
             └───────────────┬───────────────┘
                             │
                    ┌────────▼─────────┐
                    │  Backend API     │
                    │  crm-app:8080    │
                    └──────────────────┘
```

## Data Flow Example

### Fetching Leads

```
┌──────────────────────────────────────────────────────────────┐
│ 1. Component Mount                                           │
│    useLeads() hook called                                    │
└────────────────────┬─────────────────────────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────────────────────────┐
│ 2. API Request                                               │
│    api.leads.getAll()                                        │
│    → apiRequest<any[]>('/leads')                            │
└────────────────────┬─────────────────────────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────────────────────────┐
│ 3. URL Selection                                             │
│    getApiUrl()                                               │
│    → Server: crm-app:8080                                   │
│    → Client: localhost:8080                                 │
└────────────────────┬─────────────────────────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────────────────────────┐
│ 4. Fetch Request                                             │
│    fetch('http://[url]/leads')                              │
└────────────────────┬─────────────────────────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────────────────────────┐
│ 5. Backend Processing                                        │
│    LeadsController.findAll()                                │
│    → LeadsService.findAll()                                 │
│    → Database query                                         │
└────────────────────┬─────────────────────────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────────────────────────┐
│ 6. Response                                                  │
│    JSON array of leads                                       │
│    Status: 200 OK                                           │
└────────────────────┬─────────────────────────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────────────────────────┐
│ 7. State Update                                              │
│    setData(leads)                                            │
│    setLoading(false)                                         │
└────────────────────┬─────────────────────────────────────────┘
                     │
                     ▼
┌──────────────────────────────────────────────────────────────┐
│ 8. UI Render                                                 │
│    Component re-renders with data                            │
│    Display leads in table/list                              │
└──────────────────────────────────────────────────────────────┘
```

## Security & CORS

```
┌─────────────────────────────────────────────────────────────┐
│                    Browser Request                           │
│                                                              │
│  Origin: http://localhost:3000                              │
│  Request: GET http://localhost:8080/leads                   │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                    NestJS Backend                            │
│                                                              │
│  CORS Middleware:                                           │
│  • Check origin against ALLOWED_ORIGINS                     │
│  • Add CORS headers to response                             │
│                                                              │
│  Configured origins:                                        │
│  ✓ http://localhost:3000                                    │
│  ✓ http://web-client:3000                                   │
└────────────────────┬────────────────────────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────────────────────────┐
│                    Response Headers                          │
│                                                              │
│  Access-Control-Allow-Origin: http://localhost:3000         │
│  Access-Control-Allow-Methods: GET,POST,PUT,DELETE          │
│  Access-Control-Allow-Headers: Content-Type                 │
└─────────────────────────────────────────────────────────────┘
```

## Files & Responsibilities

```
web-client/src/
│
├── lib/api.ts                    # Core API communication
│   ├── getApiUrl()              # URL selection logic
│   ├── apiRequest()             # Generic fetch wrapper
│   └── api { }                  # Organized API methods
│
├── hooks/useApi.ts               # React hooks for data fetching
│   ├── useLeads()               # Fetch all leads
│   ├── useLead(id)              # Fetch single lead
│   └── useBackendHealth()       # Connection monitoring
│
├── components/
│   └── ConnectionStatus.tsx      # Visual connection indicator
│
└── app/
    └── Dashboard/page.tsx        # Shows connection status

docker-compose.yml                # Service orchestration
.env.local                        # Local development config
test-connection.sh                # Connection verification script
```

## Summary

✅ Frontend and backend communicate over HTTP REST API  
✅ Smart URL selection based on execution context  
✅ Proper CORS configuration  
✅ Type-safe API methods  
✅ Real-time connection monitoring  
✅ Works in both Docker and local development  

Everything is properly configured and ready to use! 🚀
