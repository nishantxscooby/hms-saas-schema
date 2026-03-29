CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS ledger_lines (
    id UUID PRIMARY KEY,
    tenant_mongo_id VARCHAR(24) NOT NULL,
    encounter_mongo_id VARCHAR(24),
    charge_master_code VARCHAR(64),
    amount_cents BIGINT NOT NULL,
    currency CHAR(3) NOT NULL,
    debit_account VARCHAR(64) NOT NULL,
    credit_account VARCHAR(64) NOT NULL,
    posted_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    metadata JSONB NOT NULL DEFAULT '{}'::jsonb
);

CREATE INDEX IF NOT EXISTS idx_ledger_lines_tenant_posted ON ledger_lines (tenant_mongo_id, posted_at DESC);
CREATE INDEX IF NOT EXISTS idx_ledger_lines_encounter ON ledger_lines (tenant_mongo_id, encounter_mongo_id);

CREATE TABLE IF NOT EXISTS invoices (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_mongo_id VARCHAR(24) NOT NULL,
    patient_mongo_id VARCHAR(24) NOT NULL,
    encounter_mongo_id VARCHAR(24),
    status VARCHAR(32) NOT NULL,
    total_cents BIGINT NOT NULL,
    currency CHAR(3) NOT NULL,
    issued_at TIMESTAMPTZ NOT NULL DEFAULT now(),
    due_at TIMESTAMPTZ,
    mongo_invoice_ref VARCHAR(64)
);

CREATE INDEX IF NOT EXISTS idx_invoices_tenant_issued ON invoices (tenant_mongo_id, issued_at DESC);

CREATE TABLE IF NOT EXISTS invoice_lines (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    invoice_id UUID NOT NULL REFERENCES invoices (id) ON DELETE CASCADE,
    ledger_line_id UUID REFERENCES ledger_lines (id),
    description TEXT,
    amount_cents BIGINT NOT NULL
);

CREATE INDEX IF NOT EXISTS idx_invoice_lines_invoice ON invoice_lines (invoice_id);

CREATE TABLE IF NOT EXISTS payments (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_mongo_id VARCHAR(24) NOT NULL,
    invoice_id UUID REFERENCES invoices (id),
    amount_cents BIGINT NOT NULL,
    currency CHAR(3) NOT NULL,
    method VARCHAR(32) NOT NULL,
    gateway_ref TEXT,
    received_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_payments_tenant_received ON payments (tenant_mongo_id, received_at DESC);

CREATE TABLE IF NOT EXISTS insurance_claims_financial (
    id UUID PRIMARY KEY,
    tenant_mongo_id VARCHAR(24) NOT NULL,
    encounter_mongo_id VARCHAR(24) NOT NULL,
    payer_mongo_id VARCHAR(24) NOT NULL,
    priority SMALLINT NOT NULL,
    state VARCHAR(32) NOT NULL,
    billed_cents BIGINT NOT NULL DEFAULT 0,
    allowed_cents BIGINT NOT NULL DEFAULT 0,
    paid_cents BIGINT NOT NULL DEFAULT 0,
    patient_responsibility_cents BIGINT NOT NULL DEFAULT 0,
    updated_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_claims_fin_tenant_state ON insurance_claims_financial (tenant_mongo_id, state, updated_at DESC);

CREATE TABLE IF NOT EXISTS era_eob_blobs (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    tenant_mongo_id VARCHAR(24) NOT NULL,
    claim_id UUID NOT NULL REFERENCES insurance_claims_financial (id) ON DELETE CASCADE,
    kind VARCHAR(16) NOT NULL,
    storage_key TEXT NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS idx_era_eob_claim ON era_eob_blobs (claim_id);

CREATE TABLE IF NOT EXISTS schema_migrations (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL UNIQUE,
    applied_at TIMESTAMPTZ NOT NULL DEFAULT now()
);
