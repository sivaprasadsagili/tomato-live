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
- `tomato-live/` - Spring Boot backend
- `tomato-live-frontend/` - React frontend

## Local Development
1. Start PostgreSQL and Redis using Docker Compose from the `tomato-live` backend folder.
2. Configure backend environment variables using `.env.example` as a reference. Do not commit real secrets.
3. Run the backend with Maven from `tomato-live/`.
4. In `tomato-live-frontend/`, set `VITE_API_URL=http://localhost:8080` in a local `.env` file, then run `npm install` and `npm run dev`.

- Backend: http://localhost:8080
- Frontend: http://localhost:5173
- Swagger: http://localhost:8080/swagger-ui/index.html

The frontend API URL is configurable with the Vite variable `VITE_API_URL`. Set it to the deployed backend URL when hosting the frontend.

## Security Notice
JWT registration and login endpoints are implemented, and passwords are hashed with BCrypt. However, the current application still permits the business API routes without requiring a JWT. Do not expose this build to real customer data or production traffic until API authorization and role-based access controls are implemented and tested. Configure secrets through the hosting provider's environment settings; never commit them.

## Deployment Status
Deployment is not yet configured. A public demo requires hosting the React frontend, Spring Boot backend, PostgreSQL, and Redis, then setting `VITE_API_URL` and `APP_CORS_ALLOWED_ORIGIN` to the deployed URLs. Free hosting tiers may sleep or impose storage and usage limits.
