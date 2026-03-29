import mongoose from "mongoose";
import { AppointmentTypeModel } from "../src/schemas/appointment.js";
import { ChargeMasterModel } from "../src/schemas/billing-mongo.js";
import { DepartmentModel } from "../src/schemas/department.js";
import { DrugMasterModel } from "../src/schemas/prescription.js";
import { IcdCodeModel, SpecialtyTaxonomyModel } from "../src/schemas/reference.js";
import { PermissionDefinitionModel, RoleTemplateModel } from "../src/schemas/rbac.js";
import { StaffModel } from "../src/schemas/staff.js";
import { TenantModel } from "../src/schemas/tenant.js";

const uri = process.env.MONGODB_URI ?? "mongodb://127.0.0.1:27017/hms_saas";

async function main() {
  await mongoose.connect(uri);
  const tenant = await TenantModel.findOneAndUpdate(
    { slug: "demo-hospital" },
    {
      $setOnInsert: {
        slug: "demo-hospital",
        subdomain: "demo",
        subscriptionTier: "enterprise",
        billing: { planCode: "ENT", currency: "USD" },
        primaryTimezone: "America/New_York",
        locale: "en-US",
        regulatoryJurisdiction: "HIPAA",
        featureFlagOverrides: new Map(),
        themeTokens: {},
        customDomains: [],
        sslCertificates: [],
      },
    },
    { upsert: true, new: true }
  );
  const tenantId = tenant._id;
  await DepartmentModel.findOneAndUpdate(
    { tenantId, code: "GEN" },
    { $setOnInsert: { tenantId, name: "General Medicine", code: "GEN" } },
    { upsert: true, new: true }
  );
  const dept = await DepartmentModel.findOne({ tenantId, code: "GEN" });
  if (!dept) throw new Error("department missing");
  await StaffModel.findOneAndUpdate(
    { tenantId, employeeNumber: "E001" },
    {
      $setOnInsert: {
        tenantId,
        employeeNumber: "E001",
        givenName: "Ada",
        familyName: "Lovelace",
        specialties: ["INTERNAL_MEDICINE"],
        credentials: [],
        departmentMemberships: [
          { departmentId: dept._id, effectiveFrom: new Date(), isPrimary: true },
        ],
      },
    },
    { upsert: true, new: true }
  );
  await AppointmentTypeModel.findOneAndUpdate(
    { tenantId, code: "FOLLOWUP" },
    {
      $setOnInsert: {
        tenantId,
        code: "FOLLOWUP",
        name: "Follow-up",
        defaultDurationMinutes: 20,
      },
    },
    { upsert: true, new: true }
  );
  await ChargeMasterModel.findOneAndUpdate(
    { tenantId, code: "99213" },
    {
      $setOnInsert: {
        tenantId,
        code: "99213",
        description: "Office visit",
        defaultAmountCents: 15000,
        currency: "USD",
      },
    },
    { upsert: true, new: true }
  );
  await DrugMasterModel.findOneAndUpdate(
    { tenantId, code: "RX100" },
    {
      $setOnInsert: {
        tenantId,
        code: "RX100",
        name: "Demo Drug",
        controlledSchedule: "none",
      },
    },
    { upsert: true, new: true }
  );
  await IcdCodeModel.findOneAndUpdate(
    { system: "ICD10", code: "Z00.00" },
    {
      $setOnInsert: {
        system: "ICD10",
        code: "Z00.00",
        description: "Encounter for general adult medical examination without abnormal findings",
      },
    },
    { upsert: true, new: true }
  );
  await SpecialtyTaxonomyModel.findOneAndUpdate(
    { code: "INTERNAL_MEDICINE" },
    { $setOnInsert: { code: "INTERNAL_MEDICINE", name: "Internal Medicine" } },
    { upsert: true, new: true }
  );
  const perms = [
    { key: "patient:read", resource: "patient", action: "read" },
    { key: "patient:write", resource: "patient", action: "write" },
    { key: "appointment:read", resource: "appointment", action: "read" },
    { key: "appointment:write", resource: "appointment", action: "write" },
    { key: "clinical_note:read", resource: "clinical_note", action: "read" },
    { key: "clinical_note:write", resource: "clinical_note", action: "write" },
    { key: "role:manage", resource: "role", action: "manage" },
    { key: "cms:manage", resource: "cms", action: "manage" },
  ];
  for (const p of perms) {
    await PermissionDefinitionModel.findOneAndUpdate(
      { key: p.key },
      { $setOnInsert: p },
      { upsert: true, new: true }
    );
  }
  await RoleTemplateModel.findOneAndUpdate(
    { name: "Hospital Admin", scope: "tenant" },
    {
      $setOnInsert: {
        name: "Hospital Admin",
        scope: "tenant",
        permissions: perms.map((x) => x.key),
      },
    },
    { upsert: true, new: true }
  );
  await mongoose.disconnect();
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
