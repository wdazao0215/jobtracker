-- =============================================================
-- JobTracker — Parte 4: Schema del módulo Jobs (PostgreSQL 16)
-- Se completa en Fase 4 (ver docs/plan-ejecucion.md)
-- =============================================================

CREATE SCHEMA IF NOT EXISTS jobs;

-- TODO F4.1: tablas jobs.jobs, jobs.job_photos, jobs.outbox_messages
--   (UUID PK, owned value object address_*, organization_id tenant, FKs, timestamps)

-- TODO F4.1: índices
--   - (organization_id, status)            → multi-tenant + filtro por estado
--   - (organization_id, scheduled_date)    → rangos de fecha
--   - GIN sobre tsvector(title||description) → full-text
--   - job_photos(job_id)

-- TODO F4.2: query optimizada con keyset/cursor pagination + photo count (LATERAL)

-- TODO F4.3: análisis de normalización vs denormalización (puede ir aquí como comentario
--   o en docs/design-principles.md, 200-300 palabras)
