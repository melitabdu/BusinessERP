// scripts/migrateBusinessField.js
import dotenv from "dotenv";
import connectDB from "../config/db.js";

import Sale from "../models/sales.js";
import Purchase from "../models/purchase.js";
import Supplier from "../models/supplier.js";
import Customer from "../models/customer.js";

dotenv.config();

const migrate = async () => {
  try {
    await connectDB();
    console.log("🚀 DB connected. Starting migration...");

    const migrateCollection = async (Model, name) => {
      const result = await Model.updateMany(
        { business: { $exists: false }, businessId: { $exists: true } },
        [{ $set: { business: "$businessId" } }],
        { runValidators: false }
      );
      console.log(`✅ ${name} migrated: ${result.modifiedCount}`);
    };

    await migrateCollection(Sale, "Sales");
    await migrateCollection(Purchase, "Purchases");
    await migrateCollection(Supplier, "Suppliers");
    await migrateCollection(Customer, "Customers");

    console.log("🎉 ALL migrations completed successfully");
    process.exit(0);
  } catch (error) {
    console.error("❌ Migration failed:", error);
    process.exit(1);
  }
};

migrate();