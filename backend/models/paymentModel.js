import mongoose from "mongoose";

const paymentSchema = new mongoose.Schema(
  {
    businessId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
    },

    partyType: {
      type: String,
      enum: ["CUSTOMER", "SUPPLIER"],
      required: true,
    },

    partyId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    amount: {
      type: Number,
      required: true,
    },

    method: {
      type: String,
      enum: ["CASH", "BANK", "TELEBIRR"],
      default: "CASH",
    },

    note: String,
  },
  { timestamps: true }
);

export default mongoose.model("Payment", paymentSchema);
