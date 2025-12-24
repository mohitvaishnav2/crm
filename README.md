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
- **Real-time Processing**: Background workers process leads with exponential backoff
- **Scalable Architecture**: Designed to handle high traffic volumes
- **Type Safety**: Full TypeScript support across the stack
- **Modern UI**: Responsive dashboard for managing leads and patients

## 🛠️ Tech Stack

- **Frontend**: Next.js 16, React 19, Tailwind CSS
- **Backend**: NestJS, TypeScript
- **Database**: PostgreSQL, Drizzle ORM
- **Containerization**: Docker
- **API**: RESTful architecture

## 🚦 Getting Started

### Prerequisites

- Node.js 18+
- pnpm
- Docker & Docker Compose
- PostgreSQL

### Development Setup

1. **Clone the repository**
   ```bash
   git clone <repository-url>
   cd crm
   ```

2. **Install dependencies**
   ```bash
   # Install root dependencies
   pnpm install
   
   # Install dependencies for each service
   cd crm-app && pnpm install
   cd ../web-client && pnpm install
   cd ../ingestion-client && pnpm install
   ```

3. **Set up environment variables**
   Create `.env` files in each service directory with appropriate configuration.

4. **Start the development environment**
   ```bash
   # From the root directory
   docker-compose up -d
   
   # Or start services individually
   cd crm-app && pnpm start:dev
   cd ../web-client && pnpm dev
   cd ../ingestion-client && pnpm start:dev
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
