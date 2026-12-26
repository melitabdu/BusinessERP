import mongoose from "mongoose";

const supplierSchema = new mongoose.Schema(
  {
    // ✅ FIXED: use business (same as Purchase, Stock, Sale)
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
    },

    name: {
      type: String,
      required: true,
      trim: true,
    },

    phone: {
      type: String,
      default: "",
    },

    address: {
      type: String,
      default: "",
    },

    // Money you owe supplier
    balance: {
      type: Number,
      default: 0,
      min: 0,
    },
  },
  { timestamps: true }
);

export default mongoose.model("Supplier", supplierSchema);
