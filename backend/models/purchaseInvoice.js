import mongoose from "mongoose";

const purchaseInvoiceSchema = new mongoose.Schema(
  {
    business: {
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

    invoiceNumber: {
      type: String,
      required: true,
      unique: true,
      trim: true,
    },

    supplierInvoiceNo: {
      type: String,
      trim: true,
    },

    invoiceDate: {
      type: Date,
      default: Date.now,
    },

    dueDate: Date,

    subtotal: {
      type: Number,
      default: 0,
    },

    additionalCosts: {
      type: Number,
      default: 0,
    },

    totalAmount: {
      type: Number,
      required: true,
      min: 0,
    },

    paidAmount: {
      type: Number,
      default: 0,
      min: 0,
    },

    balance: {
      type: Number,
      default: 0,
    },

    remark: {
      type: String,
      trim: true,
    },

    status: {
      type: String,
      enum: [
        "DRAFT",
        "UNPAID",
        "PARTIALLY_PAID",
        "PAID",
        "RETURNED",
        "CANCELLED",
      ],
      default: "UNPAID",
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

purchaseInvoiceSchema.pre("save", function (next) {
  this.balance = this.totalAmount - this.paidAmount;

  if (this.balance <= 0) {
    this.status = "PAID";
  } else if (this.paidAmount > 0) {
    this.status = "PARTIALLY_PAID";
  } else {
    this.status = "UNPAID";
  }

  next();
});

export default mongoose.model(
  "PurchaseInvoice",
  purchaseInvoiceSchema
);