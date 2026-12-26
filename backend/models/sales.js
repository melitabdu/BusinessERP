import mongoose from "mongoose";

/* ---------- EXTRA COSTS ---------- */
const saleCostSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
    },

    amount: {
      type: Number,
      required: true,
      default: 0,
    },

    remark: String,
  },
  { _id: false }
);

/* ---------- SALE ITEMS ---------- */
const saleItemSchema = new mongoose.Schema(
  {
    stockId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Stock",
      required: true,
    },

    product: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },

    batchId: {
      type: mongoose.Schema.Types.ObjectId,
      required: true,
    },

    productName: {
      type: String,
      required: true,
    },

    quantity: {
      type: Number,
      required: true,
      min: 1,
    },

    sellPrice: {
      type: Number,
      required: true,
    },

    unitCost: {
      type: Number,
      required: true,
    },

    lineRevenue: {
      type: Number,
      default: 0,
    },

    lineCost: {
      type: Number,
      default: 0,
    },

    profit: {
      type: Number,
      default: 0,
    },
  },
  { _id: false }
);

/* ---------- SALE ---------- */
const saleSchema = new mongoose.Schema(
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
    },

    customerName: String,

    items: {
      type: [saleItemSchema],
      default: [],
    },
    saleNumber: {
  type: String,
  required: true,
},

    costs: {
      type: [saleCostSchema],
      default: [],
    },

    totalAmount: {
      type: Number,
      default: 0,
    },

    totalRevenue: {
      type: Number,
      default: 0,
    },

    totalPurchaseCost: {
      type: Number,
      default: 0,
    },

    totalExtraCost: {
      type: Number,
      default: 0,
    },

    totalProfit: {
      type: Number,
      default: 0,
    },

    paidAmount: {
      type: Number,
      default: 0,
    },

    balance: {
      type: Number,
      default: 0,
    },
    status: {
  type: String,
  enum: [
    "UNPAID",
    "PARTIALLY_PAID",
    "PAID",
  ],
  default: "UNPAID",
},

    paymentMethod: {
      type: String,
      enum: ["cash", "bank", "mobile"],
      default: "cash",
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model(
  "Sale",
  saleSchema
);
saleSchema.pre("save", function (next) {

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