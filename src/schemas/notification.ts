import { Schema, model, type InferSchemaType } from "mongoose";

const outboxEventSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    topic: { type: String, required: true, index: true },
    payload: { type: Schema.Types.Mixed, required: true },
    createdAt: { type: Date, default: () => new Date(), index: true },
    processedAt: Date,
    idempotencyKey: { type: String, required: true, unique: true },
  },
  { timestamps: false, collection: "outbox_events" }
);

outboxEventSchema.index({ tenantId: 1, processedAt: 1, createdAt: 1 });

const notificationPreferenceSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, required: true, index: true },
    channel: { type: String, enum: ["sms", "email", "push", "in_app"], required: true },
    category: { type: String, required: true },
    optedIn: { type: Boolean, default: true },
    quietHoursStartLocal: String,
    quietHoursEndLocal: String,
  },
  { timestamps: true, collection: "notification_preferences" }
);

notificationPreferenceSchema.index({ tenantId: 1, userId: 1, channel: 1, category: 1 }, { unique: true });

const deliveryReceiptSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    userId: { type: Schema.Types.ObjectId, required: true },
    channel: { type: String, enum: ["sms", "email", "push", "in_app"], required: true },
    category: { type: String, required: true },
    sentAt: { type: Date, required: true, index: true },
    status: { type: String, required: true },
    providerMessageId: String,
  },
  { timestamps: false, collection: "notification_delivery_receipts" }
);

deliveryReceiptSchema.index({ tenantId: 1, userId: 1, sentAt: -1 });

export type OutboxEventDocument = InferSchemaType<typeof outboxEventSchema>;
export type NotificationPreferenceDocument = InferSchemaType<typeof notificationPreferenceSchema>;
export const OutboxEventModel = model("OutboxEvent", outboxEventSchema);
export const NotificationPreferenceModel = model("NotificationPreference", notificationPreferenceSchema);
export const DeliveryReceiptModel = model("DeliveryReceipt", deliveryReceiptSchema);
