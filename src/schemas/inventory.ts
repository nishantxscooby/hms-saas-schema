import { Schema, model, type InferSchemaType } from "mongoose";

const uomConversionSchema = new Schema(
  {
    fromUom: { type: String, required: true },
    toUom: { type: String, required: true },
    factor: { type: Number, required: true },
  },
  { _id: false }
);

const inventoryItemSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    sku: { type: String, required: true },
    name: { type: String, required: true },
    baseUom: { type: String, required: true },
    uomConversions: [uomConversionSchema],
    controlledSubstance: { type: Boolean, default: false },
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "inventory_items" }
);

inventoryItemSchema.index({ tenantId: 1, sku: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });

const stockLotSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    itemId: { type: Schema.Types.ObjectId, ref: "InventoryItem", required: true, index: true },
    lotNumber: { type: String, required: true },
    expiryDate: Date,
    quantityOnHand: { type: Number, required: true },
    locationId: { type: Schema.Types.ObjectId, ref: "InventoryLocation" },
  },
  { timestamps: true, collection: "stock_lots" }
);

stockLotSchema.index({ tenantId: 1, itemId: 1, lotNumber: 1 }, { unique: true });

const inventoryLocationSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    name: { type: String, required: true },
    departmentId: { type: Schema.Types.ObjectId, ref: "Department" },
  },
  { timestamps: true, collection: "inventory_locations" }
);

const reorderRuleSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    itemId: { type: Schema.Types.ObjectId, ref: "InventoryItem", required: true },
    reorderPoint: { type: Number, required: true },
    reorderQty: { type: Number, required: true },
  },
  { timestamps: true, collection: "reorder_rules" }
);

const transferLedgerSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    itemId: { type: Schema.Types.ObjectId, ref: "InventoryItem", required: true },
    fromLocationId: { type: Schema.Types.ObjectId, ref: "InventoryLocation", required: true },
    toLocationId: { type: Schema.Types.ObjectId, ref: "InventoryLocation", required: true },
    quantity: { type: Number, required: true },
    transferredAt: { type: Date, required: true },
    performedByStaffId: { type: Schema.Types.ObjectId, ref: "Staff" },
  },
  { timestamps: true, collection: "inventory_transfers" }
);

const coldChainLogRefSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    lotId: { type: Schema.Types.ObjectId, ref: "StockLot", required: true },
    temperatureLogStorageKey: { type: String, required: true },
  },
  { timestamps: true, collection: "cold_chain_log_refs" }
);

const controlledReconciliationSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    periodStart: { type: Date, required: true },
    periodEnd: { type: Date, required: true },
    itemId: { type: Schema.Types.ObjectId, ref: "InventoryItem", required: true },
    expectedQty: { type: Number, required: true },
    actualQty: { type: Number, required: true },
    reconciledByStaffId: { type: Schema.Types.ObjectId, ref: "Staff", required: true },
  },
  { timestamps: true, collection: "controlled_reconciliations" }
);

export type InventoryItemDocument = InferSchemaType<typeof inventoryItemSchema>;
export type StockLotDocument = InferSchemaType<typeof stockLotSchema>;
export const InventoryItemModel = model("InventoryItem", inventoryItemSchema);
export const StockLotModel = model("StockLot", stockLotSchema);
export const InventoryLocationModel = model("InventoryLocation", inventoryLocationSchema);
export const ReorderRuleModel = model("ReorderRule", reorderRuleSchema);
export const TransferLedgerModel = model("TransferLedger", transferLedgerSchema);
export const ColdChainLogRefModel = model("ColdChainLogRef", coldChainLogRefSchema);
export const ControlledReconciliationModel = model("ControlledReconciliation", controlledReconciliationSchema);
