import mongoose from "mongoose";
import dotenv from "dotenv";

import Sale from "./models/sales.js";
import Purchase from "./models/purchase.js";
import Stock from "./models/stock.js";
import Customer from "./models/customer.js";
import Supplier from "./models/supplier.js";

/* ================= LOAD ENV ================= */
dotenv.config();

/* ================= MONGO URI ================= */
const MONGO_URI = process.env.MONGO_URI;

if (!MONGO_URI) {
  console.error("❌ MONGO_URI is not defined in environment variables");
  process.exit(1);
}

/* ================= RESET SCRIPT ================= */
const resetData = async () => {
  try {
    await mongoose.connect(MONGO_URI);
    console.log("✅ MongoDB connected (ENV)");

    const results = await Promise.all([
      Sale.deleteMany({}),
      Purchase.deleteMany({}),
      Stock.deleteMany({}),
      Customer.deleteMany({}),
      Supplier.deleteMany({}),
    ]);

    console.log("🧾 Sales deleted:", results[0].deletedCount);
    console.log("📦 Purchases deleted:", results[1].deletedCount);
    console.log("📊 Stock deleted:", results[2].deletedCount);
    console.log("👤 Customers deleted:", results[3].deletedCount);
    console.log("🏭 Suppliers deleted:", results[4].deletedCount);

    console.log("🔥 ALL BUSINESS DATA RESET SUCCESSFULLY");
    process.exit(0);
  } catch (error) {
    console.error("❌ RESET FAILED:", error.message);
    process.exit(1);
  }
};

resetData();
