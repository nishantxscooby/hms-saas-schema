# HMS SaaS schema

Multi-tenant hospital management system data model: Mongoose schemas, PostgreSQL financial tables, ADR, OpenAPI, RBAC matrix, and seed/migration scripts.

## Contents

| Path | Purpose |
|------|---------|
| `docs/ADR.md` | Architecture decisions |
| `docs/ERD.mmd` | Entity-relationship diagram (Mermaid) |
| `docs/index-catalogue.md` | Indexes and query paths |
| `docs/rbac-matrix.csv` | Role × permission matrix |
| `docs/security-checklist.md` | Security notes |
| `docs/PROJECT_CHECKLIST.md` | Deliverable checklist |
| `src/schemas/` | Mongoose schema definitions |
| `postgres/schema.sql` | Ledger, invoices, payments, claims |
| `scripts/seed.ts` | MongoDB seed |
| `scripts/migrate-pg.ts` | PostgreSQL migration runner |
| `openapi/openapi.yaml` | OpenAPI 3.1 |

## Quick start

```bash
npm install
npm run build
```

MongoDB (example):

```bash
export MONGODB_URI="mongodb://127.0.0.1:27017/hms_saas"
npm run seed
```

PostgreSQL (create database `hms`, set your user in the URL):

```bash
export POSTGRES_URL="postgres://YOUR_USER@127.0.0.1:5432/hms"
npm run migrate:pg
```

See `docs/PROJECT_CHECKLIST.md` for verification steps.

## Not in git

`node_modules/` and `dist/` are ignored; run `npm install` and `npm run build` after clone.
