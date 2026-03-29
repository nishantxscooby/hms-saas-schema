import { Schema, model, type InferSchemaType } from "mongoose";

const sslRefSchema = new Schema(
  {
    identifier: { type: String, required: true },
    provider: { type: String, required: true },
    expiresAt: { type: Date, required: true },
  },
  { _id: false }
);

const domainBindingSchema = new Schema(
  {
    hostname: { type: String, required: true },
    verifiedAt: { type: Date },
    isPrimary: { type: Boolean, default: false },
  },
  { _id: false }
);

const tenantSchema = new Schema(
  {
    slug: { type: String, required: true },
    subdomain: { type: String, required: true },
    subscriptionTier: { type: String, required: true, index: true },
    billing: {
      customerExternalId: String,
      planCode: String,
      currency: String,
      taxId: String,
      invoiceEmail: String,
    },
    featureFlagOverrides: { type: Map, of: Boolean, default: {} },
    primaryTimezone: { type: String, required: true },
    locale: { type: String, required: true },
    customDomains: [domainBindingSchema],
    sslCertificates: [sslRefSchema],
    themeTokens: { type: Schema.Types.Mixed, default: {} },
    regulatoryJurisdiction: {
      type: String,
      enum: ["HIPAA", "GDPR", "LOCAL", "MULTI"],
      required: true,
      index: true,
    },
    deletedAt: { type: Date, default: null, index: true },
  },
  { timestamps: true, collection: "tenants" }
);

tenantSchema.index({ slug: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });
tenantSchema.index({ subdomain: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });
tenantSchema.index({ "customDomains.hostname": 1 });

export type TenantDocument = InferSchemaType<typeof tenantSchema>;
export const TenantModel = model("Tenant", tenantSchema);
