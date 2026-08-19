# Design Principles

Every example below points at code in this repository. Paths are relative to the
repo root.

## SOLID

### Single Responsibility

`CompleteJobCommandHandler` does exactly one thing: load the aggregate, delegate
the decision to it, persist. It contains no business rule of its own — it never
checks whether the job is `InProgress`, because that belongs to `Job.Complete`.

`backend/src/Modules/Jobs/JobTracker.Modules.Jobs.Application/Jobs/Complete/CompleteJobCommandHandler.cs`

The counter-example is what this avoids: a handler that validates state, mutates
properties and saves has three reasons to change.

### Open/Closed

`ValidationPipelineBehavior<TRequest, TResponse>` validates every command that
passes through MediatR. Adding a new command with its validator requires **no
change** to the behavior — it is open to extension, closed to modification.

`backend/src/Modules/Jobs/JobTracker.Modules.Jobs.Application/Abstractions/Behaviors/ValidationPipelineBehavior.cs`

Same shape in `JobsApplicationExtensions`: `AddValidatorsFromAssembly` discovers
validators by convention, so registering a new one is not a code change either.

### Liskov Substitution

`Address` extends `ValueObject` and can be used anywhere a `ValueObject` is
expected without altering correctness. The base class defines the equality
algorithm and defers only the varying step to the subclass; `Address` does not
override `Equals` or weaken any precondition.

`backend/src/JobTracker.Common/ValueObject.cs` ·
`backend/src/Modules/Jobs/JobTracker.Modules.Jobs.Domain/Address.cs`

The same holds for `Job : AggregateRoot : Entity` — identity equality behaves
identically for every entity in the system.

### Interface Segregation

The write side and the read side have **separate interfaces**, and neither
depends on methods it does not use:

- `IJobRepository` (in Domain) — `GetByIdAsync`, `AddAsync`. Returns aggregates,
  used by command handlers.
- `IJobReadRepository` (in Application) — `SearchAsync`. Returns DTOs, used by the
  query handler.

`backend/src/Modules/Jobs/JobTracker.Modules.Jobs.Domain/IJobRepository.cs` ·
`backend/src/Modules/Jobs/JobTracker.Modules.Jobs.Application/Abstractions/Data/IJobReadRepository.cs`

A single fat `IJobRepository` with both concerns would force `SearchJobsQueryHandler`
to depend on `AddAsync`, which it has no business knowing about.

### Dependency Inversion

`IJobRepository` is declared in **Domain** and implemented in **Infrastructure**.
The dependency arrow points inward: the high-level policy (the domain) defines
the contract, and the low-level detail (EF Core) complies.

`JobsDbContext` implements `IUnitOfWork`, so `CreateJobCommandHandler` depends on
an abstraction it owns rather than on EF Core.

`backend/src/JobTracker.Common/IUnitOfWork.cs` ·
`backend/src/Modules/Jobs/JobTracker.Modules.Jobs.Infrastructure/Database/JobsDbContext.cs`

This is what makes the 15 domain tests run with no database and no mocks of EF.

## GRASP

### Information Expert

`Job` decides whether a transition is legal, because `Job` is the only object
that holds the information required for that decision — its own status and dates.

`Job.Schedule` rejects a past date, `Job.Start` rejects anything that is not
`Scheduled`, and every terminal state rejects everything. None of that logic
exists in a handler or a service.

`backend/src/Modules/Jobs/JobTracker.Modules.Jobs.Domain/Job.cs`

### Creator

`Job.AddPhoto` creates `JobPhoto` instances, because `Job` aggregates them. The
`JobPhoto` constructor and factory are `internal`, so no other class *can* create
one — the responsibility is enforced by the compiler, not by convention.

### Controller

The MediatR handlers act as the controllers: they receive a request, coordinate
domain objects and repositories, and return a result. The Minimal API endpoints
stay thin — they translate HTTP to a command and a `Result` back to HTTP.

`backend/src/Modules/Jobs/JobTracker.Modules.Jobs.Presentation/JobEndpoints.cs`

### Low Coupling

`Billing` knows one type from `Jobs`: `JobCompletedIntegrationEvent`. It has no
project reference to `Jobs.Domain`, so it cannot depend on the aggregate even by
accident.

`backend/src/Modules/Billing/JobTracker.Modules.Billing/JobTracker.Modules.Billing.csproj`

### High Cohesion

The Application layer is organized by use case, not by artifact type:
`Jobs/Create/` holds the command, its handler and its validator together. Things
that change together live together — adding a field to `CreateJobCommand` touches
one folder.

