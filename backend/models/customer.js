// models/customer.js
import mongoose from "mongoose";

const customerSchema = new mongoose.Schema(
  {
    business: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Business",
      required: true,
      index: true,
    },

    name: {
      type: String,
      required: true,
    },

    phone: String,
    address: String,

    balance: {
      type: Number,
      default: 0, // money customer owes business
    },
  },
  { timestamps: true }
);

/**
 * ✅ Prevent OverwriteModelError
 */
const Customer =
  mongoose.models.Customer || mongoose.model("Customer", customerSchema);

export default Customer;
