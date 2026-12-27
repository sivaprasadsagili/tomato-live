# Tomato Live - Architecture

## Overview
Tomato Live is a full-stack application with a React frontend and Spring Boot backend.

## Frontend
React 19 and Vite provide the administration dashboard, forms, tables, reports, charts and live tracking map.

## Backend Modules
- Auth: Registration and login
- Customer: Customer management
- Plan: Tiffin plan management
- Subscription: Subscription management
- Kitchen: Kitchen tasks
- Delivery: Delivery tasks
- Payment: Payment records and webhook
- Order: Order creation and status updates
- Rider: Rider registration and location updates
- Dispatch: Rider offer dispatch
- Tracking: Order tracking

## Database and Services
- PostgreSQL stores application data.
- Redis is configured as a supporting service.
- Docker Compose runs the local database services.

## Live Tracking
Rider location updates are sent to the backend. The tracking API provides order and rider information to the frontend.

## Security
JWT registration and login endpoints are implemented. Current development security configuration permits API requests without authentication. API-wide authorization remains future work.

## Local URLs
- Frontend: http://localhost:5173
- Backend: http://localhost:8080
- Swagger: http://localhost:8080/swagger-ui/index.html