## GoF Patterns

| Pattern | Where | Problem it solves |
|---|---|---|
| **Repository** | `IJobRepository` + `JobRepository` | Abstracts persistence away from the domain; enables testing handlers with mocks |
| **Unit of Work** | `IUnitOfWork` implemented by `JobsDbContext` | One transactional boundary per use case: the handler decides *when* to commit, not each repository |
| **Observer** | Domain events raised by `AggregateRoot.Raise`, dispatched via MediatR | The aggregate announces what happened without knowing who reacts |
| **Mediator** | MediatR `ISender`/`IPublisher` | Endpoints never reference handlers; the pipeline can be extended with behaviors |
| **Command** | `CreateJobCommand`, `CompleteJobCommand` | Each use case is a serializable object with an explicit contract, separate from its execution |
| **Factory Method** | `Job.Create`, `Address.Create`, `JobPhoto.Create` | Guarantees no invalid instance is ever constructed; returns `Result` instead of throwing |
| **State** | `JobStatus` + the transition methods on `Job` | Legal transitions live in one place; terminal states are closed by construction |
| **Template Method** | `ValueObject.Equals` calling the abstract `GetEqualityComponents` | The base class owns the equality algorithm; each value object supplies only its own fields |

Two more are present but arguable, so they are listed separately: **Strategy**
(each `AbstractValidator<T>` is an interchangeable validation strategy resolved
at runtime) and **Decorator/Chain of Responsibility** (`ValidationPipelineBehavior`
wraps handler execution).

## DDD Concepts

### Bounded Contexts

`Jobs` and `Billing` are separate contexts with separate database schemas
(`jobs` and `billing`) and no foreign keys between them. The word "job" means
something different on each side: for `Jobs` it is a work order with a state
machine; for `Billing` it is just an identifier attached to an invoice.

### Open Host Service

`JobTracker.Modules.Jobs.IntegrationEvents` is a project containing nothing but
public records. Its `.csproj` has **zero project references** — verify it, that is
the point. Any module may consume it without pulling in the Jobs domain.

`backend/src/Modules/Jobs/JobTracker.Modules.Jobs.IntegrationEvents/JobCompletedIntegrationEvent.cs`

### Domain events vs Integration events

| | Domain event | Integration event |
|---|---|---|
| Example | `JobCompletedDomainEvent` | `JobCompletedIntegrationEvent` |
| Audience | Inside the Jobs module | Any other bounded context |
| Vocabulary | The Jobs domain language | A stable published contract |
| Changing it | Free — nobody outside sees it | Breaking — requires versioning |

The translation happens at the boundary, in `JobCompletedDomainEventHandler`
(Infrastructure — the only layer that sees both). If `Billing` subscribed to the
domain event directly it would have to reference `Jobs.Domain`, and the contexts
would be welded together.

### Eventual Consistency

Completing a job and issuing its invoice are **not** a single transaction, and
should not be. The transaction covers the job update and the outbox row; the
invoice is created later, when Hangfire dispatches the message (~15s).

That window is a deliberate trade-off: forcing both into one transaction would
couple the availability of Billing to the ability to complete a job in the field.
A roofer finishing work should not be blocked because the invoicing module is
down.

`backend/src/Modules/Jobs/JobTracker.Modules.Jobs.Infrastructure/Outbox/InsertOutboxMessagesInterceptor.cs`

### Idempotency

The outbox guarantees **at-least-once** delivery: a message whose dispatch fails
keeps `processed_on_utc` NULL and is retried. Duplicate delivery is therefore
expected, not exceptional, and consumers must tolerate it.

`GenerateInvoiceWhenJobCompletedHandler` derives a key from
`hash(JobId + CompletedAt)` — from the event's own data, never from the moment of
processing, so two deliveries of the same fact always produce the same key. It
then applies two barriers:

1. A lookup before inserting, which covers sequential redelivery.
2. A unique index on `idempotency_key`, which covers two deliveries racing
   concurrently — both pass the lookup, one insert wins, the loser catches
   `DbUpdateException`, confirms the invoice exists and returns quietly.

`backend/src/Modules/Billing/JobTracker.Modules.Billing/Invoices/GenerateInvoiceWhenJobCompletedHandler.cs` ·
`backend/src/Modules/Billing/JobTracker.Modules.Billing/Invoices/IdempotencyKey.cs`

The first barrier alone is not enough, and that is the detail worth noticing:
check-then-insert is a race by definition. The database constraint is what makes
it correct.
