import { Schema, model, type InferSchemaType } from "mongoose";

const payerSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    name: { type: String, required: true },
    payerType: { type: String, enum: ["COMMERCIAL", "GOVERNMENT", "SELF", "OTHER"], required: true },
    externalPayerId: String,
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "payers" }
);

payerSchema.index({ tenantId: 1, name: 1 });

export type PayerDocument = InferSchemaType<typeof payerSchema>;
export const PayerModel = model("Payer", payerSchema);
