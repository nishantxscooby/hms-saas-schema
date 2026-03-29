import { Schema, model, type InferSchemaType } from "mongoose";

const vitalReadingSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true },
    patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true },
    encounterId: { type: Schema.Types.ObjectId, ref: "Encounter" },
    observedAt: { type: Date, required: true },
    source: { type: String, enum: ["manual", "device", "integration"], required: true },
    deviceId: String,
    metrics: {
      type: Map,
      of: Number,
    },
  },
  { timestamps: false, collection: "vital_readings" }
);

vitalReadingSchema.index({ tenantId: 1, patientId: 1, observedAt: -1 });
vitalReadingSchema.index({ tenantId: 1, observedAt: -1 });
vitalReadingSchema.index({ tenantId: 1, deviceId: 1, observedAt: -1 }, { sparse: true });

export type VitalReadingDocument = InferSchemaType<typeof vitalReadingSchema>;
export const VitalReadingModel = model("VitalReading", vitalReadingSchema);
