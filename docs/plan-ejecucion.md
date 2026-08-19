# Plan de Ejecución — Technical Assessment "JobTracker"
**Senior Fullstack (Next.js 15 + .NET 9 + PostgreSQL) · 12 horas máximo**

---

## 1. Estrategia general

### Lectura de la rúbrica (dónde están los puntos)

| Sección | Peso | Piso mínimo (40%) |
|---|---|---|
| 3. .NET Modular Monolith + DDD | **25** | 10 |
| 2. Next.js Architecture | **20** | 8 |
| 1. TypeScript Mastery | 15 | 6 |
| 5. Testing | 15 | 6 |
| 6. System Design | 15 | 6 |
| 4. PostgreSQL | 10 | 4 |

**Reglas de oro derivadas de los criterios de aprobación:**

1. **Ninguna sección puede quedar en cero** — es mejor cubrir todo al 70% que 3 secciones al 100% y 3 vacías. El plan garantiza un "piso" en cada sección antes de pulir.
2. **El código debe compilar y los tests deben pasar** — nunca dejes el repo en estado roto. Cada commit debe compilar (backend `dotnet build`, frontend `tsc --noEmit`).
3. **Commits incrementales** — la historia de commits es un entregable. Commit al cierre de cada fase como mínimo (idealmente 2-4 por fase, conventional commits: `feat(jobs): ...`, `test(domain): ...`).
4. **Backend primero** (25 pts y es la base del diagrama, los principios y la mitad de los tests). El deep dive de TypeScript antes del frontend, porque `JobState` (1.3) se reutiliza en la UI.

### Decisiones técnicas cerradas de antemano (no gastar tiempo decidiendo en vivo)

- **Estado en frontend: Zustand** (menos boilerplate que Redux, selectors nativos, mejor para 12h; la rúbrica acepta ambos).
- **Cola/async: Hangfire** con polling del outbox (lo pide el enunciado explícitamente; no montar RabbitMQ).
- **Tests frontend: Vitest** (pide `expectTypeOf` de vitest para type tests; Vitest corre también los tests de hooks con `@testing-library/react`; si prefieres Jest para hooks, usa Vitest solo para type tests — pero un solo runner es más simple).
- **Backend tests: xUnit + Moq + FluentAssertions + NetArchTest** (los nombra la rúbrica).
- **Estructura del repo (monorepo):**

```
jobtracker/
├── docker-compose.yml          # postgres + backend + frontend
├── README.md
├── docs/
│   ├── architecture-diagram.md # diagrama (Mermaid/ASCII)
│   └── design-principles.md    # SOLID, GRASP, GoF, DDD (Parte 6)
├── db/
│   └── schema.sql              # Parte 4: schema + índices + queries
├── backend/
│   ├── JobTracker.sln
│   └── src/
│       ├── JobTracker.Api/
│       ├── JobTracker.Common/                 # ValueObject base, Result, Entity, IDomainEvent
│       ├── Modules/Jobs/
│       │   ├── JobTracker.Modules.Jobs.Domain/
│       │   ├── JobTracker.Modules.Jobs.Application/
│       │   ├── JobTracker.Modules.Jobs.Infrastructure/
│       │   ├── JobTracker.Modules.Jobs.IntegrationEvents/   # contratos públicos (OHS)
│       │   └── JobTracker.Modules.Jobs.Presentation/        # endpoints (o en Api)
│       └── Modules/Billing/                    # mínimo: handler del integration event
│   └── tests/
│       ├── JobTracker.Modules.Jobs.Domain.UnitTests/
│       ├── JobTracker.Modules.Jobs.Application.UnitTests/
│       └── JobTracker.ArchitectureTests/
└── frontend/
    ├── app/jobs/ (page, loading, error, not-found)
    ├── src/presentation/views/jobs/   # FSD como pide el enunciado
    ├── src/shared/lib/                # Parte 1: DeepReadonly, PathKeys, QueryBuilder, JobState
    └── e2e/                           # Playwright + POM
```

