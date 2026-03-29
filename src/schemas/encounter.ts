import { Schema, model, type InferSchemaType } from "mongoose";

const bedAssignmentSchema = new Schema(
  {
    wardId: { type: Schema.Types.ObjectId, ref: "Ward" },
    bedId: { type: Schema.Types.ObjectId, ref: "Bed" },
    assignedAt: { type: Date, required: true },
    releasedAt: Date,
  },
  { _id: false }
);

const diagnosisSchema = new Schema(
  {
    system: { type: String, enum: ["ICD10", "ICD11"], required: true },
    code: { type: String, required: true },
    description: String,
    rank: { type: String, enum: ["primary", "secondary"], required: true },
  },
  { _id: false }
);

const encounterSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true, index: true },
    encounterType: {
      type: String,
      enum: ["OPD", "IPD", "EMERGENCY", "TELE"],
      required: true,
      index: true,
    },
    startedAt: { type: Date, required: true, index: true },
    endedAt: Date,
    admittingDoctorId: { type: Schema.Types.ObjectId, ref: "Staff" },
    attendingDoctorId: { type: Schema.Types.ObjectId, ref: "Staff" },
    diagnoses: [diagnosisSchema],
    chiefComplaintStructured: { type: Schema.Types.Mixed },
    chiefComplaintFreeText: String,
    bedHistory: [bedAssignmentSchema],
    dischargeSummaryDocumentId: { type: Schema.Types.ObjectId, ref: "ClinicalDocument" },
    billingEncounterRef: { type: String, index: true },
    status: { type: String, enum: ["planned", "in_progress", "finished", "cancelled"], default: "in_progress" },
  },
  { timestamps: true, collection: "encounters" }
);

encounterSchema.index({ tenantId: 1, patientId: 1, startedAt: -1 });
encounterSchema.index({ tenantId: 1, encounterType: 1, startedAt: -1 });

export type EncounterDocument = InferSchemaType<typeof encounterSchema>;
export const EncounterModel = model("Encounter", encounterSchema);
