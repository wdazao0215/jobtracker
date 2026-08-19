# Architecture

## System overview

```mermaid
flowchart TB
    subgraph FE["Frontend — Next.js 15 (App Router)"]
        direction TB
        RSC["app/jobs/page.tsx<br/><i>Server Component · server-only</i>"]
        UC["Use case via DI container<br/><i>src/core/di</i>"]
        SHELL["jobs-client.component.tsx<br/><i>'use client' · thin shell</i>"]
        SLICES["FSD slices<br/>create-job · filter-jobs · complete-job"]
        STORE["Zustand store<br/><i>UI state + optimistic cache</i>"]
        ACTIONS["Server Actions<br/><i>mutations only</i>"]

        RSC --> UC
        RSC -- props --> SHELL
        SHELL --> SLICES
        SLICES --> STORE
        SLICES --> ACTIONS
    end

    subgraph BE["Backend — .NET 9 Modular Monolith"]
        direction TB

        subgraph API["JobTracker.Api"]
            EP["Minimal API endpoints<br/><i>Jobs.Presentation</i>"]
            EX["ValidationExceptionHandler<br/><i>→ ProblemDetails</i>"]
        end

        subgraph JOBS["Module: Jobs"]
            direction TB
            APP["Application<br/><i>Commands · Queries · Validators</i>"]
            DOM["Domain<br/><i>Job aggregate · Address VO · IJobRepository</i>"]
            INF["Infrastructure<br/><i>EF Core · Repositories · Outbox</i>"]
            IE["IntegrationEvents<br/><i>public contracts (OHS)</i>"]
        end

        subgraph BILL["Module: Billing"]
            BH["GenerateInvoiceWhenJobCompleted<br/><i>idempotency key</i>"]
            MAIL["IEmailService"]
        end

        subgraph CONT["Module: Contacts"]
            CUST["Customer catalogue<br/><i>GET /api/customers</i>"]
        end

        HF["Hangfire<br/><i>ProcessOutboxMessagesJob · ~15s</i>"]
    end

    DB[("PostgreSQL 16<br/><i>schema per module</i>")]

    ACTIONS -- HTTP --> EP
    UC -- HTTP --> EP
    EP --> APP
    APP --> DOM
    INF -.implements.-> DOM
    APP -.uses.-> INF
    INF --> IE
    IE --> BH
    BH --> MAIL
    HF --> INF
    INF --> DB
    BILL --> DB
    EP --> CUST
    CONT --> DB
    UC -- customer list --> CUST
```

## Backend layers and dependency direction

The arrow points to what a project **references**. Nothing points into `Domain`
except `Application`, and `Domain` itself references only the shared kernel.

```mermaid
flowchart LR
    COMMON["JobTracker.Common<br/><i>Entity · AggregateRoot<br/>ValueObject · Result</i>"]
    DOMAIN["Jobs.Domain<br/><i>aggregate + invariants</i>"]
    APPLICATION["Jobs.Application<br/><i>CQRS handlers</i>"]
    INFRA["Jobs.Infrastructure<br/><i>EF Core · outbox</i>"]
    PRESENTATION["Jobs.Presentation<br/><i>endpoints</i>"]
    INTEGRATION["Jobs.IntegrationEvents<br/><i>public contracts</i>"]
    BILLING["Modules.Billing"]
    APIPROJ["JobTracker.Api"]

    DOMAIN --> COMMON
    APPLICATION --> DOMAIN
    INFRA --> APPLICATION
    INFRA --> INTEGRATION
    PRESENTATION --> APPLICATION
    BILLING --> INTEGRATION
    BILLING --> COMMON
    APIPROJ --> PRESENTATION
    APIPROJ --> INFRA
    APIPROJ --> BILLING
```

Two properties this enforces:

- **`Domain` has no outward dependencies.** No EF Core, no MediatR handlers, no
  ASP.NET. It can be unit tested with no infrastructure at all — which is what
  the 15 domain tests do.
