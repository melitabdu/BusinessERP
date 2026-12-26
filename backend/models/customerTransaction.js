import mongoose from "mongoose";

const customerTransactionSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    customerId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Customer",
      required: true,
      index: true,
    },

    sale: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Sale",
      required: true,
      unique: true,
      index: true,
    },

    // Invoice Number
    saleNumber: {
      type: String,
      required: true,
    },

    // Customer Details
    customerName: {
      type: String,
      required: true,
    },

    phone: {
      type: String,
      default: "",
    },

    // Invoice Amount
    totalAmount: {
      type: Number,
      required: true,
      default: 0,
    },

    // Amount Received
    amountPaid: {
      type: Number,
      default: 0,
    },

    // Outstanding Balance
    remainingBalance: {
      type: Number,
      default: 0,
    },

    // Payment Status
    status: {
      type: String,
      enum: ["unpaid", "partial", "paid"],
      default: "unpaid",
      index: true,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "CustomerTransaction",
  customerTransactionSchema
);