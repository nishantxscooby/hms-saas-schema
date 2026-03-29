import { Schema, model, type InferSchemaType } from "mongoose";

const slotTemplateSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    doctorId: { type: Schema.Types.ObjectId, ref: "Staff", required: true, index: true },
    weekday: { type: Number, min: 0, max: 6, required: true },
    startLocal: { type: String, required: true },
    endLocal: { type: String, required: true },
    rrule: String,
    timezone: { type: String, required: true },
    bufferMinutes: { type: Number, default: 0 },
  },
  { timestamps: true, collection: "slot_templates" }
);

slotTemplateSchema.index({ tenantId: 1, doctorId: 1, weekday: 1 });

const appointmentTypeSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    code: { type: String, required: true },
    name: { type: String, required: true },
    defaultDurationMinutes: { type: Number, required: true },
  },
  { timestamps: true, collection: "appointment_types" }
);

appointmentTypeSchema.index({ tenantId: 1, code: 1 }, { unique: true });

const appointmentSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    patientId: { type: Schema.Types.ObjectId, ref: "Patient", required: true, index: true },
    doctorId: { type: Schema.Types.ObjectId, ref: "Staff", required: true, index: true },
    appointmentTypeId: { type: Schema.Types.ObjectId, ref: "AppointmentType", required: true },
    startAt: { type: Date, required: true, index: true },
    endAt: { type: Date, required: true },
    durationOverrideMinutes: Number,
    status: {
      type: String,
      enum: ["scheduled", "checked_in", "completed", "no_show", "cancelled"],
      default: "scheduled",
      index: true,
    },
    waitingListPosition: Number,
    noShowReason: String,
    cancellationReason: String,
    telehealthLink: String,
    reminders: [
      {
        channel: { type: String, enum: ["sms", "email", "push", "in_app"] },
        sentAt: Date,
        status: String,
      },
    ],
    encounterId: { type: Schema.Types.ObjectId, ref: "Encounter" },
  },
  { timestamps: true, collection: "appointments" }
);

appointmentSchema.index({ tenantId: 1, doctorId: 1, startAt: 1 });
appointmentSchema.index({ tenantId: 1, patientId: 1, startAt: -1 });

export type SlotTemplateDocument = InferSchemaType<typeof slotTemplateSchema>;
export type AppointmentTypeDocument = InferSchemaType<typeof appointmentTypeSchema>;
export type AppointmentDocument = InferSchemaType<typeof appointmentSchema>;
export const SlotTemplateModel = model("SlotTemplate", slotTemplateSchema);
export const AppointmentTypeModel = model("AppointmentType", appointmentTypeSchema);
export const AppointmentModel = model("Appointment", appointmentSchema);
