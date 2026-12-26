import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    paymentNumber: {
      type: String,
      trim: true,
      default: "",
      index: true,
    },

    // CUSTOMER or SUPPLIER
    partyType: {
      type: String,
      enum: ["CUSTOMER", "SUPPLIER"],
      required: true,
      index: true,
    },

    partyId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
      index: true,
    },

    partyName: {
      type: String,
      required: true,
      trim: true,
    },

    // Related Sale
    saleInvoice: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Sale", // ✅ Correct
      default: null,
      index: true,
    },

    // Related Purchase
    purchaseInvoice: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "PurchaseInvoice",
      default: null,
      index: true,
    },

    invoiceNumber: {
      type: String,
      trim: true,
      default: "",
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    paymentDate: {
      type: Date,
      default: Date.now,
      index: true,
    },

    paymentMethod: {
      type: String,
      enum: [
        "CASH",
        "BANK",
        "MOBILE",
        "POS",
        "CHEQUE",
      ],
      default: "CASH",
    },

    financialAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FinancialAccount",
      required: true,
      index: true,
    },

    referenceNo: {
      type: String,
      trim: true,
      default: "",
    },

    note: {
      type: String,
      trim: true,
      default: "",
    },

    status: {
      type: String,
      enum: ["COMPLETED", "REVERSED"],
      default: "COMPLETED",
      index: true,
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BusinessUser",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Payment", paymentSchema);