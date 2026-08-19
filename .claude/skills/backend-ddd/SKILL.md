---
name: backend-ddd
description: Patrones DDD/Clean Architecture del backend .NET de JobTracker. Usar al trabajar en cualquier archivo de backend/ — aggregates, value objects, CQRS/MediatR, repositorios, EF Core, outbox, Hangfire o tests de arquitectura.
---

# Backend .NET — Guía de patrones (Módulo Jobs)

## Estructura del módulo

```
Modules/Jobs/
├── Domain/          # Job (aggregate), Address (VO), JobPhoto (entity), events, IJobRepository
├── Application/     # Commands, Queries, Handlers, Validators, Behaviors
├── Infrastructure/  # JobsDbContext, JobRepository (partial), UoW, OutboxInterceptor, Hangfire jobs
├── IntegrationEvents/ # SOLO records públicos (contratos OHS) — sin lógica ni dependencias
└── Presentation/    # Minimal API endpoints
```

`JobTracker.Common`: `Entity`, `AggregateRoot`, `ValueObject`, `Result`/`Error`, `IDomainEvent : INotification`.

## Aggregate `Job` — plantilla mental

- Constructor `private`; creación vía `static Result<Job> Create(...)` que valida y hace `Raise(new JobCreatedDomainEvent(...))`.
- Propiedades `{ get; private set; }`. Fotos: `private readonly List<JobPhoto> _photos` + `IReadOnlyCollection<JobPhoto> Photos => _photos.AsReadOnly()`. `JobPhoto` con ctor `internal` — solo se crea vía `job.AddPhoto(...)`.
- Transiciones como métodos que devuelven `Result`:
  - `Schedule(date, assigneeId, IDateTimeProvider clock)` → rechaza pasado y estados ≠ Draft.
  - `Start(clock)` → solo desde Scheduled.
  - `Complete(signatureUrl, clock)` → solo desde InProgress; `Raise(JobCompletedDomainEvent)`.
  - `Cancel(reason, clock)` → desde Scheduled/InProgress; `Raise(JobCancelledDomainEvent)`.
  - Completed/Cancelled terminales → `Result.Failure(JobErrors.AlreadyTerminal)`.
- Inyectar `IDateTimeProvider` (o `TimeProvider`) — nunca `DateTime.UtcNow` directo (los tests lo necesitan).

## Value Object `Address`

Hereda de `ValueObject`; `protected override IEnumerable<object?> GetAtomicValues()` devuelve Street, City, State, ZipCode, Latitude, Longitude. Factory `Create` valida no-vacíos y rangos lat/long.

## CQRS

- `public sealed record CreateJobCommand(...) : ICommand<Guid>;`
- `internal sealed class CreateJobCommandHandler : ICommandHandler<CreateJobCommand, Guid>`
- `internal sealed class CreateJobCommandValidator : AbstractValidator<CreateJobCommand>`
- `ValidationPipelineBehavior<TReq,TRes>` registrado en MediatR pipeline convierte fallos de FluentValidation en `Result.Failure` (no excepciones).
- `SearchJobsQueryHandler`: `_dbContext.Jobs.AsNoTracking().Where(...).Select(j => new JobResponse(...))` + keyset pagination. NUNCA cargar el aggregate para leer.

## Repositorio + UoW + Outbox

- `IJobRepository` vive en Domain. `JobRepository` en Infrastructure como `partial class` dividida: `JobRepository.cs` (GetById/Add) y `JobRepository.Search.cs`.
- `InsertOutboxMessagesInterceptor : SaveChangesInterceptor` — en `SavingChangesAsync`: recolectar `AggregateRoot.DomainEvents` del ChangeTracker, serializar a `OutboxMessage` (jsonb) y añadirlas ANTES del save → misma transacción. Limpiar los events del aggregate.
- `ProcessOutboxMessagesJob` (Hangfire recurrente ~15s): lee no procesados (con `FOR UPDATE SKIP LOCKED` o límite pequeño), `IPublisher.Publish`, marca `processed_on`. Try/catch por mensaje (uno fallido no bloquea el batch).
- Handler del domain event `JobCompletedDomainEvent` → crea `JobCompletedIntegrationEvent` (proyecto IntegrationEvents) → outbox → Billing la consume con clave de idempotencia `hash(JobId + CompletedAt)` verificada antes de insertar factura.

## EF Core

`HasDefaultSchema("jobs")`, `UseSnakeCaseNamingConvention()`, `OwnsOne(j => j.Address)`, `Property(j => j.Status).HasConversion<string>()`, `HasQueryFilter` opcional por tenant.

## Errores comunes que restan puntos

- Lógica de negocio en el handler en vez del aggregate (anemia).
- `throw` para reglas de negocio en vez de `Result`.
- Domain referenciando EF Core o Infrastructure.
- Despachar events en memoria sin outbox (rúbrica: "Events dispatched in-process only" = Insufficient).
- Olvidar `internal sealed` en handlers (los arch tests deben verificarlo, no solo cumplirlo).
