# JobTracker

Multi-tenant job management system for a roofing company — Senior Fullstack
technical assessment.

**Stack:** .NET 9 (Modular Monolith, DDD/CQRS) · PostgreSQL 16 · Hangfire ·
Next.js 15 (App Router, TypeScript strict)

## Quick start

```bash
# 1. Infrastructure
docker compose up -d                    # PostgreSQL on :5432

# 2. Database schema
cd backend
dotnet tool restore                     # installs dotnet-ef locally
dotnet ef database update --context JobsDbContext \
  --project src/Modules/Jobs/JobTracker.Modules.Jobs.Infrastructure \
  --startup-project src/JobTracker.Api
dotnet ef database update --context BillingDbContext \
  --project src/Modules/Billing/JobTracker.Modules.Billing \
  --startup-project src/JobTracker.Api

# 3. API
dotnet run --project src/JobTracker.Api --urls http://localhost:5080
```

Verify it is up:

```bash
curl "http://localhost:5080/api/jobs?organizationId=00000000-0000-0000-0000-000000000001"
```

The Hangfire dashboard is at `/hangfire` in Development.

### Tests

```bash
cd backend && dotnet test              # xUnit + FluentAssertions
```

## Project structure

```
backend/
├── src/
│   ├── JobTracker.Api/                     composition root, endpoints wiring
│   ├── JobTracker.Common/                  shared kernel: Entity, AggregateRoot,
│   │                                       ValueObject, Result, IUnitOfWork
│   └── Modules/
│       ├── Jobs/
│       │   ├── ...Domain/                  Job aggregate, Address VO, domain events
│       │   ├── ...Application/             CQRS handlers, validators, behaviors
│       │   ├── ...Infrastructure/          EF Core, repositories, outbox, Hangfire
│       │   ├── ...IntegrationEvents/       public contracts (Open Host Service)
│       │   └── ...Presentation/            Minimal API endpoints
│       ├── Billing/                        invoice generation, notifications
│       └── Contacts/                       customer catalogue
└── tests/
db/                                         schema, optimized queries, analysis
docs/                                       architecture diagram, design principles
frontend/                                   Next.js (FSD + Atomic Design)
```

## Architectural decisions

### `Result<T>` instead of exceptions for business flow

Every domain method and every handler returns `Result` / `Result<T>`. The
`ICommandHandler` abstraction enforces it at the type level — it is not possible
to write a handler that returns something else.

Exceptions remain for two cases only: programmer errors (constructing a `Result`
in an impossible state) and malformed input at the edge. The latter is a
deliberate trade-off: `ValidationPipelineBehavior` throws `ValidationException`,
which `ValidationExceptionHandler` turns into a `400` with `ProblemDetails`.
Business rules never travel as exceptions.

### Split read and write repositories

The brief lists `SearchAsync` on the domain repository, but also asks for
read-optimized queries with projections. Those pull in opposite directions: a
domain repository returns aggregates, and materializing full aggregates to render
a table is the opposite of read-optimized.

So the two paths were separated:

- `IJobRepository` (Domain) — `GetByIdAsync`, `AddAsync`. Loads full aggregates
  with their photos, because the write side needs invariants enforced.
- `IJobReadRepository` (Application) — `SearchAsync`. Projects straight to
  `JobResponse` in SQL with `AsNoTracking`, never materializing an aggregate.

This satisfies both criteria instead of sacrificing one, and is what CQRS means
in practice.

### `TimeProvider` instead of a custom clock abstraction

.NET 8 ships `TimeProvider` in the BCL, and `FakeTimeProvider` comes with it. The
clock is passed to aggregate methods (not stored as state — an aggregate holds
data, not services), which makes invariants like "cannot schedule in the past"
deterministic to test.

### Outbox written by an EF interceptor

`InsertOutboxMessagesInterceptor` hooks `SavingChangesAsync` and writes outbox
rows through **the same `DbContext` that is saving**. That is what puts the
aggregate change and the event in one transaction. Using an injected repository
there would open a second transaction and defeat the whole pattern.

Events are serialized with `System.Text.Json` using `AssemblyQualifiedName` as
the type discriminator, avoiding a Newtonsoft dependency and
`TypeNameHandling.All`.

### `tsvector` as a shadow property

Full-text search needs a `tsvector` column, but `NpgsqlTsVector` is an
infrastructure type that has no business inside the `Job` aggregate. It is mapped
as an EF shadow property: the database and the query layer know about it, the
domain does not.

### Enums stored as text