---

## 2. Cronograma (12 h con buffer)

| Fase | Contenido | Tiempo | Acumulado |
|---|---|---|---|
| F0 | Setup: monorepo, docker-compose (Postgres), esqueletos, CI mínimo | 0:45 | 0:45 |
| F1 | .NET — Dominio: `Job`, `Address`, `JobPhoto`, domain events | 1:15 | 2:00 |
| F2 | .NET — Aplicación: CQRS + MediatR + FluentValidation + Result | 1:00 | 3:00 |
| F3 | .NET — Infra: EF Core, Repo, UoW, Outbox interceptor, Hangfire, Billing handler | 1:30 | 4:30 |
| F4 | PostgreSQL: schema.sql, índices, query con cursor, análisis escrito | 0:45 | 5:15 |
| F5 | TypeScript deep dive (1.1, 1.2, 1.3) | 1:15 | 6:30 |
| F6 | Next.js: rutas, FSD, Zustand, patrones React, Server Actions | 2:30 | 9:00 |
| F7 | Testing: xUnit + NetArchTest, Vitest, Playwright E2E | 1:45 | 10:45 |
| F8 | Parte 6: diagrama + principios + README + revisión final | 1:00 | 11:45 |
| — | Buffer | 0:15 | 12:00 |

> Si una fase se pasa de tiempo, aplica la **estrategia de recorte** (sección 5) en vez de robarle tiempo a las fases restantes.

---

## 3. Detalle por fase (con las mejores prácticas que la rúbrica evalúa)

### F0 — Setup (45 min)

- `docker-compose.yml` con Postgres 16 desde el minuto uno (es bonus +3 con GitHub Actions y además requisito de entrega).
- Backend: `dotnet new sln` + proyectos por capa. Frontend: `create-next-app` con TypeScript, `strict: true`, ESLint, App Router.
- GitHub Actions mínimo: `dotnet build && dotnet test` + `npm run lint && tsc --noEmit && npm test` (bonus barato, hazlo ya).
- **Primer commit: esqueleto que compila.**

### F1 — .NET Dominio (1:15)

Orden: bases compartidas → Value Object → Entity → Aggregate → Events.

- `JobTracker.Common`: `Entity`, `AggregateRoot` (con lista privada `_domainEvents` + `Raise()`), `ValueObject` base (equality por `GetAtomicValues()`), `Result<T>`/`Error`, `IDomainEvent : INotification`.
- `Address : ValueObject` — igualdad estructural, factory `Create()` que valida.
- `JobPhoto` — constructor `internal`, colección `IReadOnlyCollection<JobPhoto>` expuesta desde `Job`, backing field privado. **Solo accesible vía aggregate root.**
- `Job` (aggregate root):
  - Constructor privado + factory estático `Job.Create(...)` → raise `JobCreatedDomainEvent`.
  - **Sin setters públicos** (modelo no anémico — la rúbrica lo penaliza explícitamente).
  - Invariantes en métodos de comportamiento: `Schedule()` (rechaza fechas pasadas — inyecta `IDateTimeProvider`/`TimeProvider` para testear), `Start()` (solo desde Scheduled), `Complete()` (raise `JobCompletedDomainEvent`), `Cancel()` (raise `JobCancelledDomainEvent`). Terminal: Completed/Cancelled no transicionan.
  - Los métodos retornan `Result` (no excepciones para flujo).

### F2 — .NET Aplicación (1:00)

- `CreateJobCommand` (**`sealed record`**) + `CreateJobCommandHandler` (**`internal sealed`**) → `Result<Guid>`.
- `CompleteJobCommand` + handler → `Result<Unit>`.
- `SearchJobsQuery` + handler → `Result<PagedList<JobResponse>>`, con `.AsNoTracking()` y proyección `Select` a DTO (read-optimized, sin cargar el aggregate).
- `CreateJobCommandValidator` (**`internal sealed`**, FluentValidation) + `ValidationPipelineBehavior` de MediatR.
- **Respeta el naming al pie de la letra** — hay tests de arquitectura que lo verifican y la rúbrica lo puntúa: `Command`, `CommandHandler`, `Query`, `QueryHandler`, `Validator`.

