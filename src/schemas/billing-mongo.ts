import { Schema, model, type InferSchemaType } from "mongoose";

const chargeMasterSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    code: { type: String, required: true },
    description: String,
    defaultAmountCents: { type: Number, required: true },
    currency: { type: String, required: true },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "charge_master" }
);

chargeMasterSchema.index({ tenantId: 1, code: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });

const encounterChargeLineSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    encounterId: { type: Schema.Types.ObjectId, ref: "Encounter", required: true, index: true },
    chargeMasterId: { type: Schema.Types.ObjectId, ref: "ChargeMaster", required: true },
    quantity: { type: Number, default: 1 },
    ledgerLineId: { type: String, required: true, unique: true },
    icdPointers: [{ type: String }],
    cptCode: String,
  },
  { timestamps: true, collection: "encounter_charge_lines" }
);

encounterChargeLineSchema.index({ tenantId: 1, encounterId: 1 });

const insuranceClaimSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    encounterId: { type: Schema.Types.ObjectId, ref: "Encounter", required: true, index: true },
    payerId: { type: Schema.Types.ObjectId, ref: "Payer", required: true },
    priority: { type: Number, enum: [1, 2, 3], required: true },
    state: {
      type: String,
      enum: ["draft", "submitted", "adjudicated", "paid", "denied", "appealed"],
      default: "draft",
      index: true,
    },
    postgresClaimId: { type: String, required: true, unique: true },
    eraStorageKey: String,
    eobStorageKey: String,
  },
  { timestamps: true, collection: "insurance_claims" }
);

insuranceClaimSchema.index({ tenantId: 1, encounterId: 1, priority: 1 });

const copayEventSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    encounterId: { type: Schema.Types.ObjectId, ref: "Encounter", required: true },
    patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true },
    amountCents: { type: Number, required: true },
    collectedAt: { type: Date, required: true },
    paymentGatewayRef: String,
  },
  { timestamps: true, collection: "copay_events" }
);

const writeoffSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    ledgerLineId: { type: String, required: true },
    amountCents: { type: Number, required: true },
    reason: { type: String, required: true },
    approvedByStaffId: { type: Schema.Types.ObjectId, ref: "Staff" },
  },
  { timestamps: true, collection: "writeoffs" }
);

export type ChargeMasterDocument = InferSchemaType<typeof chargeMasterSchema>;
export type EncounterChargeLineDocument = InferSchemaType<typeof encounterChargeLineSchema>;
export type InsuranceClaimDocument = InferSchemaType<typeof insuranceClaimSchema>;
export const ChargeMasterModel = model("ChargeMaster", chargeMasterSchema);
export const EncounterChargeLineModel = model("EncounterChargeLine", encounterChargeLineSchema);
export const InsuranceClaimModel = model("InsuranceClaim", insuranceClaimSchema);
export const CopayEventModel = model("CopayEvent", copayEventSchema);
export const WriteoffModel = model("Writeoff", writeoffSchema);