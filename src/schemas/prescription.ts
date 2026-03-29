import { Schema, model, type InferSchemaType } from "mongoose";

const drugMasterSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    code: { type: String, required: true },
    name: { type: String, required: true },
    form: String,
    strength: String,
    controlledSchedule: { type: String, enum: ["none", "CII", "CIII", "CIV", "CV"] },
    interactionFlags: [{ type: String }],
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "drug_master" }
);

drugMasterSchema.index({ tenantId: 1, code: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });

const rxLineSchema = new Schema(
  {
    drugId: { type: Schema.Types.ObjectId, ref: "DrugMaster", required: true },
    sig: { type: Schema.Types.Mixed, required: true },
    quantity: Number,
    refillsAllowed: { type: Number, default: 0 },
    prnCondition: String,
    interactionFlagged: { type: Boolean, default: false },
  },
  { _id: false }
);

const prescriptionSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true, index: true },
    encounterId: { type: Schema.Types.ObjectId, ref: "Encounter" },
    prescriberStaffId: { type: Schema.Types.ObjectId, ref: "Staff", required: true },
    lines: [rxLineSchema],
    status: { type: String, enum: ["active", "completed", "cancelled"], default: "active", index: true },
  },
  { timestamps: true, collection: "prescriptions" }
);

prescriptionSchema.index({ tenantId: 1, patientId: 1, status: 1 });

const dispenseBatchSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    prescriptionId: { type: Schema.Types.ObjectId, ref: "Prescription", required: true, index: true },
    lineIndex: { type: Number, required: true },
    quantityDispensed: { type: Number, required: true },
    dispensedAt: { type: Date, required: true },
    pharmacistStaffId: { type: Schema.Types.ObjectId, ref: "Staff", required: true },
    lotNumber: String,
  },
  { timestamps: true, collection: "dispense_batches" }
);

dispenseBatchSchema.index({ tenantId: 1, prescriptionId: 1, dispensedAt: -1 });

export type DrugMasterDocument = InferSchemaType<typeof drugMasterSchema>;
export type PrescriptionDocument = InferSchemaType<typeof prescriptionSchema>;
export type DispenseBatchDocument = InferSchemaType<typeof dispenseBatchSchema>;
export const DrugMasterModel = model("DrugMaster", drugMasterSchema);
export const PrescriptionModel = model("Prescription", prescriptionSchema);
export const DispenseBatchModel = model("DispenseBatch", dispenseBatchSchema);
