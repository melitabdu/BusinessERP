import mongoose from "mongoose";

const financialAccountSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    accountCode: {
      type: String,
      trim: true,
      
    },

    accountName: {
      type: String,
      required: true,
      trim: true,
    },

    accountType: {
      type: String,
      enum: [
        "CASH",
        "BANK",
        "MOBILE",
        "POS",
      ],
      required: true,
    },

    openingBalance: {
      type: Number,
      default: 0,
      min: 0,
    },

    currentBalance: {
      type: Number,
      default: 0,
      min: 0,
    },

    currency: {
      type: String,
      default: "ETB",
      trim: true,
    },

    // Bank Accounts
    bankName: {
      type: String,
      default: "",
      trim: true,
    },

    branchName: {
      type: String,
      default: "",
      trim: true,
    },

    accountNumber: {
      type: String,
      default: "",
      trim: true,
    },

    // Mobile Money
    mobileNumber: {
      type: String,
      default: "",
      trim: true,
    },

    description: {
      type: String,
      default: "",
      trim: true,
    },

    isDefault: {
      type: Boolean,
      default: false,
    },

    isActive: {
      type: Boolean,
      default: true,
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

// One account name per business
financialAccountSchema.index(
  {
    business: 1,
    accountName: 1,
  },
  {
    unique: true,
  }
);

// One account code per business
financialAccountSchema.index(
  {
    business: 1,
    accountCode: 1,
  },
  {
    unique: true,
    sparse: true,
  }
);

export default mongoose.model(
  "FinancialAccount",
  financialAccountSchema
);