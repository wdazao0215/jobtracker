---
name: frontend-fsd
description: Patrones Next.js 15 + FSD + Atomic Design del frontend de JobTracker. Usar al trabajar en cualquier archivo de frontend/ — App Router, server/client boundary, slices FSD, Zustand, patrones React, o los utility types de TypeScript de la Parte 1.
---

# Frontend Next.js — Guía de patrones

## Server/Client boundary (5 pts directos)

- `app/jobs/page.tsx`: línea 1 = `import 'server-only'`. Server Component async. Obtiene datos vía use case del contenedor DI (`src/core/di/container.ts` — nunca Server Action para lecturas). Envuelve la lista en `<Suspense fallback={<JobsSkeleton/>}>` y pasa datos como props a `<JobsClient/>`.
- `app/jobs/loading.tsx` (skeleton), `app/jobs/error.tsx` (`'use client'`, usa `reset()` para retry), `app/jobs/not-found.tsx`.
- Server Actions en `app/jobs/actions.ts` con `'use server'` — SOLO `createJobAction` y `completeJobAction` (mutaciones). Revalidar con `revalidatePath('/jobs')`.

## Anatomía FSD (copiar EXACTA del enunciado)

```
src/presentation/views/jobs/
├── components/organisms/jobs-client.component.tsx   # 'use client', shell delgado
├── features/
│   ├── create-job/   { hooks/use-create-job.hook.ts, components/organisms/create-job-modal.component.tsx, index.ts }
│   ├── filter-jobs/  { hooks/use-filter-jobs.hook.ts, components/molecules/job-filter-bar.component.tsx, index.ts }
│   └── complete-job/ { hooks/use-complete-job.hook.ts, components/organisms/complete-job-modal.component.tsx, index.ts }
├── hooks/use-jobs-page.hook.ts    # orquesta los slices
└── index.ts                       # API pública de la view
```

Reglas: nombres de slice = verbos; CERO imports entre slices (orquesta `use-jobs-page.hook.ts`); imports externos solo vía `index.ts` (barrel); sufijos `.component.tsx` / `.hook.ts`.

**Shell delgado**: el organism recibe TODO de su hook — sin `useState`, sin handlers inline con lógica, sin fetch. Si un componente necesita estado, ese estado nace en un hook.

## Zustand

- Store en `src/presentation/views/jobs/stores/use-jobs.store.ts`: `jobs`, `selectedJobIds`, `filters`, `pagination`, `sortConfig` + acciones. Comentario explícito: el server es la fuente de verdad; el store guarda UI state + snapshot para optimismo.
- Derivados vía selectors exportados: `const selectFilteredJobs = (s) => ...` consumido con `useJobsStore(selectFilteredJobs)` (+ `useShallow` para objetos). PROHIBIDO `useEffect` + `setState` para derivar.
- Optimistic update: `completeJobOptimistic(id)` guarda `prevJobs` → aplica cambio → si el server action falla → `rollback(prevJobs)`.

## Checklist de patrones React (la rúbrica los busca uno a uno)

1. Controlled: filtros reciben `value` + `onChange` del padre.
2. Compound: `<FilterBar>` + `FilterBar.Status` + `FilterBar.DateRange` compartiendo React Context interno.
3. `useReducer` en `use-create-job.hook.ts` (form multi-campo).
4. `useMemo` para totales/derivados costosos.
5. `<ErrorBoundary>` (class component con `componentDidCatch`) alrededor de la lista.
6. Ternarios: `{isOpen ? <Modal/> : null}` — nunca `{isOpen && <Modal/>}`.
7. `data-testid` en todo botón, input, fila y modal al crearlos.

## TypeScript Parte 1 (en `src/shared/lib/`)

- `deep-readonly.ts`: orden de condicionales — función → primitivo → `ReadonlyMap` → `ReadonlySet` → `ReadonlyArray` → mapped type objeto.
- `path-keys.ts`: template literals recursivos; cortar recursión en primitivos/arrays/Date (profundidad acotada).
- `typed-event-emitter.ts`: genéricos en `on/emit/off`; almacenamiento interno tipado con `Handler<Events[K]>` — sin `any`.
- `query-builder.ts`: `QueryBuilder<T, Selected extends keyof T = keyof T>`; `select()` retorna nueva instancia re-tipada; `where<K extends Selected>(f: K, op, v: T[K])`; template literal type para el string SQL.
- `job-state.ts`: unión discriminada por `status`; transiciones tipadas (mapa de tipos `ValidTransitions` o sobrecargas); `getJobSummary` exhaustivo con `assertNever(x: never): never`.
- Verificación rápida: `grep -rn ": any\|as any\|as unknown as" src/` debe devolver vacío.

## tsconfig

`strict: true` + recomendado `noUncheckedIndexedAccess: true`. Todo debe pasar `npx tsc --noEmit`.
