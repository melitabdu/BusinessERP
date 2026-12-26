import mongoose from "mongoose";

const supplierTransactionSchema =
new mongoose.Schema(
{
business: {
type: mongoose.Schema.Types.ObjectId,
ref: "Business",
required: true,
index: true,
},


  supplierId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Supplier",
    required: true,
    index: true,
  },

  supplierName: {
    type: String,
    required: true,
  },

  phone: {
    type: String,
    default: "",
  },

  itemPurchased: {
    type: String,
    default: "",
  },

  quantity: {
    type: Number,
    default: 0,
  },

  totalCost: {
    type: Number,
    default: 0,
  },

  amountPaid: {
    type: Number,
    default: 0,
  },

  remainingBalance: {
    type: Number,
    default: 0,
  },

  status: {
    type: String,
    enum: [
      "unpaid",
      "partial",
      "paid",
    ],
    default: "unpaid",
  },
},
{
  timestamps: true,
}


);

const SupplierTransaction =
mongoose.models.SupplierTransaction ||
mongoose.model(
"SupplierTransaction",
supplierTransactionSchema
);

export default SupplierTransaction;
