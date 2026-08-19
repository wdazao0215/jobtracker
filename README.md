# JobTracker

Multi-tenant job management system for a roofing company — technical assessment (Senior Fullstack).

**Stack:** Next.js 15 (App Router, TypeScript strict) · .NET 9 (Modular Monolith, DDD/CQRS) · PostgreSQL 16 · Hangfire (outbox processing)

## Setup

```bash
# 1. Infrastructure
docker compose up -d          # PostgreSQL on :5432

# 2. Backend
dotnet run --project backend/src/JobTracker.Api

# 3. Frontend
cd frontend && npm install && npm run dev   # http://localhost:3000
```

## Tests

```bash
dotnet test backend/JobTracker.sln          # xUnit + NetArchTest
cd frontend && npm run test                 # Vitest (unit + type tests)
cd frontend && npm run test:e2e             # Playwright
```

## Project structure

```
backend/    .NET 9 modular monolith — Jobs module (Domain/Application/Infrastructure/IntegrationEvents) + Billing
frontend/   Next.js 15 — FSD + Atomic Design under src/presentation/views/
db/         SQL schema, indexes and optimized queries
docs/       Architecture diagram, design principles analysis, execution plan
```

<!-- TODO F8: Architectural decisions & trade-offs -->
<!-- TODO F8: What I would improve given more time -->
