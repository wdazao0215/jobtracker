# JobTracker — Technical Assessment (Senior Fullstack)

Sistema multi-tenant de gestión de trabajos de techado. Take-home de 12h evaluado con rúbrica.
Stack: **Next.js 15 (App Router, TS strict) + .NET 9 (Modular Monolith, DDD) + PostgreSQL**.

## Contexto clave

- El plan de ejecución completo (fases, tiempos, rúbrica) está en `docs/plan-ejecucion.md`. Léelo antes de empezar cualquier fase.
- Frontend: Feature Sliced Design + Atomic Design en `frontend/src/presentation/views/`.
- Backend: Clean Architecture por módulo en `backend/src/Modules/Jobs/`.
- SQL entregable en `db/schema.sql`. Docs de arquitectura en `docs/`.

## Comandos

```bash
# Backend
dotnet build backend/JobTracker.sln
dotnet test backend/JobTracker.sln

# Frontend (desde frontend/)
npm run lint && npx tsc --noEmit
npm run test          # vitest
npx playwright test   # e2e

# Infra
docker compose up -d  # postgres en :5432
```

## Reglas duras (la rúbrica las puntúa explícitamente — NO negociables)

### General
- TODO commit debe compilar (backend y `tsc --noEmit` en frontend). Nunca dejar el repo roto.
- Commits incrementales con conventional commits: `feat(jobs): ...`, `test(domain): ...`, `docs: ...`. Mínimo 2-3 por fase.
- Prohibido `any`, `as any` y `as unknown as X` en todo el frontend.

### Backend (.NET)
- Naming exacto: Commands/Queries `sealed`; Handlers `internal sealed`; sufijos `Command`, `CommandHandler`, `Query`, `QueryHandler`, `Validator`.
- Dominio sin setters públicos (modelo NO anémico). Invariantes dentro del aggregate, no en handlers.
- Flujo de errores con `Result<T>` — nunca excepciones para control de flujo.
- Dirección de dependencias: Domain ← Application ← Infrastructure; Api referencia todo. Domain NO referencia nada externo (ni EF Core).
- Billing solo puede referenciar `JobTracker.Modules.Jobs.IntegrationEvents` (Open Host Service).
- Domain events → outbox en la MISMA transacción (interceptor), Hangfire despacha.
- EF Core: schema `jobs`, snake_case, enums como string, `Address` como owned type. Queries de lectura con `AsNoTracking()` + proyección.

### Frontend (Next.js)
- `app/jobs/page.tsx` es Server Component con `import 'server-only'` en la línea 1. `'use client'` solo en componentes hoja.
- Server Actions SOLO para mutaciones. Lecturas: fetch en Server Component → props.
- Organisms son shells delgados: cero `useState`/handlers en componentes; todo en hooks.
- Slices con nombre de verbo (`create-job`, `filter-jobs`, `complete-job`); sin imports entre slices; todo import externo pasa por el `index.ts` del slice.
- Render condicional con ternarios (`cond ? <X/> : null`), NUNCA `&&`.
- Zustand: solo UI state + cache optimista; selectors para derivados (nunca `useEffect`+`setState`); optimistic update con rollback.
- `data-testid` en todo elemento interactivo desde el momento en que se crea.

### SQL
- Paginación por cursor/keyset, nunca OFFSET.
- Índices: compuesto `(organization_id, status)`, `(organization_id, scheduled_date)`, GIN tsvector para full-text.

## Flujo de trabajo por fase

1. Abrir `docs/plan-ejecucion.md`, ubicar la fase actual y su checklist.
2. Implementar respetando las reglas de arriba.
3. Correr build + tests + lint antes de cada commit.
4. Al cerrar la fase: commit, y revisar la "checklist de salida" de F8 para lo ya construido.

## Integridad

Este es un assessment con la cláusula "all code must be your own". El rol de Claude aquí es
de pair/guía: revisar, explicar trade-offs, señalar errores contra la rúbrica y desbloquear.
William escribe y entiende cada decisión — debe poder defenderla en la entrevista de seguimiento.
