import { Schema, model, type InferSchemaType } from "mongoose";

const soapSchema = new Schema(
  {
    subjective: String,
    objective: String,
    assessment: String,
    plan: String,
  },
  { _id: false }
);

const clinicalNoteSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true, index: true },
    encounterId: { type: Schema.Types.ObjectId, ref: "Encounter", index: true },
    noteKind: { type: String, enum: ["soap", "freeform", "mixed"], required: true },
    soap: soapSchema,
    freeTextBody: String,
    originalNoteId: { type: Schema.Types.ObjectId, ref: "ClinicalNote" },
    immutableOriginalId: { type: Schema.Types.ObjectId, ref: "ClinicalNote" },
    authorStaffId: { type: Schema.Types.ObjectId, ref: "Staff", required: true },
    coSignerStaffId: { type: Schema.Types.ObjectId, ref: "Staff" },
    supervisingDoctorId: { type: Schema.Types.ObjectId, ref: "Staff" },
    nlpTags: [{ type: String }],
    eSignatureStatus: { type: String, enum: ["unsigned", "pending", "signed"], default: "unsigned" },
    signedAt: Date,
  },
  { timestamps: true, collection: "clinical_notes" }
);

clinicalNoteSchema.index({ tenantId: 1, patientId: 1, createdAt: -1 });
clinicalNoteSchema.index({ tenantId: 1, encounterId: 1 });

const clinicalDocumentSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true, index: true },
    encounterId: { type: Schema.Types.ObjectId, ref: "Encounter" },
    title: { type: String, required: true },
    mimeType: { type: String, required: true },
    storageKey: { type: String, required: true },
    authorStaffId: { type: Schema.Types.ObjectId, ref: "Staff" },
  },
  { timestamps: true, collection: "clinical_documents" }
);

clinicalDocumentSchema.index({ tenantId: 1, patientId: 1, createdAt: -1 });

export type ClinicalNoteDocument = InferSchemaType<typeof clinicalNoteSchema>;
export type ClinicalDocumentDocument = InferSchemaType<typeof clinicalDocumentSchema>;
export const ClinicalNoteModel = model("ClinicalNote", clinicalNoteSchema);
export const ClinicalDocumentModel = model("ClinicalDocument", clinicalDocumentSchema);
