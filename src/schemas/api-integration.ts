import { Schema, model, type InferSchemaType } from "mongoose";

const apiKeySchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    name: { type: String, required: true },
    secretHash: { type: String, required: true },
    scopes: [{ type: String, required: true }],
    rateLimitTier: { type: String, required: true },
    lastUsedAt: Date,
    ipAllowlist: [{ type: String }],
    expiresAt: Date,
    revokedAt: Date,
  },
  { timestamps: true, collection: "api_keys" }
);

apiKeySchema.index({ tenantId: 1, name: 1 });
apiKeySchema.index({ tenantId: 1, revokedAt: 1, expiresAt: 1 });

const apiKeyRevocationSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    apiKeyId: { type: Schema.Types.ObjectId, ref: "ApiKey", required: true },
    revokedAt: { type: Date, required: true },
    reason: String,
    actorUserId: { type: Schema.Types.ObjectId, required: true },
  },
  { timestamps: false, collection: "api_key_revocations" }
);

const integrationSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    kind: {
      type: String,
      enum: ["HL7V2", "FHIR", "PAYMENT", "SMS", "CLEARINGHOUSE", "OTHER"],
      required: true,
    },
    name: { type: String, required: true },
    credentialCiphertext: { type: String, required: true },
    credentialKeyId: { type: String, required: true },
    rotatedAt: Date,
    nextRotationDueAt: Date,
    config: { type: Schema.Types.Mixed, default: {} },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "integrations" }
);

integrationSchema.index({ tenantId: 1, kind: 1, name: 1 });

export type ApiKeyDocument = InferSchemaType<typeof apiKeySchema>;
export type IntegrationDocument = InferSchemaType<typeof integrationSchema>;
export const ApiKeyModel = model("ApiKey", apiKeySchema);
export const ApiKeyRevocationModel = model("ApiKeyRevocation", apiKeyRevocationSchema);
export const IntegrationModel = model("Integration", integrationSchema);
