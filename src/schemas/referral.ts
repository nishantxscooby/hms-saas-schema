import { Schema, model, type InferSchemaType } from "mongoose";

const referralSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true, index: true },
    fromDoctorId: { type: Schema.Types.ObjectId, ref: "Staff", required: true },
    toSpecialistId: { type: Schema.Types.ObjectId, ref: "Staff", required: true },
    status: { type: String, enum: ["active", "completed", "cancelled"], default: "active", index: true },
    openedAt: { type: Date, required: true },
    closedAt: Date,
    encounterId: { type: Schema.Types.ObjectId, ref: "Encounter" },
  },
  { timestamps: true, collection: "referrals" }
);

referralSchema.index({ tenantId: 1, patientId: 1, toSpecialistId: 1, status: 1 });

export type ReferralDocument = InferSchemaType<typeof referralSchema>;
export const ReferralModel = model("Referral", referralSchema);
