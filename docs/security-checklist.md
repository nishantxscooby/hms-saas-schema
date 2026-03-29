# Security Review Checklist

## PII and PHI at rest

- National identifiers and similar high-risk fields are stored as salted hashes with optional display fragments where legally permitted.
- Integration credentials and API key secrets are stored only as strong hashes or ciphertext with per-tenant data keys referenced by `credentialKeyId`.
- Object storage keys for documents and DICOM references are random and non-guessable; buckets deny public ACLs.
- PostgreSQL ledger tables accept connections only from application subnets; optional transparent data encryption enabled at the volume layer.

## Cross-tenant query injection prevention

- Every repository method requires an explicit `tenantId` argument sourced from the authenticated session, never from raw request body identifiers alone.
- Compound indexes lead with `tenantId` to match mandatory query shapes enforced by code review and static query builders.
- Automated tests assert that alternating `tenantId` values cannot read foreign tenant primary keys discovered by enumeration.
- Elasticsearch queries are wrapped with a mandatory `tenantId` filter identical to the session tenant.

## Audit log tamper evidence

- Each PHI mutation writes an append-only record with `previousStateHash` and `newStateHash` chaining across the tenant stream.
- Periodic checkpoints hash batches of audit tails and store signatures on write-once media.
- Database roles used by application servers omit delete privileges on `phi_audit_log`.
- All support and super-admin reads of tenant PHI write to `support_access_logs` with justification text.

## JWT and session hygiene

- Access tokens expire in minutes; refresh tokens rotate on use and are revocable centrally.
- Patient portal flows use OAuth 2.0 authorization code with PKCE and consent screens tied to caregiver records where applicable.
