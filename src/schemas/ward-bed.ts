import { Schema, model, type InferSchemaType } from "mongoose";

const wardSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    name: { type: String, required: true },
    code: { type: String, required: true },
    departmentId: { type: Schema.Types.ObjectId, ref: "Department" },
  },
  { timestamps: true, collection: "wards" }
);

wardSchema.index({ tenantId: 1, code: 1 }, { unique: true });

const bedSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    wardId: { type: Schema.Types.ObjectId, ref: "Ward", required: true, index: true },
    label: { type: String, required: true },
    status: { type: String, enum: ["available", "occupied", "blocked"], default: "available" },
  },
  { timestamps: true, collection: "beds" }
);

bedSchema.index({ tenantId: 1, wardId: 1, label: 1 }, { unique: true });

export type WardDocument = InferSchemaType<typeof wardSchema>;
export type BedDocument = InferSchemaType<typeof bedSchema>;
export const WardModel = model("Ward", wardSchema);
export const BedModel = model("Bed", bedSchema);
