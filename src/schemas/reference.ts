import { Schema, model, type InferSchemaType } from "mongoose";

const icdCodeSchema = new Schema(
  {
    system: { type: String, enum: ["ICD10", "ICD11"], required: true, index: true },
    code: { type: String, required: true },
    description: { type: String, required: true },
  },
  { collection: "icd_codes" }
);

icdCodeSchema.index({ system: 1, code: 1 }, { unique: true });

const specialtyTaxonomySchema = new Schema(
  {
    code: { type: String, required: true, unique: true },
    name: { type: String, required: true },
    parentCode: String,
  },
  { collection: "specialty_taxonomy" }
);

export type IcdCodeDocument = InferSchemaType<typeof icdCodeSchema>;
export type SpecialtyTaxonomyDocument = InferSchemaType<typeof specialtyTaxonomySchema>;
export const IcdCodeModel = model("IcdCode", icdCodeSchema);
export const SpecialtyTaxonomyModel = model("SpecialtyTaxonomy", specialtyTaxonomySchema);
