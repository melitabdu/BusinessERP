import mongoose from "mongoose";

const batchSchema = new mongoose.Schema(
  {
    purchaseId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PurchaseInvoice",
    },

    supplierId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Supplier",
    },

    quantityAvailable: {
      type: Number,
      required: true,
      default: 0,
    },

    originalQuantity: {
      type: Number,
      required: true,
      default: 0,
    },

    soldQuantity: {
      type: Number,
      default: 0,
    },

    unitCost: {
      type: Number,
      required: true,
      default: 0,
    },

    purchaseDate: {
      type: Date,
      default: Date.now,
    },
  }
);

const stockSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
      index: true,
    },

    batches: {
      type: [batchSchema],
      default: [],
    },
  },
  {
    timestamps: true,
  }
);

stockSchema.index({
  businessId: 1,
  product: 1,
});

export default mongoose.model(
  "Stock",
  stockSchema
);