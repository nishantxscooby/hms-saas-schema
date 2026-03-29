import { Schema, model, type InferSchemaType } from "mongoose";

const nationalIdSchema = new Schema(
  {
    kind: { type: String, required: true },
    valueHash: { type: String, required: true },
    lastFour: String,
    issuingCountry: String,
  },
  { _id: false }
);

const insurancePolicySchema = new Schema(
  {
    payerId: { type: Schema.Types.ObjectId, ref: "Payer" },
    memberId: { type: String, required: true },
    groupNumber: String,
    priority: { type: Number, required: true },
    effectiveFrom: Date,
    effectiveTo: Date,
  },
  { _id: false }
);

const emergencyContactSchema = new Schema(
  {
    name: { type: String, required: true },
    phone: String,
    email: String,
    relationship: { type: String, required: true },
  },
  { _id: false }
);

const consentVersionSchema = new Schema(
  {
    consentType: { type: String, required: true },
    version: { type: String, required: true },
    acceptedAt: { type: Date, required: true },
    documentUrl: String,
  },
  { _id: false }
);

const patientSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    mrn: { type: String, required: true },
    givenName: { type: String, required: true },
    familyName: { type: String, required: true },
    birthDate: { type: Date, required: true },
    sexAtBirth: { type: String, enum: ["M", "F", "U", "O"] },
    genderIdentity: String,
    nationalIds: [nationalIdSchema],
    biometricReferenceId: String,
    insurancePolicies: [insurancePolicySchema],
    emergencyContacts: [emergencyContactSchema],
    preferredLanguage: String,
    preferredDoctorId: { type: Schema.Types.ObjectId, ref: "Staff" },
    consentVersions: [consentVersionSchema],
    deceased: { type: Boolean, default: false },
    deceasedAt: Date,
    portalUserId: { type: Schema.Types.ObjectId },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "patients" }
);

patientSchema.index({ tenantId: 1, mrn: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });
patientSchema.index({ tenantId: 1, familyName: 1, givenName: 1 });
patientSchema.index({ tenantId: 1, birthDate: 1 });

const caregiverConsentSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true, index: true },
    caregiverUserId: { type: Schema.Types.ObjectId, required: true, index: true },
    scopes: [{ type: String, required: true }],
    validFrom: { type: Date, required: true },
    validTo: { type: Date, required: true },
    revokedAt: Date,
  },
  { timestamps: true, collection: "caregiver_consents" }
);

caregiverConsentSchema.index({ patientId: 1, caregiverUserId: 1, validTo: -1 });

export type PatientDocument = InferSchemaType<typeof patientSchema>;
export const PatientModel = model("Patient", patientSchema);
export const CaregiverConsentModel = model("CaregiverConsent", caregiverConsentSchema);