### F3 — .NET Infraestructura + Async (1:30)

- `JobsDbContext` con `HasDefaultSchema("jobs")`, `Address` como **owned type**, enums con `HasConversion<string>()`, snake_case (`UseSnakeCaseNamingConvention()` de EFCore.NamingConventions).
- `IJobRepository` **en Domain**, `JobRepository` en Infrastructure con **partial classes** (`JobRepository.cs` + `JobRepository.Search.cs`) — lo pide el enunciado.
- UoW: `SaveChangesAsync` + `InsertOutboxMessagesInterceptor` (`SaveChangesInterceptor`) que convierte domain events → filas `outbox_messages` **en la misma transacción**.
- `Jobs.IntegrationEvents`: `JobCompletedIntegrationEvent` (record con JobId, CompletedAt, CustomerId, OrganizationId). Es el único proyecto que Billing referencia (**Open Host Service** — te lo preguntan en la Parte 6).
- Hangfire: job recurrente (`ProcessOutboxMessagesJob`, cada ~15s) que lee mensajes no procesados, publica, marca `processed_on`.
- Billing: `GenerateInvoiceHandler` con **clave de idempotencia = hash(JobId + CompletedAt)** verificada antes de insertar. Notificación: `IEmailService` con implementación fake/log de SendGrid (no gastes tiempo en la integración real).
- Escribe ya los 3 párrafos que pide 3.4.2 (domain vs integration events, at-least-once, idempotencia) — los reutilizas en la Parte 6.

### F4 — PostgreSQL (45 min)

- `db/schema.sql`: schema `jobs`, 3 tablas, UUID PK, FKs, `created_at/updated_at`.
- Índices que la rúbrica nombra:
  - `(organization_id, status)` compuesto — multi-tenant + filtro.
  - `(organization_id, scheduled_date)` — rangos de fecha.
  - **GIN** sobre columna generada `tsvector` de `title || description` — full-text.
  - `job_photos(job_id)`.
- Query 4.2: **keyset/cursor pagination** — `WHERE (created_at, id) < ($cursor_ts, $cursor_id) ORDER BY created_at DESC, id DESC LIMIT n`, photo count con `LEFT JOIN LATERAL` o subquery agregada. Incluye el párrafo de por qué cursor > OFFSET (OFFSET escanea y descarta N filas; cursor es O(log n) con índice, estable ante inserciones).
- Análisis 4.3 (200-300 palabras): denormalizar `customer_name` cuando el join cruza bounded contexts y la lectura domina; integration events para mantener la copia sincronizada; trade-off = consistencia eventual + lógica de sync vs latencia y acoplamiento del join.

### F5 — TypeScript Deep Dive (1:15)

Todo en `frontend/src/shared/lib/` para que compile dentro del proyecto (un solo `tsc` valida todo).

- **`DeepReadonly<T>`**: casos en orden — función → primitivo → `Map` → `Set` → `Array` (a `ReadonlyArray`) → objeto. Ojo con tuplas (mapped type sobre array las preserva) y con no tocar primitivos.
- **`PathKeys<T>`**: recursión con template literals; corta la recursión en primitivos/arrays/Date para evitar instanciación infinita ("recursive depth is bounded" puntúa Excellent).
- **`createTypedEventEmitter<Events>`**: `Map<keyof Events, Set<Function>>` interno, pero la API pública 100% tipada sin `any` (usa un tipo interno `Handler<Events[K]>` y genéricos en `on/emit/off`).
- **`QueryBuilder<T>`**: clase genérica `QueryBuilder<T, Selected extends keyof T = keyof T>`; `select<K extends keyof T>(...keys: K[]): QueryBuilder<T, K>` retorna **nueva instancia tipada**; `where<K extends Selected>(field: K, op, value: T[K])`; template literal type para el string del query. Sin `as unknown as`.
- **`JobState` (1.3)**: unión discriminada por `status`; transiciones a nivel de tipos con sobrecargas o un mapa de tipos `ValidTransitions` + genéricos; `getJobSummary` con `switch` exhaustivo y `assertNever(x: never)`.
- Reutiliza `JobState` como tipo de dominio del frontend (coherencia que suma en la Parte 6).

