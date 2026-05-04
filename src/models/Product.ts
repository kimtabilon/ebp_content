export interface ProductAttributes {
  sku?: string | null;
  upc?: string | null;
  manufacturer?: string | null;
  category1?: string | null;
  category2?: string | null;
  category3?: string | null;
  content_path?: any; // JSON
}

export interface ProductDocument
  extends ProductAttributes,
    Document {}


import mongoose, { Schema } from "mongoose";

const ProductSchema = new Schema<ProductDocument>(
  {
    sku: { type: String, default: null },
    upc: { type: String, default: null },
    manufacturer: { type: String, default: null },
    category1: { type: String, default: null },
    category2: { type: String, default: null },
    category3: { type: String, default: null },
    content_path: { type: Schema.Types.Mixed, default: null },
  },
  {
    collection: "products",
    timestamps: true, // createdAt & updatedAt
  }
);

const Product =
  mongoose.models.Product ||
  mongoose.model<ProductDocument>("Product", ProductSchema);

export default Product;
