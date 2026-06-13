# Microservice Project

A full-stack microservices demo with **Order**, **Payment**, and **Inventory** services, service discovery via **Eureka**, **PostgreSQL** databases, inter-service communication via **RestTemplate**, and a **React + TypeScript** UI.

## Architecture

```
┌─────────────┐     REST      ┌──────────────┐
│  React UI   │ ────────────► │ Order Service│ :8083
│  (Vite)     │               └──────┬───────┘
└─────────────┘                      │ RestTemplate (via Eureka)
                                     ├──► Inventory Service :8081
                                     └──► Payment Service   :8082
                                              │
                                     ┌────────▼────────┐
                                     │  Eureka Server  │ :8761
                                     └─────────────────┘
```

### Order flow

1. UI sends create-order request to **Order Service**
2. Order Service checks stock via **Inventory Service** (RestTemplate)
3. Order Service processes payment via **Payment Service** (RestTemplate)
4. Order Service reserves stock via **Inventory Service**
5. Order is saved as **CONFIRMED**

## Tech Stack

| Layer | Technology |
|-------|------------|
| Language | Java 8 |
| Framework | Spring Boot 2.7.18 |
| Service Discovery | Netflix Eureka |
| Database | PostgreSQL 14 |
| Inter-service comms | RestTemplate + `@LoadBalanced` |
| Frontend | React 18, TypeScript, Vite |

## Prerequisites

- Java 8+
- Maven 3.6+
- Docker & Docker Compose
- Node.js 18+

## Quick Start

### 1. Start PostgreSQL databases

```bash
docker-compose up -d
```

This starts three PostgreSQL instances:

| Service | Port | Database |
|---------|------|----------|
| Inventory | 5432 | inventory_db |
| Payment | 5433 | payment_db |
| Order | 5434 | order_db |

### 2. Build and start backend services

Build all modules from the project root:

```bash
mvn clean install
```

Start in this order — Eureka first, then the microservices (from project root):

```bash
# Terminal 1 — Eureka Server
mvn spring-boot:run -pl eureka-server

# Terminal 2 — Inventory Service
mvn spring-boot:run -pl inventory-service

# Terminal 3 — Payment Service
mvn spring-boot:run -pl payment-service

# Terminal 4 — Order Service
mvn spring-boot:run -pl order-service
```

Or `cd` into each module and run `mvn spring-boot:run`.

### 3. Start the frontend

```bash
cd frontend
npm install
npm run dev
```

Open **http://localhost:5173** in your browser.

### 4. Verify Eureka dashboard

Open **http://localhost:8761** — you should see `INVENTORY-SERVICE`, `PAYMENT-SERVICE`, and `ORDER-SERVICE` registered.

## Service Ports

| Service | Port |
|---------|------|
| Eureka Server | 8761 |
| Inventory Service | 8081 |
| Payment Service | 8082 |
| Order Service | 8083 |
| React UI | 5173 |

## API Endpoints

### Order Service (`http://localhost:8083`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/orders` | List all orders |
| GET | `/api/orders/{id}` | Get order by ID |
| GET | `/api/orders/products` | List products (proxied from inventory) |
| POST | `/api/orders` | Create order |

### Inventory Service (`http://localhost:8081`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/inventory/products` | List products |
| GET | `/api/inventory/check?sku=&quantity=` | Check stock |
| POST | `/api/inventory/reserve` | Reserve stock |

### Payment Service (`http://localhost:8082`)

| Method | Endpoint | Description |
|--------|----------|-------------|
| GET | `/api/payments` | List payments |
| POST | `/api/payments/process` | Process payment |

## Sample Products (pre-seeded)

| SKU | Product | Price | Stock |
|-----|---------|-------|-------|
| SKU-001 | Wireless Headphones | $79.99 | 50 |
| SKU-002 | Mechanical Keyboard | $129.99 | 30 |
| SKU-003 | USB-C Hub | $39.99 | 100 |
| SKU-004 | 4K Monitor | $349.99 | 15 |
| SKU-005 | Ergonomic Mouse | $49.99 | 75 |

## Project Structure

```
Microservice-project/
├── pom.xml                     # Maven parent POM (multi-module)
├── docker-compose.yml
├── eureka-server/
│   └── src/main/resources/application.properties
├── inventory-service/
│   └── src/main/resources/application.properties
├── payment-service/
│   └── src/main/resources/application.properties
├── order-service/
│   └── src/main/resources/application.properties
└── frontend/
```

## Maven Multi-Module Build

All backend services are managed by a single parent `pom.xml`. Build everything from the project root:

```bash
mvn clean install
```

Run an individual service from its module directory:

```bash
mvn spring-boot:run -pl eureka-server
mvn spring-boot:run -pl inventory-service
mvn spring-boot:run -pl payment-service
mvn spring-boot:run -pl order-service
```

Configuration for each service is in `application.properties` (not YAML).

## Example: Create an order via curl

```bash
curl -X POST http://localhost:8083/api/orders \
  -H "Content-Type: application/json" \
  -d "{\"customerName\":\"Jane Doe\",\"productSku\":\"SKU-001\",\"quantity\":2,\"paymentMethod\":\"CARD\"}"
```
