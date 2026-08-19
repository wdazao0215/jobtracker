CREATE SCHEMA IF NOT EXISTS jobs;

CREATE TABLE IF NOT EXISTS jobs.jobs (
    id               uuid                     NOT NULL,
    organization_id  uuid                     NOT NULL,
    customer_id      uuid                     NOT NULL,
    assignee_id      uuid,
    title            character varying(200)   NOT NULL,
    description      character varying(2000)  NOT NULL,
    status           character varying(20)    NOT NULL,
    street           character varying(200)   NOT NULL,
    city             character varying(100)   NOT NULL,
    state            character varying(50)    NOT NULL,
    zip_code         character varying(20)    NOT NULL,
    latitude         double precision         NOT NULL,
    longitude        double precision         NOT NULL,
    scheduled_date   timestamp with time zone,
    started_at       timestamp with time zone,
    completed_at     timestamp with time zone,
    created_at       timestamp with time zone NOT NULL,
    updated_at       timestamp with time zone,

    CONSTRAINT pk_jobs PRIMARY KEY (id),
    CONSTRAINT ck_jobs_status CHECK (status IN ('Draft', 'Scheduled', 'InProgress', 'Completed', 'Cancelled')),
    CONSTRAINT ck_jobs_latitude  CHECK (latitude  BETWEEN -90  AND 90),
    CONSTRAINT ck_jobs_longitude CHECK (longitude BETWEEN -180 AND 180)
);

CREATE TABLE IF NOT EXISTS jobs.job_photos (
    id           uuid                     NOT NULL,
    job_id       uuid                     NOT NULL,
    url          character varying(500)   NOT NULL,
    captured_at  timestamp with time zone NOT NULL,
    caption      character varying(500),

    CONSTRAINT pk_job_photos PRIMARY KEY (id),
    CONSTRAINT fk_job_photos_jobs_job_id FOREIGN KEY (job_id)
        REFERENCES jobs.jobs (id) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS jobs.outbox_messages (
    id                uuid                     NOT NULL,
    type              character varying(255)   NOT NULL,
    content           jsonb                    NOT NULL,
    occurred_on_utc   timestamp with time zone NOT NULL,
    processed_on_utc  timestamp with time zone,
    error             text,

    CONSTRAINT pk_outbox_messages PRIMARY KEY (id)
);

ALTER TABLE jobs.jobs
    ADD COLUMN IF NOT EXISTS search_vector tsvector
    GENERATED ALWAYS AS (
        setweight(to_tsvector('english', coalesce(title, '')),       'A') ||
        setweight(to_tsvector('english', coalesce(description, '')), 'B')
    ) STORED;

CREATE INDEX IF NOT EXISTS ix_jobs_organization_id_status
    ON jobs.jobs (organization_id, status);

CREATE INDEX IF NOT EXISTS ix_jobs_organization_id_scheduled_date
    ON jobs.jobs (organization_id, scheduled_date);

CREATE INDEX IF NOT EXISTS ix_jobs_organization_id_created_at_id
    ON jobs.jobs (organization_id, created_at DESC, id DESC);

CREATE INDEX IF NOT EXISTS ix_jobs_search_vector
    ON jobs.jobs USING GIN (search_vector);

CREATE INDEX IF NOT EXISTS ix_job_photos_job_id
    ON jobs.job_photos (job_id);

CREATE INDEX IF NOT EXISTS ix_outbox_messages_occurred_on_utc
    ON jobs.outbox_messages (occurred_on_utc)
    WHERE processed_on_utc IS NULL;

CREATE SCHEMA IF NOT EXISTS billing;

CREATE TABLE IF NOT EXISTS billing.invoices (
    id               uuid                     NOT NULL,
    job_id           uuid                     NOT NULL,
    customer_id      uuid                     NOT NULL,
    organization_id  uuid                     NOT NULL,
    issued_on_utc    timestamp with time zone NOT NULL,
    idempotency_key  character varying(64)    NOT NULL,

    CONSTRAINT pk_invoices PRIMARY KEY (id)
);

CREATE UNIQUE INDEX IF NOT EXISTS ux_invoices_idempotency_key
    ON billing.invoices (idempotency_key);

CREATE INDEX IF NOT EXISTS ix_invoices_organization_id_customer_id
    ON billing.invoices (organization_id, customer_id);

CREATE SCHEMA IF NOT EXISTS contacts;

CREATE TABLE IF NOT EXISTS contacts.customers (
    id               uuid                     NOT NULL,
    organization_id  uuid                     NOT NULL,
    name             character varying(200)   NOT NULL,
    email            character varying(320)   NOT NULL,
    phone            character varying(40)    NOT NULL,
    city             character varying(100)   NOT NULL,

    CONSTRAINT pk_customers PRIMARY KEY (id)
);

CREATE INDEX IF NOT EXISTS ix_customers_organization_id_name
    ON contacts.customers (organization_id, name);