### F6 — Next.js (2:30)

**Rutas (30 min):**
- `app/jobs/page.tsx`: Server Component, **`import 'server-only'` en la primera línea** (Excellent vs Good depende de esto), obtiene datos vía use case del contenedor DI (crea un contenedor simple: `src/core/di/container.ts` con use cases que llaman al API .NET), `<Suspense fallback={<JobsSkeleton/>}>`.
- `loading.tsx`, `error.tsx` (`'use client'`, botón retry con `reset()`), `not-found.tsx`.

**FSD (1:15):** copia la estructura del enunciado **exactamente** (nombres de archivo incluidos):
- `jobs-client.component.tsx`: `'use client'`, **shell delgado** — solo consume `useJobsPage()` y renderiza. Cero `useState` en organisms.
- Slices verbo: `create-job/`, `filter-jobs/`, `complete-job/`, cada uno con su hook, su componente y su `index.ts` (barrel). **Prohibido importar entre slices** — el orquestador es `use-jobs-page.hook.ts`. Todas las importaciones externas pasan por `index.ts`.
- Server Actions **solo para mutaciones** (`createJobAction`, `completeJobAction` en `app/jobs/actions.ts` con `'use server'`), lecturas por props desde el Server Component.

**Zustand (30 min):**
- Store: `selectedJobIds`, `filters`, `pagination`, `sortConfig` + `jobs[]` (semilla desde props del server; documenta en comentario que el server state canónico vive en el servidor y el store solo guarda UI state + cache optimista — la rúbrica penaliza duplicar server state).
- Selectors exportados (`selectFilteredJobs` derivado — **nunca** `useEffect`+`setState`), `useShallow` donde aplique.
- Optimistic update en `completeJob`: guarda snapshot → muta → si el action falla, rollback al snapshot. Testéalo luego (5.1.4).

**Patrones React (45 min)** — checklist explícito, la rúbrica los busca uno a uno:
1. Controlled: inputs del filtro reciben `value` + `onChange` del padre.
2. Compound: `<FilterBar>` con `FilterBar.Status`, `FilterBar.DateRange` compartiendo contexto interno.
3. `useReducer` en `use-create-job.hook.ts` para el formulario.
4. `useMemo` para totales/derivados.
5. `<ErrorBoundary>` (class component) envolviendo la lista.
6. **Ternarios, no `&&`** para render condicional (revisa esto al final con un grep de `&& <`).
7. `data-testid` en todo elemento interactivo **desde el principio** (F7 los necesita).

### F7 — Testing (1:45)

**Backend (40 min):**
- Dominio: no agendar en pasado, transiciones válidas/inválidas, eventos levantados (`job.DomainEvents.Should().ContainSingle(e => e is JobCompletedDomainEvent)`), igualdad estructural de `Address`.
- `CreateJobCommandHandler` con Moq: repo mockeado, verifica `AddAsync` + evento.
- NetArchTest: Domain no referencia Infrastructure/Application; handlers `internal sealed`; naming `*CommandHandler`/`*QueryHandler`/`*Validator`.

**Frontend (40 min):**
- Reducer de `use-create-job` (función pura, fácil), hook con `renderHook` + `act`, server action mockeado **con mocks tipados** (`vi.mocked`).
- Transiciones de `JobState` (runtime) + `expectTypeOf` para `DeepReadonly` y transiciones inválidas con `// @ts-expect-error`.
- Store: selectors, optimistic update y **rollback** (mock del action que rechaza).

