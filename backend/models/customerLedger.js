import mongoose from "mongoose";

const customerLedgerSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    customer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
      index: true,
    },

    type: {
      type: String,
      enum: [
        "SALE",
        "PAYMENT",
        "RETURN",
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
        "SALE",
        "SALE_PAYMENT",
        "SALE_RETURN",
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

customerLedgerSchema.index({
  businessId: 1,
  customer: 1,
  transactionDate: -1,
});

export default mongoose.model(
  "CustomerLedger",
  customerLedgerSchema
);