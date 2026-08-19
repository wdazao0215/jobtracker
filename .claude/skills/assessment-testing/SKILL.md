---
name: assessment-testing
description: Convenciones de testing del assessment JobTracker — xUnit/Moq/FluentAssertions/NetArchTest en backend, Vitest/Testing Library en frontend, Playwright con Page Object Model para E2E. Usar al escribir o revisar cualquier test.
---

# Testing — Convenciones del assessment

## Backend (xUnit + Moq + FluentAssertions + NetArchTest)

Naming: `MethodName_Should_ExpectedBehavior_When_Condition`. Patrón AAA con comentarios `// Arrange / Act / Assert`.

Cobertura mínima (la rúbrica la enumera):
- `Job`: no agendar en pasado (mock de `IDateTimeProvider`); cada transición válida e inválida; terminales no transicionan; eventos: `job.DomainEvents.Should().ContainSingle(e => e is JobCompletedDomainEvent)`.
- `Address`: dos instancias con mismos valores → `a1.Should().Be(a2)`; distinto valor → not equal; `GetHashCode` consistente.
- `CreateJobCommandHandler`: `Mock<IJobRepository>` + `Mock<IUnitOfWork>`; verifica `AddAsync` llamado una vez y evento levantado.
- Arquitectura (proyecto `JobTracker.ArchitectureTests`):
  ```csharp
  Types.InAssembly(DomainAssembly).ShouldNot().HaveDependencyOnAny("...Application", "...Infrastructure")
  Types.InAssembly(AppAssembly).That().HaveNameEndingWith("CommandHandler").Should().BeSealed().And().NotBePublic()
  ```
  Cubrir: dependencias entre capas, sufijos (CommandHandler/QueryHandler/Validator), sealed/internal.

## Frontend (Vitest + Testing Library)

- Reducer de create-job: testear como función pura (cada action type + validación).
- Hooks: `renderHook` + `act`; server actions mockeados con `vi.mock` y tipados con `vi.mocked(createJobAction)` — sin `any` en mocks.
- Store Zustand: resetear estado entre tests (`beforeEach` con `useJobsStore.setState(initial)`); testear selectors, optimistic update y ROLLBACK (mock del action que hace reject → estado vuelve al snapshot).
- Type tests en `*.test-d.ts`: `expectTypeOf<DeepReadonly<X>>().toEqualTypeOf<...>()`; transiciones inválidas de `JobState` con `// @ts-expect-error` encima de la línea que NO debe compilar.

## E2E (Playwright)

- `e2e/pages/jobs.page.ts` — Page Object Model: locators con `page.getByTestId(...)` (nunca CSS ni texto), métodos `createJob(data)`, `filterByStatus(s)`, `completeJob(title)`.
- Flujo único completo: navegar `/jobs` → crear job en modal → verificar fila en tabla → filtrar por status → completar → `await expect(row).toContainText('Completed')`.
- Async: confiar en auto-waiting de `expect`; jamás `waitForTimeout`.
- `playwright.config.ts`: `use: { screenshot: 'only-on-failure' }` + `webServer` apuntando al dev server.

## Regla de oro

Un test que falla en CI resta puntos: si un test no se puede arreglar a tiempo, se elimina o se ajusta el scope — el repo se entrega en verde.
