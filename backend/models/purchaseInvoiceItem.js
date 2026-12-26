import mongoose from "mongoose";

const purchaseInvoiceItemSchema = new mongoose.Schema(
  {
    invoice: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PurchaseInvoice",
      required: true,
      index: true,
    },

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
    },

    itemName: {
      type: String,
      required: true,
      trim: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    unitPrice: {
      type: Number,
      required: true,
      min: 0,
    },

    lineTotal: {
      type: Number,
      required: true,
      min: 0,
    },

    allocatedCost: {
      type: Number,
      default: 0,
    },

    finalCost: {
      type: Number,
      default: 0,
    },

    returnedQty: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

purchaseInvoiceItemSchema.pre("save", function (next) {
  this.lineTotal = this.quantity * this.unitPrice;
  next();
});

const PurchaseInvoiceItem =
  mongoose.models.PurchaseInvoiceItem ||
  mongoose.model(
    "PurchaseInvoiceItem",
    purchaseInvoiceItemSchema
  );

export default PurchaseInvoiceItem;