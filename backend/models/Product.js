import mongoose from "mongoose";

const productSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    sku: {
      type: String,
      trim: true,
    },

    barcode: {
      type: String,
      trim: true,
    },

    sellingPrice: {
      type: Number,
      required: true,
      default: 0,
    },

    averageCost: {
      type: Number,
      default: 0,
    },

    currentStock: {
      type: Number,
      default: 0,
    },

    minimumStock: {
      type: Number,
      default: 0,
    },

    unit: {
      type: String,
      default: "PCS",
    },

    active: {
      type: Boolean,
      default: true,
    },
  },
  {
    timestamps: true,
  }
);

productSchema.index(
  {
    businessId: 1,
    name: 1,
  },
  {
    unique: true,
  }
);

export default mongoose.model("Product", productSchema);