import { Schema, model, type InferSchemaType } from "mongoose";

const dicomHierarchySchema = new Schema(
  {
    studyInstanceUid: { type: String, required: true },
    seriesInstanceUids: [{ type: String }],
    sopInstanceUids: [{ type: String }],
  },
  { _id: false }
);

const imagingReportSchema = new Schema(
  {
    findings: String,
    impression: String,
    recommendation: String,
    preliminary: { type: Boolean, default: true },
    finalizedAt: Date,
  },
  { _id: false }
);

const imagingOrderSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true, index: true },
    encounterId: { type: Schema.Types.ObjectId, ref: "Encounter" },
    orderingDoctorId: { type: Schema.Types.ObjectId, ref: "Staff", required: true },
    modality: { type: String, required: true },
    dicom: dicomHierarchySchema,
    pacsUrl: String,
    radiologistStaffId: { type: Schema.Types.ObjectId, ref: "Staff" },
    report: imagingReportSchema,
    status: { type: String, enum: ["ordered", "acquired", "reported", "cancelled"], default: "ordered", index: true },
  },
  { timestamps: true, collection: "imaging_orders" }
);

imagingOrderSchema.index({ tenantId: 1, patientId: 1, createdAt: -1 });
imagingOrderSchema.index({ tenantId: 1, "dicom.studyInstanceUid": 1 });

export type ImagingOrderDocument = InferSchemaType<typeof imagingOrderSchema>;
export const ImagingOrderModel = model("ImagingOrder", imagingOrderSchema);
