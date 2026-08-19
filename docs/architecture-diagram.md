# Architecture Diagram

<!-- TODO F8: diagrama Mermaid con:
  1. FE: Server Components -> Client Components -> Zustand
  2. BE: Api -> Application -> Domain <- Infrastructure
  3. Async: Domain Event -> Outbox (misma tx) -> Hangfire -> Billing (invoice) + SendGrid (email)
  4. PostgreSQL: schema-per-module (jobs, billing)
  5. Cross-cutting: auth, multi-tenancy (organization_id), error handling (Result -> ProblemDetails)
-->
