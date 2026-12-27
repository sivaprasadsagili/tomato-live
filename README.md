# Tomato Live

A full-stack food delivery and tiffin management application.

## Technology Stack
- Java 21 and Spring Boot
- React 19 and Vite
- PostgreSQL 16
- Redis 7
- Leaflet and OpenStreetMap
- Recharts

## Features
- Customer and tiffin plan management
- Subscription management
- Kitchen and delivery operations
- Payment management
- Order creation and status updates
- Rider registration and location updates
- Live order tracking
- Dispatch and rider offers
- Dashboard summaries and reports

## Project Structure
- tomato-live/ - Spring Boot backend
- tomato-live-frontend/ - React frontend

## Local Development
Start PostgreSQL and Redis using Docker Compose.
Run the backend with Maven from the tomato-live folder.
Run the frontend using npm run dev from tomato-live-frontend.

Backend: http://localhost:8080
Frontend: http://localhost:5173
Swagger: http://localhost:8080/swagger-ui/index.html

## Security Notice
The current development configuration permits API requests without authentication. JWT registration and login are implemented, but API-wide authorization is not enabled. Use test data only.

## Status
Local development demonstration. Public deployment is not yet configured.
