# Tomato Live – Food Delivery & Tiffin Management System

A full-stack application for managing tiffin subscriptions, kitchen operations, food deliveries, payments, and real-time rider tracking.

## Live Demo

**Frontend:** Not deployed yet  
**Backend API:** Not deployed yet  
**API Documentation:** Available locally at `http://localhost:8080/swagger-ui/index.html`

> A public demo link will be added after deployment and end-to-end testing.

## Admin Dashboard Preview

Screenshots will be added after capturing the running application.

Planned screenshots:
- Dashboard overview
- Customer and subscription management
- Kitchen and delivery operations
- Payments and reports
- Live order tracking

## Project Overview

Tomato Live provides an administrative workspace for day-to-day tiffin and food-delivery operations. It brings customer records, meal plans, subscriptions, kitchen preparation, delivery assignments, payment records, and rider location tracking into one application.

## Main Features

### Admin Dashboard
- Operational summary cards
- Delivery and payment summaries
- Reports and revenue overview

### Customer & Subscription Management
- Create, view, update, and delete customer records
- Manage tiffin plans
- Track customer subscriptions and subscription status

### Kitchen & Delivery Operations
- Create and manage kitchen tasks
- Track meal preparation status and quantities
- Assign delivery tasks and manage delivery status

### Payments
- Record customer payments
- Track payment methods and statuses
- View payment summaries and recorded revenue

### Live Order Tracking
- Rider registration and availability
- Rider location updates
- Live order status and location tracking

## Technology Stack

| Layer | Technologies |
|---|---|
| Frontend | React 19, Vite, JavaScript |
| UI & Charts | CSS, Lucide React, Recharts |
| Backend | Java 21, Spring Boot |
| Database | PostgreSQL 16 |
| Cache | Redis 7 |
| Maps | Leaflet, OpenStreetMap |
| API Documentation | Swagger / OpenAPI |
| Development | Git, GitHub, Docker |

## Architecture

```text
React Admin Dashboard
        |
        | HTTP / REST API
        v
Spring Boot Backend
   |             |
   v             v
PostgreSQL      Redis
        |
        v
Order, Kitchen, Delivery
and Rider Tracking APIs
```

## Project Structure

```text
tomato-live/
├── tomato-live/             # Spring Boot backend
│   ├── src/
│   ├── compose.yaml
│   └── pom.xml
├── tomato-live-frontend/    # React + Vite frontend
│   ├── src/
│   ├── public/
│   └── package.json
├── .env.example
├── .gitignore
├── ARCHITECTURE.md
└── README.md
```

## Run Locally

### Prerequisites
- Java 21
- Node.js and npm
- Docker Desktop
- Git

### 1. Clone the repository

```bash
git clone https://github.com/sivaprasadsagili/tomato-live.git
cd tomato-live
```

### 2. Configure environment variables

Use `.env.example` as a reference. Set the required backend environment variables in your local environment. Do not commit real passwords, JWT secrets, or webhook secrets.

### 3. Start PostgreSQL and Redis

From the backend directory:

```bash
cd tomato-live
docker compose up -d
```

### 4. Start the backend

From `tomato-live/`:

```bash
./mvnw spring-boot:run
```

On Windows PowerShell:

```powershell
.\mvnw.cmd spring-boot:run
```

Backend: `http://localhost:8080`  
Swagger UI: `http://localhost:8080/swagger-ui/index.html`

### 5. Start the frontend

Open another terminal:

```bash
cd tomato-live-frontend
npm install
```

Create a local `.env` file in the frontend directory:

```env
VITE_API_URL=http://localhost:8080
```

Then run:

```bash
npm run dev
```

Frontend: `http://localhost:5173`

## Configuration

The frontend API address is configured with `VITE_API_URL`. For deployment, set it to the public backend URL.

Configure database credentials, JWT secrets, webhook secrets, and the allowed frontend origin using environment variables in your hosting provider. Never commit production secrets.

## Security Status

JWT registration and login endpoints are implemented, and passwords are hashed using BCrypt. However, business API routes are not yet fully protected by mandatory JWT authorization and role-based access control.

**This project is a development/demo build, not production-ready.** Do not use real customer or payment data until API authorization, access control, input validation, and deployment security have been implemented and tested.

## Deployment Status

The application has not yet been deployed publicly. A live demo link will be published here after deployment and end-to-end verification. Free hosting providers may have sleep, usage, and storage limitations.

## Author

**Siva Prasad Sagili**

## Repository

[GitHub – Tomato Live](https://github.com/sivaprasadsagili/tomato-live)
