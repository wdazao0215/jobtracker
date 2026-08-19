# Part 4.3 — Denormalization vs Integration Events

## The concrete case

The jobs table in the frontend shows the customer's name, but `Contacts` is a
different bounded context. There are three ways to resolve it.

## Cross-module join

This is the default option, and the one I avoid. A `JOIN jobs.jobs ↔
contacts.customers` couples both modules at the database level: they can no
longer be deployed separately, migrated to different engines, or extracted into
independent services without rewriting every query. It also forces them to share
an instance — and the day `Contacts` grows enough to justify its own database,
the query simply stops existing. In a modular monolith the join is *technically*
available, and that is precisely why it takes a deliberate decision not to use it.

## Denormalize

Copy `customer_name` into `jobs.jobs`. Reads become a single-table `SELECT` and
the list view pays for no join at all. This is the right call when reads dominate
— a jobs table is queried hundreds of times for every customer rename — and when
a few seconds of staleness carries no consequence: showing "Juan Pérez" for ten
seconds after a rename to "Juan P." breaks nothing.

The cost is a field that can go stale, and someone has to keep it fresh.

## Integration events

These are not an alternative to denormalization — they are **the mechanism that
makes it viable**. `Contacts` publishes `CustomerRenamedIntegrationEvent`, `Jobs`
consumes it and updates its copy. Without them the copy rots; with them it
converges.

It is exactly what `JobCompletedIntegrationEvent` already does with Billing, and
it inherits the same properties: at-least-once delivery through the outbox,
idempotent consumers, and an inconsistency window bounded by dispatcher latency
(~15s with the current Hangfire job).

## The trade-off

The join gives strong consistency at the price of coupling and per-query latency.
Denormalization gives fast reads and independent modules at the price of eventual
consistency and the synchronization logic that sustains it.

There is a third case that is neither: in `billing.invoices`, the customer name
must be frozen at the moment the invoice is issued. That is not a synchronized
copy but an **immutable snapshot** — a March invoice must keep showing the name
the customer had in March, even after it changes. There, denormalizing is not an
optimization: it is the requirement.
