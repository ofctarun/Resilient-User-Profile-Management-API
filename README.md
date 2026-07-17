# Resilient User Profile Management API

This is a robust and fault-tolerant backend API for managing user profiles. The API supports standard CRUD operations and enriches user data by integrating with an external, potentially unreliable, third-party service.

It demonstrates the implementation of advanced design patterns:
- **Repository Pattern:** Abstracts the data layer.
- **Unit of Work Pattern:** Manages transactions to ensure data consistency.
- **Circuit Breaker Pattern:** Prevents cascading failures when the external service is down.
- **Retry Pattern:** Handles transient errors using exponential backoff before the circuit breaker trips.

## Prerequisites
- Docker and Docker Compose
- Node.js (v18+) - for local testing

## Setup Instructions

1. Clone the repository:
   ```bash
   git clone https://github.com/ofctarun/Resilient-User-Profile-Management-API.git
   cd "Resilient User Profile Management API"
   ```

2. Environment setup (optional, defaults provided):
   ```bash
   cp .env.example .env
   ```
   Modify `.env` if you want to tweak resilience parameters (like failure thresholds, retry attempts) or the mock service's failure probability (`MOCK_SERVICE_FAILURE_RATE`).

3. Start the application using Docker Compose:
   ```bash
   docker-compose up -d --build
   ```
   This command starts the API service (port `8080`), a MongoDB replica set (for transaction support), a DB initialization script (which sets up the replica set and seeds data), and a mock external service (port `8081`).

## API Documentation

Swagger API documentation is exposed at:
`http://localhost:8080/api-docs`

Endpoints include:
- `POST /api/users`: Create a new user.
- `GET /api/users/{id}`: Retrieve user by ID.
- `PUT /api/users/{id}`: Update user by ID.
- `DELETE /api/users/{id}`: Delete user by ID.
- `GET /api/users/{id}/enriched`: Retrieve user profile enriched with external data.

## Architectural Decisions

### Data Access (Repository & Unit of Work)
We used Mongoose over MongoDB. To decouple the business logic from Mongoose-specific details, we defined `IUserRepository` and implemented it in `MongoUserRepository`. The `MongoUnitOfWork` creates a MongoDB ClientSession that spans multiple repository operations, committing them atomically.

### Resilience Patterns
Instead of using heavy external libraries, the **Circuit Breaker** and **Retry** patterns are implemented natively in `src/utils/`. 
- **Retry:** Implements exponential backoff to handle transient network blips without instantly failing.
- **Circuit Breaker:** Manages `CLOSED`, `OPEN`, and `HALF-OPEN` states based on configurable thresholds. When `OPEN`, requests fast-fail without putting load on the struggling mock service.

## Testing Instructions

1. Install dependencies locally:
   ```bash
   npm install
   ```
2. Run tests:
   ```bash
   npm test
   ```
   *Note: This runs unit tests for the Circuit Breaker, Retry Pattern, and UserService.*

## Demonstration

You can test the fallback mechanism by modifying `MOCK_SERVICE_FAILURE_RATE` in `docker-compose.yml` or `.env`.
1. Set `MOCK_SERVICE_FAILURE_RATE=1.0` (100% failure rate).
2. Restart the mock service: `docker-compose restart mock_enrichment_service`.
3. Hit `GET http://localhost:8080/api/users/user-1/enriched`. You will initially observe slower responses as the Retry pattern tries multiple times.
4. After 5 requests (the failure threshold), the Circuit Breaker opens. Subsequent requests will return immediately with `enrichedDataStatus: "unavailable"`.
