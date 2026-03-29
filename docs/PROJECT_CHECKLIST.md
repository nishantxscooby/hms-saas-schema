# Project checklist

## Required deliverables (from brief)

- [x] Architecture Decision Record (`docs/ADR.md`)
- [x] Mongoose schema modules (`src/schemas/`, `src/index.ts`)
- [x] PostgreSQL DDL for financial ledger (`postgres/schema.sql`)
- [x] Entity-relationship diagram (`docs/ERD.mmd`)
- [x] RBAC matrix (`docs/rbac-matrix.csv`)
- [x] Index catalogue (`docs/index-catalogue.md`)
- [x] Seed script, repeatable (`scripts/seed.ts`)
- [x] PostgreSQL migration apply script, idempotent DDL (`scripts/migrate-pg.ts`)
- [x] OpenAPI 3.1 for patients, appointments, role management, CMS pages (`openapi/openapi.yaml`)
- [x] Security review checklist (`docs/security-checklist.md`)

## Optional / not built (still “left” if you want a full product)

- [ ] NestJS or FastAPI HTTP service that implements the OpenAPI paths
- [ ] JWT refresh-token store and OAuth patient portal flows
- [ ] Mongoose `pre`/`post` hooks and virtuals called out in the brief (only described in ADR today)
- [ ] PostgreSQL Row Level Security policy SQL files (approach is in ADR only)
- [ ] Elasticsearch or OpenSearch index pipelines for clinical notes
- [ ] RabbitMQ or Kafka consumers for `outbox_events`
- [ ] Automated tests (unit or integration) for repositories and tenant isolation
- [ ] `docker-compose` (or similar) to start MongoDB and Postgres in one command
- [ ] OpenAPI coverage for every HMS entity (only the four areas in the brief are specified)

---

## How to verify

### 1. Compile TypeScript

```bash
cd /Users/nishant/AGROOcean-1
npm install
npm run build
```

Expect: completes with no errors.

### 2. MongoDB seed

MongoDB must be listening on `127.0.0.1:27017`. If you see `ECONNREFUSED`, the server is not running. Start it (examples: `brew services start mongodb-community`, or run a MongoDB Docker container mapping port 27017), then:

```bash
export MONGODB_URI="mongodb://127.0.0.1:27017/hms_saas"
npm run seed
```

Expect: script exits with code `0`. Inspect data:

```bash
mongosh "$MONGODB_URI" --eval 'db.tenants.find({slug:"demo-hospital"}).pretty()'
```

You should see the demo tenant plus related seeded documents in collections such as `departments`, `staff`, `permission_definitions`.

### 3. PostgreSQL migration

Create a database (example name `hms`), ensure `pgcrypto` is available, then:

Use your real PostgreSQL role name and password, not the words `USER` and `PASSWORD`. On a typical Homebrew install the role matches your macOS username and may need no password for local sockets; for TCP you might use:

```bash
export POSTGRES_URL="postgres://nishant@127.0.0.1:5432/hms"
```

If you set a password:

```bash
export POSTGRES_URL="postgres://nishant:yourpassword@127.0.0.1:5432/hms"
```

Create the database once: `createdb hms` (or `psql postgres -c 'CREATE DATABASE hms;'`).

```bash
npm run migrate:pg
```

Expect: script exits with code `0`. Confirm tables:

```bash
psql "$POSTGRES_URL" -c '\dt'
```

You should see `ledger_lines`, `invoices`, `payments`, `insurance_claims_financial`, `schema_migrations`, etc.

Running `npm run migrate:pg` again should be safe: DDL uses `IF NOT EXISTS` and the migration name insert uses `ON CONFLICT DO NOTHING`.

### 4. OpenAPI file sanity

```bash
npx --yes @redocly/cli lint openapi/openapi.yaml
```

Expect: no errors (warnings are acceptable depending on CLI version).

### 5. ERD

Open `docs/ERD.mmd` in any editor or viewer that supports Mermaid (or paste into [mermaid.live](https://mermaid.live)) and confirm the diagram renders.
