# Part 4 — Database Design

| File | Contents |
|---|---|
| `schema.sql` | DDL for the `jobs` and `billing` schemas |
| `queries.sql` | Optimized search query (4.2) |
| `normalization-analysis.md` | Denormalization vs integration events (4.3) |

At runtime the schema is created by EF Core migrations
(`dotnet ef database update`). `schema.sql` is the equivalent reference and is
validated by running it against an empty database.

## Schema decisions (4.1)

**`Address` as columns of `jobs.jobs`, not a separate table.** It is a Value
Object: no identity of its own, no independent lifecycle. Splitting it out would
force a JOIN on every read and buy nothing in return.

**`status` as text rather than a Postgres enum.** Readable in ad-hoc queries and
immune to someone reordering the C# enum. A `CHECK` constraint restricts it to
the valid values.

**`job_photos.job_id` is `NOT NULL` with `ON DELETE CASCADE`.** A photo does not
exist outside its job — the same rule the domain enforces through an `internal`
constructor reachable only via `Job.AddPhoto`.

**`billing.invoices` has no FK to `jobs.jobs`.** Deliberate: these are separate
bounded contexts that communicate through integration events. A cross-module
foreign key would couple them at the database level and block ever splitting
them apart.

**`jobs.jobs.customer_id` has no FK to `contacts.customers` either**, for the
same reason. Jobs stores the identifier of a customer that belongs to the
Contacts context; the UI resolves the name by querying Contacts directly. See
`normalization-analysis.md` for when that choice should flip to denormalization.

**`search_vector` is a `STORED` generated column.** Postgres maintains it on
every INSERT/UPDATE, so it cannot drift out of sync with `title`/`description`
and the application never has to refresh it. Weight `A` on the title makes a
title match rank above a description match.

## Indexing strategy (4.2)

| Index | Purpose |
|---|---|
| `ix_jobs_organization_id_created_at_id` | Backs the cursor and the `ORDER BY` |
| `ix_jobs_search_vector` (GIN) | Full-text over title + description |
| `ix_jobs_organization_id_status` | Default list view in the UI |
| `ix_jobs_organization_id_scheduled_date` | Date-range queries (schedule view) |
| `ix_job_photos_job_id` | Turns the `LATERAL` count into an Index Only Scan |
| `ix_outbox_messages_occurred_on_utc` | Outbox queue (**partial** index) |

`organization_id` leads every composite index because it appears in 100% of
queries. With `(created_at, organization_id)` you would have to scan across all
tenants to find the rows of one.

The outbox index is partial (`WHERE processed_on_utc IS NULL`): it indexes only
the pending rows — a handful — instead of the entire processed history.

## Measured full-text behaviour

The planner picks between the GIN index and a sequential scan based on volume
and selectivity. Measured with `EXPLAIN ANALYZE` on this same table:

```
5,000 rows
  Seq Scan on jobs (actual rows=10)
    Rows Removed by Filter: 4991

200,000 rows
  Bitmap Heap Scan on jobs (actual rows=49)
    -> Bitmap Index Scan on ix_jobs_search_vector (actual rows=49)
         Index Cond: (search_vector @@ websearch_to_tsquery(...))
```

That is the correct behaviour: on a small table that fits in cache, scanning it
outright is cheaper than the index's double indirection. The GIN index exists for
the case that matters — once the table no longer fits in memory it goes from
reading 200,000 rows to reading 49.

## Why cursor pagination instead of OFFSET

Real plans measured over 500 rows:

```
OFFSET 400 LIMIT 20
  Limit
    -> Sort (actual rows=420)                    <- sorts 420 to return 20
         Sort Method: quicksort  Memory: 60kB
         -> Seq Scan on jobs (actual rows=500)   <- reads all 500

Cursor (created_at, id) < ($6, $7) LIMIT 20
  Limit (actual rows=20)
    -> Index Scan using ix_jobs_organization_id_created_at_id (actual rows=20)
         Index Cond: (organization_id = $1 AND ROW(created_at, id) < ROW($6, $7))
  Execution Time: 0.232 ms
```

**Cost.** `OFFSET n` reads and discards n rows before returning anything, so cost
grows linearly with depth. Page 500 of a 10,000-row list reads 10,000 rows to
return 20. The cursor seeks straight to position through the index: constant
cost, whether it is page 1 or page 5,000.

**Stability.** With OFFSET, inserting a job while the user is paging shifts every
row by one position: page 2 repeats an item already shown on page 1, and another
is skipped entirely. A cursor anchors the position to a concrete value rather
than to an offset, so inserts do not disturb what has already been paged.

**Deterministic ordering.** The `id` tiebreaker is not optional: if two jobs share
`created_at` to the millisecond, without it their relative order is up to the
planner and may vary between queries — which breaks pagination even when the
cursor itself is correct.

**Implementation detail.** The comparison is written as a tuple —
`(created_at, id) < ($6, $7)` — because Postgres resolves that as an `Index
Cond`. Written as `created_at < $6 OR (created_at = $6 AND id < $7)` it degrades
into a post-filter instead of an index seek.

**Cost of the cursor.** It cannot jump to an arbitrary page ("go to page 7"),
only step forward and back. For an operational list where users scroll and
filter that is the right trade-off; if the business required numbered pages, the
alternative would be OFFSET with a depth cap.

## Parameters of `queries.sql`

| | Parameter | Type | Note |
|---|---|---|---|
| `$1` | `organization_id` | `uuid` | Required (tenant) |
| `$2` | `search_term` | `text` | NULL = no text search |
| `$3` | `statuses` | `text[]` | NULL = all statuses |
| `$4` | `scheduled_from` | `timestamptz` | NULL = no lower bound |
| `$5` | `scheduled_to` | `timestamptz` | NULL = no upper bound |
| `$6` | `cursor_created_at` | `timestamptz` | NULL = first page |
| `$7` | `cursor_id` | `uuid` | Cursor tiebreaker |
| `$8` | `page_size` | `int` | |
