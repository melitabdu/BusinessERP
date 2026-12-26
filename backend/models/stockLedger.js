import mongoose from "mongoose";

const stockLedgerSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
    },

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    type: {
      type: String,
      enum: [
        "PURCHASE",
        "SALE",
        "PURCHASE_RETURN",
        "SALE_RETURN",
        "ADJUSTMENT",
      ],
      required: true,
    },

    quantityIn: {
      type: Number,
      default: 0,
    },

    quantityOut: {
      type: Number,
      default: 0,
    },

    balanceAfter: {
      type: Number,
      default: 0,
    },

    unitCost: {
      type: Number,
      default: 0,
    },

    referenceId: mongoose.Schema.Types.ObjectId,
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "StockLedger",
  stockLedgerSchema
);