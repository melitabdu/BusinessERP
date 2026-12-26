import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
    },

    type: {
      type: String,
      enum: [
        "CUSTOMER_PAYMENT",
        "SUPPLIER_PAYMENT",
      ],
      required: true,
    },

    partyId: {
      type: mongoose.Schema.Types.ObjectId,
    },

    partyName: {
      type: String,
      default: "",
    },

    amount: {
      type: Number,
      required: true,
    },

    balanceBefore: {
      type: Number,
      default: 0,
    },

    balanceAfter: {
      type: Number,
      default: 0,
    },

    note: {
      type: String,
      default: "",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "Transaction",
  transactionSchema
);