**Playwright (25 min):**
- `e2e/pages/jobs.page.ts` (POM), selectores `getByTestId`, `await expect(...)` para estados async, `screenshot: 'only-on-failure'` en `playwright.config.ts`.
- Un solo test con el flujo completo: crear → verificar en tabla → filtrar por status → completar → verificar "Completed".

### F8 — Parte 6 + README (1:00)

- **Diagrama** en Mermaid dentro de `docs/architecture-diagram.md` (renderiza en GitHub): FE (Server → Client → Zustand), BE (Api → Application → Domain ← Infrastructure), pipeline Outbox → Hangfire → Billing/Email, Postgres schema-per-module, capa transversal (auth, tenant, error handling).
- **Principios**: tabla con ejemplos **de tu código real** (archivo + línea aprox.). Los tienes casi gratis:
  - SOLID: S=handlers enfocados, O=nuevos handlers sin tocar existentes, L=`ValueObject`/`Entity` base, I=`IJobRepository` mínima, D=Domain define interfaces que Infra implementa.
  - GRASP: Information Expert (`Job` valida sus transiciones), Creator (`Job.Create` crea `JobPhoto`), Controller (handlers), Low Coupling (IntegrationEvents), High Cohesion (slices FSD / módulos).
  - GoF (≥5, todos genuinos en tu solución): Repository, Unit of Work, Observer (domain events), Builder (QueryBuilder), Mediator (MediatR), Command (CQRS), State (JobState), Factory (Job.Create).
  - DDD: bounded contexts, OHS (proyecto IntegrationEvents), domain vs integration events, consistencia eventual, idempotencia — reusa lo escrito en F3/F4.
- **README**: setup (`docker compose up`), decisiones y trade-offs, "qué mejoraría con más tiempo" (sé honesto: p. ej. RabbitMQ real, SendGrid real, OpenTelemetry, más cobertura).
- **Revisión final (checklist de salida):** compila todo, tests en verde, sin `any` (`grep -rn ": any\|as any" frontend/src`), sin `&&` de render, `server-only` presente, naming .NET correcto, historia de commits limpia.

---

## 4. Bonus (solo si vas dentro de tiempo)

En orden costo/beneficio: **CI/CD +3** (ya casi hecho en F0) → **Accesibilidad +1** (aria-labels y navegación por teclado en modales/filtros, barato) → **Rate limiting +2** (`AddRateLimiter` con `SlidingWindowLimiter` de .NET, ~15 min) → OpenTelemetry +2 y Performance +2 solo si sobra más de 1h.

## 5. Estrategia de recorte (si el tiempo se acaba)

Corta en este orden, protegiendo el piso del 40% de cada sección:

1. Bonus (excepto CI ya hecho).
2. Playwright: deja 1 test simple funcionando antes que un flujo completo roto.
3. `PathKeys` avanzado / template literal del QueryBuilder → deja versión simple **que compile sin `any`** (peor un gap menor que no compilar).
4. Compound component → déjalo simple pero documenta el patrón en el que sí implementaste.
5. Billing real → deja el handler con log + idempotencia (la explicación escrita vale casi lo mismo).
6. **Nunca cortes:** invariantes del aggregate, outbox en la misma transacción, `server-only`, error/loading/not-found, README, diagrama.

## 6. Preparación del entorno local (antes de empezar el reloj)

- .NET 9 SDK, Node 20+, Docker Desktop, IDE listos.
- Plantillas mentales/snippets repasados: `ValueObject` base, `SaveChangesInterceptor`, setup de Vitest + Testing Library, `playwright.config.ts`.
- Crea el repo GitHub vacío y verifica que puedes pushear.
- Cronómetro por fase (los tiempos de arriba) y commit al cerrar cada una.
