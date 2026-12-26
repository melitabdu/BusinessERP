import mongoose from "mongoose";

const supplierLedgerSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    supplier: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Supplier",
      required: true,
      index: true,
    },

    type: {
      type: String,
      enum: [
        "PURCHASE",
        "PAYMENT",
        "PURCHASE_RETURN",
        "ADJUSTMENT",
      ],
      required: true,
    },

    debit: {
      type: Number,
      default: 0,
      min: 0,
    },

    credit: {
      type: Number,
      default: 0,
      min: 0,
    },

    balanceAfter: {
      type: Number,
      required: true,
    },

    referenceType: {
      type: String,
      enum: [
        "PURCHASE",
        "PURCHASE_PAYMENT",
        "PURCHASE_RETURN",
        "ADJUSTMENT",
      ],
      required: true,
    },

    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
    },

    paymentId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Payment",
    },

    financialTransaction: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FinancialTransaction",
    },

    note: {
      type: String,
      default: "",
    },

    transactionDate: {
      type: Date,
      default: Date.now,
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

supplierLedgerSchema.index({
  businessId: 1,
  supplier: 1,
  transactionDate: -1,
});

export default mongoose.model(
  "SupplierLedger",
  supplierLedgerSchema
);