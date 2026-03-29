import { Schema, model, type InferSchemaType } from "mongoose";

const labPanelSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    code: { type: String, required: true },
    name: { type: String, required: true },
    testCodes: [{ type: String, required: true }],
  },
  { timestamps: true, collection: "lab_panels" }
);

labPanelSchema.index({ tenantId: 1, code: 1 }, { unique: true });

const specimenEventSchema = new Schema(
  {
    collectedAt: { type: Date, required: true },
    collectorStaffId: { type: Schema.Types.ObjectId, ref: "Staff" },
    specimenType: String,
    notes: String,
  },
  { _id: false }
);

const labResultLineSchema = new Schema(
  {
    testCode: { type: String, required: true },
    value: String,
    unit: String,
    referenceRangeVersionId: String,
    flag: String,
    isCritical: { type: Boolean, default: false },
  },
  { _id: false }
);

const criticalAckSchema = new Schema(
  {
    acknowledgedByStaffId: { type: Schema.Types.ObjectId, ref: "Staff", required: true },
    acknowledgedAt: { type: Date, required: true },
  },
  { _id: false }
);

const labOrderSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true, index: true },
    encounterId: { type: Schema.Types.ObjectId, ref: "Encounter" },
    orderingDoctorId: { type: Schema.Types.ObjectId, ref: "Staff", required: true },
    panelId: { type: Schema.Types.ObjectId, ref: "LabPanel" },
    individualTestCodes: [{ type: String }],
    specimens: [specimenEventSchema],
    status: { type: String, enum: ["ordered", "collected", "resulted", "cancelled"], default: "ordered", index: true },
    results: [labResultLineSchema],
    fhirBundleRef: String,
    fhirBundleStorageKey: String,
    criticalAcknowledgements: [criticalAckSchema],
  },
  { timestamps: true, collection: "lab_orders" }
);

labOrderSchema.index({ tenantId: 1, patientId: 1, createdAt: -1 });
labOrderSchema.index({ tenantId: 1, status: 1, createdAt: -1 });

export type LabPanelDocument = InferSchemaType<typeof labPanelSchema>;
export type LabOrderDocument = InferSchemaType<typeof labOrderSchema>;
export const LabPanelModel = model("LabPanel", labPanelSchema);
export const LabOrderModel = model("LabOrder", labOrderSchema);
