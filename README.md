# Hospital CRM System

A modern, scalable Customer Relationship Management (CRM) system designed specifically for healthcare providers to manage patient leads from multiple sources efficiently.

## 🏗️ Architecture

The system follows a microservices architecture with the following components:

### 1. Web Client (Frontend)

- Built with Next.js 16.1.0 and React 19
- Responsive UI with Tailwind CSS
- Modern, fast, and SEO-friendly

### 2. CRM Core Service (Backend)

- NestJS-based REST API
- Handles business logic and data management
- Serves the web client and processes data from the ingestion service

### 3. Ingestion Service

- High-throughput service for lead collection
- Supports multiple input sources (web forms, ads, WhatsApp)
- Implements idempotency and rate limiting

### 4. Databases

- PostgreSQL for data persistence
- Drizzle ORM for type-safe database operations

## 🚀 Features

- **Multi-source Lead Collection**: Capture leads from website forms, Google Ads, Facebook Ads, and WhatsApp
- **Patient Management**: Integrated "Smart Views" for managing patient records with real-time backend synchronization
- **Real-time Processing**: Background workers process leads with exponential backoff
- **Scalable Architecture**: Designed to handle high traffic volumes
- **Type Safety**: Full TypeScript support across the stack with Zod validation sharing
- **Modern UI**: Responsive dashboard for managing leads and patients with automatic age calculation and form validation

## 🔧 Troubleshooting

### Backend Updates not Reflecting

If you make changes to Data Transfer Objects (DTOs) or Enums (e.g., `create-lead.dto.ts`), ensure you restart the backend service to apply these changes, as the running instance won't automatically pick up type definition changes that affect validation pipes.

```bash
docker restart crm-app
# or if running locally
cd crm-app && pnpm start:dev
```

## 🏗️ Architecture

The CRM system follows a modern microservices architecture designed for scalability, reliability, and real-time data processing.

### System Overview

```mermaid
graph TD
    User[Hospital Staff] -->|HTTPS| Web[Web Client (Next.js)]
    Web -->|REST API| API[CRM Core Service (NestJS)]

    Sources[Lead Sources] -->|Webhook/API| Ingestion[Ingestion Service]
    Ingestion -->|gRPC| API

    API -->|Read/Write| DB[(PostgreSQL CRM)]
    Ingestion -->|Buffer| DB
```

### Component Breakdown

1.  **Web Client (Frontend)**

    - **Framework**: Next.js 16 (App Router) & React 19
    - **Styling**: Tailwind CSS
    - **Role**: Provides the user interface for managing patients, leads, and appointments. Features "Smart Views" for real-time data visualization.

2.  **CRM Core Service (Backend)**

    - **Framework**: NestJS
    - **Role**: The central nervous system. Handles all business logic, validation (Zod), authorization, and data persistence.
    - **Communication**: Exposes REST endpoints for the frontend and gRPC for internal services.

3.  **Ingestion Service**

    - **Framework**: NestJS
    - **Role**: High-throughput gateway for capturing leads from external sources (Ads, WhatsApp, etc.).
    - **Mechanism**: Buffers incoming data to prevent database locking and uses internal workers to process and push validated data to the Core Service.

4.  **Database Layer**
    - **Technology**: PostgreSQL
    - **ORM**: Drizzle ORM
    - **Structure**: Single database instance with separated schemas (`crm` and `ingestion`) for logical isolation.

## 🚦 Getting Started

### Prerequisites

- **Docker & Docker Compose** (Recommended for easiest setup)
- **Node.js 18+** & **pnpm** (For local development)
- **PostgreSQL** (If running locally without Docker)

### Option 1: Quick Start with Docker (Recommended)

This will spin up the entire stack including the database and all services.

1.  **Clone the repository**

    ```bash
    git clone <repository-url>
    cd crm
    ```

2.  **Start the application**
    ```bash
    docker-compose up -d --build
    ```
    - The **Web Client** will be available at `http://localhost:3000`
    - The **CRM Core API** will be available at `http://localhost:8080`
    - The **Ingestion Service** will be available at `http://localhost:8000`

### Option 2: Local Development (Manual Setup)

If you prefer to run services individually for development:

1.  **Install Dependencies**

    ```bash
    pnpm install -r
    ```

2.  **Configure Environment Variables**
    Create a `.env` file in each service directory (`crm-app`, `web-client`, `ingestion-client`).

    _Reference `docker-compose.yml` for the required variables if example files are missing._

3.  **Start Database**
    You need a running PostgreSQL instance. You can use the docker-compose service just for the DB:

    ```bash
    docker-compose up -d postgres-crm
    ```

4.  **Run Services**
    Open separate terminals for each service:

    ```bash
    # Terminal 1: CRM Backend
    cd crm-app
    pnpm start:dev

    # Terminal 2: Web Client
    cd web-client
    pnpm dev

    # Terminal 3: Ingestion Service
    cd ingestion-client
    pnpm start:dev
    ```

## 📦 Deployment

### Production Build

```bash
# Build all services
docker-compose -f docker-compose.prod.yml build

# Start the production stack
docker-compose -f docker-compose.prod.yml up -d
```

## 📚 Documentation

- [API Documentation](/docs/API.md)
- [Database Schema](/docs/SCHEMA.md)
- [Deployment Guide](/docs/DEPLOYMENT.md)

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License - see the [LICENSE](LICENSE) file for details.

## 📞 Contact

For any queries, please open an issue in the repository.
