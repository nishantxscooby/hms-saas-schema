import { Schema, model, type InferSchemaType } from "mongoose";

const phiAuditSchema = new Schema(
  {
    actorUserId: { type: Schema.Types.ObjectId, required: true, index: true },
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    resourceType: { type: String, required: true, index: true },
    resourceId: { type: String, required: true, index: true },
    previousStateHash: { type: String, required: true },
    newStateHash: { type: String, required: true },
    occurredAt: { type: Date, required: true, index: true },
    justificationCode: { type: String, required: true },
  },
  { timestamps: false, collection: "phi_audit_log" }
);

phiAuditSchema.index({ tenantId: 1, occurredAt: -1 });
phiAuditSchema.index({ tenantId: 1, resourceType: 1, resourceId: 1, occurredAt: -1 });

export type PhiAuditDocument = InferSchemaType<typeof phiAuditSchema>;
export const PhiAuditModel = model("PhiAudit", phiAuditSchema);