`status` is `varchar(20)` with a `CHECK`, not an integer. Readable in ad-hoc
queries, stable against reordering the C# enum, and it matches the string
literals the frontend uses to model `JobState`.

## Current status

Everything below was verified end to end against a running stack, not just
compiled:

**Backend**

- Domain layer with the full `Job` state machine and its invariants
- CQRS application layer (create, schedule, start, complete, cancel, add photo,
  search) with FluentValidation wired through a MediatR pipeline behavior
- EF Core with owned types, snake_case, schema per module, migrations
- Transactional outbox written by a `SaveChanges` interceptor, dispatched by a
  recurring Hangfire job
- Billing module consuming the public contract with two idempotency barriers
- Contacts module with its own `contacts` schema, exposing the customer
  catalogue over HTTP

**Frontend**

- `/jobs` route as a Server Component with `server-only`, `<Suspense>`,
  `loading.tsx`, `error.tsx` and `not-found.tsx`
- FSD view with eight verb slices (`create-job`, `filter-jobs`, `schedule-job`,
  `start-job`, `complete-job`, `cancel-job`, `bulk-actions`, `manage-photos`),
  barrel exports and no cross-slice imports
- Customer and crew pickers fed from the Contacts module rather than raw UUID
  inputs
- Every backend operation reachable from the UI: the whole `Draft → Scheduled →
  InProgress → Completed` path, cancellation with a reason shown as a tooltip,
  and a photo gallery per job
- Bulk actions over the row selection (start, complete, cancel) with all-or-
  nothing rollback
- Client-side pagination with 10 / 25 / 50 rows per page
- `/` redirects to `/jobs`
- Zustand store created **per request**, with derived state through selectors and
  optimistic updates with rollback
- TypeScript utilities: `DeepReadonly`, `PathKeys`, typed event emitter,
  `QueryBuilder` and the `JobState` machine

**Tests — 129 total**

| Suite | Count |
|---|---|
| Domain (xUnit + FluentAssertions) | 15 |
| Handler with Moq | 8 |
| Architecture (NetArchTest) | 13 |
| Frontend unit + type-level (Vitest) | 90 |
| E2E (Playwright) | 10 |

### Verified behaviour

The full lifecycle through the API — create, schedule, start, complete — leaves
the job `Completed`, writes the outbox row in the same transaction and produces
an invoice in `billing.invoices`.

Idempotency was verified by forcing a redelivery: setting `processed_on_utc` back
to NULL made Hangfire dispatch the same `JobCompletedIntegrationEvent` again, and
the invoice count stayed at 1.

### Not implemented

- **Authentication.** `organization_id` arrives as a request parameter. Any
  caller can currently read any tenant's data — see below.
- **Real SendGrid integration.** `IEmailService` logs instead of sending.

## What I would improve with more time

**Authentication and tenant resolution.** Today `organization_id` is a query
parameter, which means any caller can read any tenant's data. It should be a
claim on the JWT, resolved by middleware into a scoped `ITenantContext`, with an
EF global query filter as a second barrier so a forgotten `Where` clause cannot
leak across tenants.

**A real message broker.** Hangfire polling the outbox every 15 seconds is
adequate here and satisfies at-least-once delivery, but it does not scale to
multiple consumers or ordered processing. RabbitMQ or Azure Service Bus with the
same outbox in front would be the next step — the outbox is precisely what makes
that swap cheap.

**Real SendGrid integration.** `IEmailService` has a logging implementation. The
interface is the seam, so only the implementation changes.

**Outbox observability.** A failed message keeps its error in a column but nobody
is alerted. It needs a dead-letter threshold after N retries and a metric on
pending-message age.

**OpenTelemetry.** Distributed tracing across the HTTP request, the transaction
and the background dispatch, so a completed job can be followed end to end
through the async pipeline.

**Concurrency control.** Two simultaneous `Complete` calls on the same job both
load the aggregate and both pass the state check. The second `SaveChanges` should
fail — a `xmin` concurrency token on `Job` would give optimistic locking.

## Documentation

| Document | Contents |
|---|---|
| [docs/architecture-diagram.md](docs/architecture-diagram.md) | System, layers, async pipeline, database, cross-cutting concerns |
| [docs/design-principles.md](docs/design-principles.md) | SOLID, GRASP, GoF patterns, DDD concepts — with file references |
| [db/README.md](db/README.md) | Schema decisions, indexing strategy, measured query plans |
| [db/normalization-analysis.md](db/normalization-analysis.md) | Denormalization vs integration events |
