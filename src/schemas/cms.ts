import { Schema, model, type InferSchemaType } from "mongoose";

const siteSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    name: { type: String, required: true },
    primaryDomain: { type: String, required: true },
    domainBindings: [
      {
        hostname: { type: String, required: true },
        verified: { type: Boolean, default: false },
      },
    ],
    seo: {
      canonicalBaseUrl: String,
      defaultOgTitle: String,
      defaultOgDescription: String,
      defaultOgImageAssetId: { type: Schema.Types.ObjectId, ref: "MediaAsset" },
    },
    headerBlocks: [{ type: Schema.Types.Mixed }],
    footerBlocks: [{ type: Schema.Types.Mixed }],
    activeThemeId: String,
    deletedAt: { type: Date, default: null },
  },
  { timestamps: true, collection: "sites" }
);

siteSchema.index({ tenantId: 1, primaryDomain: 1 }, { unique: true, partialFilterExpression: { deletedAt: null } });

const mediaAssetSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    mimeType: { type: String, required: true },
    width: Number,
    height: Number,
    altText: String,
    cdnUrl: { type: String, required: true },
    storageKey: { type: String, required: true },
  },
  { timestamps: true, collection: "media_assets" }
);

mediaAssetSchema.index({ tenantId: 1, storageKey: 1 }, { unique: true });

const pageSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    siteId: { type: Schema.Types.ObjectId, ref: "Site", required: true, index: true },
    slug: { type: String, required: true },
    parentPageId: { type: Schema.Types.ObjectId, ref: "Page" },
    version: { type: Number, required: true, default: 1 },
    publishStatus: { type: String, enum: ["draft", "scheduled", "published", "archived"], default: "draft", index: true },
    scheduledPublishAt: Date,
    authorStaffId: { type: Schema.Types.ObjectId, ref: "Staff" },
    locale: { type: String, required: true },
    blocks: [
      {
        blockType: {
          type: String,
          enum: [
            "hero",
            "rich_text",
            "image",
            "cta",
            "faq",
            "card_grid",
            "form",
            "embed",
            "divider",
            "testimonial",
            "appointment_widget",
          ],
          required: true,
        },
        payload: { type: Schema.Types.Mixed, required: true },
      },
    ],
  },
  { timestamps: true, collection: "pages" }
);

pageSchema.index({ siteId: 1, slug: 1, locale: 1, version: -1 });

const appointmentWidgetConfigSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    siteId: { type: Schema.Types.ObjectId, ref: "Site", required: true, unique: true },
    specialtyFilterCodes: [{ type: String }],
    slotDisplayMode: { type: String, enum: ["next_available", "full_calendar"], required: true },
    paymentGatewayIntegrationId: { type: Schema.Types.ObjectId, ref: "Integration" },
  },
  { timestamps: true, collection: "appointment_widget_configs" }
);

const blogCategorySchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    siteId: { type: Schema.Types.ObjectId, ref: "Site", required: true, index: true },
    slug: { type: String, required: true },
    title: { type: String, required: true },
  },
  { timestamps: true, collection: "blog_categories" }
);

blogCategorySchema.index({ siteId: 1, slug: 1 }, { unique: true });

const blogPostSchema = new Schema(
  {
    tenantId: { type: Schema.Types.ObjectId, ref: "Tenant", required: true, index: true },
    siteId: { type: Schema.Types.ObjectId, ref: "Site", required: true, index: true },
    slug: { type: String, required: true },
    title: { type: String, required: true },
    authorStaffId: { type: Schema.Types.ObjectId, ref: "Staff", required: true },
    categoryIds: [{ type: Schema.Types.ObjectId, ref: "BlogCategory" }],
    tags: [{ type: String }],
    bodyStorageFormat: { type: String, enum: ["markdown", "html", "portable_json"], required: true },
    body: { type: String, required: true },
    publishedAt: Date,
    status: { type: String, enum: ["draft", "published"], default: "draft", index: true },
  },
  { timestamps: true, collection: "blog_posts" }
);

blogPostSchema.index({ siteId: 1, slug: 1 }, { unique: true });
blogPostSchema.index({ siteId: 1, status: 1, publishedAt: -1 });

export type SiteDocument = InferSchemaType<typeof siteSchema>;
export type MediaAssetDocument = InferSchemaType<typeof mediaAssetSchema>;
export type PageDocument = InferSchemaType<typeof pageSchema>;
export const SiteModel = model("Site", siteSchema);
export const MediaAssetModel = model("MediaAsset", mediaAssetSchema);
export const PageModel = model("Page", pageSchema);
export const AppointmentWidgetConfigModel = model("AppointmentWidgetConfig", appointmentWidgetConfigSchema);
export const BlogCategoryModel = model("BlogCategory", blogCategorySchema);
export const BlogPostModel = model("BlogPost", blogPostSchema);
