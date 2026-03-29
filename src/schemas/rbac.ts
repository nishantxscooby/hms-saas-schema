import { Schema, model, type InferSchemaType } from "mongoose";

const permissionGrantSchema = new Schema(
  {
    resource: { type: String, required: true },
    action: { type: String, required: true },
    effect: { type: String, enum: ["grant", "deny"], required: true },
    condition: { type: Schema.Types.Mixed },
  },
  { _id: false }
);

const platformRoleAssignmentSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", index: true },
    role: {
      type: String,
      enum: ["SUPER_ADMIN", "SUPPORT_AGENT", "COMPLIANCE_OFFICER"],
      required: true,
      index: true,
    },
    userId: { type: Schema.Types.ObjectId, required: true, index: true },
    effectiveFrom: { type: Date, required: true },
    effectiveTo: { type: Date },
    additiveGrants: [permissionGrantSchema],
  },
  { timestamps: true, collection: "platform_role_assignments" }
);

platformRoleAssignmentSchema.index({ userId: 1, role: 1 });

const supportAccessLogSchema = new Schema(
  {
    actorUserId: { type: Schema.Types.ObjectId, required: true, index: true },
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    resourceType: { type: String, required: true, index: true },
    resourceId: { type: String, required: true, index: true },
    accessedAt: { type: Date, required: true, index: true },
    justification: { type: String, required: true },
  },
  { timestamps: false, collection: "support_access_logs" }
);

supportAccessLogSchema.index({ actorUserId: 1, accessedAt: -1 });

const impersonationAuditSchema = new Schema(
  {
    superAdminUserId: { type: Schema.Types.ObjectId, required: true, index: true },
    targetTenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true },
    targetUserId: { type: Schema.Types.ObjectId },
    startedAt: { type: Date, required: true, index: true },
    endedAt: { type: Date },
    reason: { type: String, required: true },
  },
  { timestamps: false, collection: "impersonation_audits" }
);

const tenantRoleAssignmentSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, required: true, index: true },
    role: {
      type: String,
      enum: [
        "HOSPITAL_ADMIN",
        "DEPARTMENT_HEAD",
        "HR_MANAGER",
        "FINANCE_MANAGER",
        "IT_ADMINISTRATOR",
        "DOCTOR",
        "SPECIALIST",
        "NURSE",
        "PHARMACIST",
        "LAB_TECHNICIAN",
        "RADIOLOGIST",
        "RECEPTIONIST",
        "BILLING_CODER",
        "PATIENT",
        "CAREGIVER",
      ],
      required: true,
      index: true,
    },
    departmentIds: [{ type: Schema.Types.ObjectId, ref: "Department" }],
    patientIds: [{ type: Schema.Types.ObjectId, ref: "Patient" }],
    effectiveFrom: { type: Date, required: true },
    effectiveTo: { type: Date },
    permissionOverrides: [permissionGrantSchema],
  },
  { timestamps: true, collection: "tenant_role_assignments" }
);

tenantRoleAssignmentSchema.index(
  { tenantId: 1, userId: 1, role: 1 },
  { partialFilterExpression: { effectiveTo: null } }
);

const permissionDefinitionSchema = new Schema(
  {
    key: { type: String, required: true, unique: true },
    resource: { type: String, required: true },
    action: { type: String, required: true },
    description: String,
  },
  { collection: "permission_definitions" }
);

permissionDefinitionSchema.index({ resource: 1, action: 1 }, { unique: true });

const roleTemplateSchema = new Schema(
  {
    name: { type: String, required: true },
    scope: { type: String, enum: ["platform", "tenant"], required: true },
    permissions: [{ type: String }],
  },
  { collection: "role_templates" }
);

export type PlatformRoleAssignmentDocument = InferSchemaType<typeof platformRoleAssignmentSchema>;
export type TenantRoleAssignmentDocument = InferSchemaType<typeof tenantRoleAssignmentSchema>;
export const PlatformRoleAssignmentModel = model("PlatformRoleAssignment", platformRoleAssignmentSchema);
export const SupportAccessLogModel = model("SupportAccessLog", supportAccessLogSchema);
export const ImpersonationAuditModel = model("ImpersonationAudit", impersonationAuditSchema);
export const TenantRoleAssignmentModel = model("TenantRoleAssignment", tenantRoleAssignmentSchema);
export const PermissionDefinitionModel = model("PermissionDefinition", permissionDefinitionSchema);
export const RoleTemplateModel = model("RoleTemplate", roleTemplateSchema);