- **`Billing` only sees `IntegrationEvents`.** It cannot reference `Jobs.Domain`
  even by accident, because the project reference does not exist. That is the
  Open Host Service boundary made structural rather than conventional.

## Async pipeline

The critical property is that steps 1 and 2 happen in a **single transaction**.

```mermaid
sequenceDiagram
    participant C as Client
    participant H as CompleteJobCommandHandler
    participant J as Job (aggregate)
    participant I as InsertOutboxMessagesInterceptor
    participant DB as PostgreSQL
    participant HF as Hangfire job
    participant T as JobCompletedDomainEventHandler
    participant B as Billing handler

    C->>H: POST /api/jobs/{id}/complete
    H->>J: job.Complete(clock)
    J-->>J: validate state, raise JobCompletedDomainEvent
    H->>DB: SaveChangesAsync()
    activate DB
    Note over DB: single transaction
    I->>DB: UPDATE jobs SET status='Completed'
    I->>DB: INSERT outbox_messages (processed_on = NULL)
    deactivate DB
    H-->>C: 204 No Content

    Note over HF: every ~15s
    HF->>DB: SELECT WHERE processed_on_utc IS NULL
    HF->>T: publish JobCompletedDomainEvent
    T->>B: publish JobCompletedIntegrationEvent
    B->>B: idempotency key = hash(JobId + CompletedAt)
    B->>DB: INSERT invoice (unique index)
    B->>B: IEmailService.SendInvoiceIssuedAsync
    HF->>DB: UPDATE processed_on_utc = now()
```

Why it matters: without the outbox, the job would be saved and the event
published as two separate operations. A crash in between leaves a completed job
that is never invoiced. Here either both happen or neither does.

Because dispatch can be retried, delivery is **at-least-once**, which is why the
Billing consumer must be idempotent.

## Database — schema per module

```mermaid
erDiagram
    JOBS_JOBS ||--o{ JOBS_JOB_PHOTOS : "cascade delete"
    JOBS_JOBS {
        uuid id PK
        uuid organization_id "tenant"
        uuid customer_id
        uuid assignee_id "null until scheduled"
        varchar title
        varchar description
        varchar status "Draft to Scheduled to InProgress to Completed or Cancelled"
        varchar street "Address value object"
        varchar city "Address value object"
        tsvector search_vector "generated, GIN"
        timestamptz created_at
    }
    JOBS_JOB_PHOTOS {
        uuid id PK
        uuid job_id FK
        varchar url
        timestamptz captured_at
    }
    JOBS_OUTBOX_MESSAGES {
        uuid id PK
        varchar type
        jsonb content
        timestamptz processed_on_utc "null = pending"
    }
    BILLING_INVOICES {
        uuid id PK
        uuid job_id "no FK across contexts"
        uuid customer_id
        varchar idempotency_key UK
    }
```

`jobs`, `billing` and `contacts` are separate schemas in the same database.
There is deliberately **no foreign key between them**: modules communicate
through integration events or through each other's public HTTP contracts, so no
module owns another's data.

## Cross-cutting concerns

| Concern | Where it lives | Notes |
|---|---|---|
| Multi-tenancy | `organization_id` on every table, leading column of every composite index | `IJobReadRepository.SearchAsync` takes it as a non-nullable first parameter, so a cross-tenant query cannot be written by accident |
| Error handling | `Result<T>` through every layer, translated at the edge | `ResultExtensions.ToProblemDetails` maps `Error.Code` to an HTTP status |
| Input validation | `ValidationPipelineBehavior` (MediatR open behavior) | Runs before the handler; failures become `400` + `ProblemDetails` |
| Time | `TimeProvider` injected into aggregate methods | Replaced by `FakeTimeProvider` in tests, so time-dependent invariants are deterministic |
| Background work | Hangfire with PostgreSQL storage | Recurring outbox dispatch; dashboard exposed in Development only |
| Authentication | Not implemented | `organization_id` currently arrives as a request parameter; see README |
