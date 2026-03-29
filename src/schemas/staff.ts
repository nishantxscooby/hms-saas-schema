import { Schema, model, type InferSchemaType } from "mongoose";

const credentialSchema = new Schema(
  {
    kind: { type: String, required: true },
    identifier: { type: String, required: true },
    issuer: String,
    issuedAt: Date,
    expiresAt: Date,
  },
  { _id: false }
);

const departmentMembershipSchema = new Schema(
  {
    departmentId: { type: Schema.Types.ObjectId, ref: "Department", required: true },
    effectiveFrom: { type: Date, required: true },
    effectiveTo: Date,
    isPrimary: { type: Boolean, default: false },
  },
  { _id: false }
);

const staffSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, index: true },
    employeeNumber: { type: String, required: true },
    givenName: { type: String, required: true },
    familyName: { type: String, required: true },
    specialties: [{ type: String }],
    credentials: [credentialSchema],
    departmentMemberships: [departmentMembershipSchema],
    payrollMetadataRef: String,
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "staff" }
);

staffSchema.index({ tenantId: 1, employeeNumber: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });
staffSchema.index({ tenantId: 1, familyName: 1, givenName: 1 });

const shiftTemplateSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    name: { type: String, required: true },
    startLocal: { type: String, required: true },
    endLocal: { type: String, required: true },
    departmentId: { type: Schema.Types.ObjectId, ref: "Department" },
  },
  { timestamps: true, collection: "shift_templates" }
);

const leaveRequestSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    staffId: { type: Schema.Types.ObjectId, ref: "Staff", required: true, index: true },
    startDate: { type: Date, required: true },
    endDate: { type: Date, required: true },
    reason: String,
    status: { type: String, enum: ["pending", "approved", "rejected"], default: "pending", index: true },
    approvals: [
      {
        approverStaffId: { type: Schema.Types.ObjectId, ref: "Staff", required: true },
        decidedAt: { type: Date, required: true },
        decision: { type: String, enum: ["approved", "rejected"], required: true },
      },
    ],
  },
  { timestamps: true, collection: "leave_requests" }
);

const performanceReviewSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    staffId: { type: Schema.Types.ObjectId, ref: "Staff", required: true, index: true },
    cycleName: { type: String, required: true },
    reviewerStaffId: { type: Schema.Types.ObjectId, ref: "Staff", required: true },
    score: Number,
    completedAt: Date,
  },
  { timestamps: true, collection: "performance_reviews" }
);

export type StaffDocument = InferSchemaType<typeof staffSchema>;
export const StaffModel = model("Staff", staffSchema);
export const ShiftTemplateModel = model("ShiftTemplate", shiftTemplateSchema);
export const LeaveRequestModel = model("LeaveRequest", leaveRequestSchema);
export const PerformanceReviewModel = model("PerformanceReview", performanceReviewSchema);
