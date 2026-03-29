import { Schema, model, type InferSchemaType } from "mongoose";

const departmentSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    name: { type: String, required: true },
    code: { type: String, required: true },
    parentDepartmentId: { type: Schema.Types.ObjectId, ref: "Department" },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "departments" }
);

departmentSchema.index({ tenantId: 1, code: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });

export type DepartmentDocument = InferSchemaType<typeof departmentSchema>;
export const DepartmentModel = model("Department", departmentSchema);
