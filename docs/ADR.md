# Architecture Decision Record

## Multi-tenant isolation

**Decision:** Shared database and shared MongoDB collections with a mandatory `tenantId` on every tenant-owned document, enforced in the application data access layer and complemented by optional PostgreSQL Row Level Security on financial tables if the deployment maps one Postgres role per tenant or uses session variables.

**Healthcare trade-offs:** Separate databases per tenant maximize blast-radius containment and simplify legal data deletion, but they multiply migration jobs and connection pool pressure. Separate schemas per tenant reduce leakage risk versus shared schema but complicate connection routing and schema drift across hundreds of tenants. Shared schema with discriminators is the most operationally efficient at large tenant counts when every query path is audited to include `tenantId`, integration tests enforce leakage guards, and compound indexes always lead with `tenantId`. Cross-tenant analytics for platform operators use an isolated read pipeline with strict purpose limitation and additional logging.

**RLS note:** Where PostgreSQL holds ledger rows, RLS policies can bind `tenant_mongo_id` to `current_setting('app.tenant_id')` set per request for defense in depth.

## PostgreSQL financial ledger

**Decision:** Monetary balances, invoice totals, payment rows, and claim financial snapshots live in PostgreSQL with `BIGINT` amounts in minor currency units, while MongoDB retains clinical and operational documents that reference ledger identifiers.

**Why:** Relational constraints, atomic multi-line postings, and report-friendly joins suit revenue recognition and reconciliation. MongoDB remains the system of record for encounters and charge line metadata that clinical workflows mutate frequently.

## Primary database and Elasticsearch

**Decision:** MongoDB with Mongoose for clinical and administrative documents; Elasticsearch or OpenSearch indexes clinical note text with `tenantId` as a mandatory filter on every search request.

**Why:** Document shapes for encounters, CMS blocks, and FHIR bundle references vary by tenant configuration. Search is offloaded to avoid large text indexes on the operational primary.

## Caching with Redis

**Decision:** Cache permission resolution results per `userId` and `tenantId` with TTL 120 seconds for staff sessions, 300 seconds for relatively static reference data such as charge master entries, and 30 seconds for hot appointment slot availability. Invalidate on role assignment changes via outbox consumers.

## Message queue

**Decision:** Kafka when projected event volume exceeds roughly five thousand sustained messages per second across tenants or when long retention and replay are mandatory; RabbitMQ for lower baseline volume with simpler operational overhead. Default recommendation for greenfield multi-tenant HMS at moderate scale is RabbitMQ with quorum queues, migrating to Kafka if outbox depth or consumer lag SLOs are breached.

## Authentication

**Decision:** JWT access tokens with short TTL and rotating refresh tokens stored hashed in Redis or a dedicated collection; OAuth 2.0 authorization code flow with PKCE for the patient portal.

## Appointment recurrence

**Decision:** Store `rrule` strings compatible with iCalendar RRULE where advanced recurrence is required, plus explicit weekday templates for common clinic hours to simplify validation and UI generation.

## Chief complaint representation

**Decision:** Store both a structured object for analytics and triage rules and an optional free-text field for clinician narrative, with the structured portion preferred for decision support.

## Blog body storage

**Decision:** Store blog bodies as Markdown or portable JSON for rendering in multiple front ends, with HTML allowed only when generated through a strict sanitizer pipeline. Markdown balances author ergonomy, diff friendliness, and storage size versus rich binary formats.

## FHIR lab results

**Decision:** Store a pointer to an object storage key for full FHIR R4 bundles and duplicate critical discrete result fields in MongoDB for fast clinical workflows and alerting.

## DICOM

**Decision:** Persist study, series, and instance UIDs with PACS URLs; binaries remain in PACS or WADO-RS compatible object storage, not inside MongoDB.

## Vitals and device feeds

**Decision:** Store vitals as narrow documents with `{ tenantId, patientId, observedAt }` leading indexes and optional `deviceId` for time-series style queries; consider MongoDB time series collections or native TTL archival for high-frequency streams.

## Sharding

**Decision:** For any collection expected to exceed fifty gigabytes per tenant, shard MongoDB with shard key `{ tenantId: 1, _id: 1 }` to keep tenant working sets co-located while preserving even chunk distribution inside very large tenants.

## Audit and tamper evidence

**Decision:** Append-only PHI audit documents store chained hashes `previousStateHash` and `newStateHash` with a periodic Merkle checkpoint published to WORM storage for tamper evidence. Application credentials receive no delete privilege on audit collections.

## Retention tiers

**Decision:** Hot MongoDB for zero to ninety days of audit and operational telemetry, warm object storage with query indexing for one to seven years depending on jurisdiction, cold archival with legal hold markers after mandated retention for HIPAA six-year guidance and GDPR variable lawful-basis schedules.

## Runtime permission resolution

**Decision:** Deny wins over grant when both apply. Role templates provide baseline grants; explicit deny overrides are rare but honored. Platform roles are evaluated in a separate namespace from tenant roles. Effective permissions are computed as the union of grants minus denies, then intersected with resource-specific clinical scopes such as assigned patients or active referrals.

## Cross-tenant asset access

**Decision:** Media metadata always includes `tenantId`; object storage keys are namespaced by tenant slug or identifier; presigned URLs are minted only after verifying the requesting context tenant matches the asset tenant.

## National identifiers and biometrics

**Decision:** Store hashed identifier values with optional last-four display fields; store biometric references as opaque external tokens without raw biometric samples in application databases.
