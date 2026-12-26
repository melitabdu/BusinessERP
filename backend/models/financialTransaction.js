import mongoose from "mongoose";

const financialTransactionSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    financialAccount: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "FinancialAccount",
      required: true,
      index: true,
    },

    transactionType: {
      type: String,
      enum: [
        "INCOME",
        "EXPENSE",
        "TRANSFER_IN",
        "TRANSFER_OUT",
        "OPENING_BALANCE",
        "ADJUSTMENT",
      ],
      required: true,
    },

    referenceType: {
      type: String,
      enum: [
        "SALE_PAYMENT",
        "PURCHASE_PAYMENT",
        "EXPENSE",
        "TRANSFER",
        "OWNER_INVESTMENT",
        "OWNER_WITHDRAWAL",
        "OPENING_BALANCE",
        "REFUND",
        "OTHER",
      ],
      required: true,
    },

    referenceId: {
      type: mongoose.Schema.Types.ObjectId,
    },

    // Transaction Number
    transactionNumber: {
      type: String,
      trim: true,
      default: "",
    },

    amount: {
      type: Number,
      required: true,
      min: 0,
    },

    balanceBefore: {
      type: Number,
      required: true,
    },

    balanceAfter: {
      type: Number,
      required: true,
    },

    description: {
      type: String,
      trim: true,
      default: "",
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
    referenceNo: {
      type: String,
      trim: true,
      default: "",
    },

    partyType: {
      type: String,
      enum: [
        "CUSTOMER",
        "SUPPLIER",
        "OWNER",
        "EMPLOYEE",
        "OTHER",
      ],
    },

    partyId: {
      type: mongoose.Schema.Types.ObjectId,
    },

    partyName: {
      type: String,
      trim: true,
      default: "",
    },

    isReversed: {
      type: Boolean,
      default: false,
    },

    reversedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BusinessUser",
    },

    reversalReason: {
      type: String,
      trim: true,
      default: "",
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "BusinessUser",
    },

    transactionDate: {
      type: Date,
      default: Date.now,
    },
  },
  {
    timestamps: true,
  }
);

financialTransactionSchema.index({
  business: 1,
  financialAccount: 1,
  transactionDate: -1,
});

financialTransactionSchema.index({
  referenceType: 1,
  referenceId: 1,
});

financialTransactionSchema.index({
  transactionNumber: 1,
});

export default mongoose.model(
  "FinancialTransaction",
  financialTransactionSchema
);