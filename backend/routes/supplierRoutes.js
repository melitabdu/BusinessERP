import express from "express";
import {
  createSupplier,
  getSuppliers,
  createSupplierDebt,
  paySupplier,
  getSupplierDebts,   // ✅ NEW
} from "../controllers/supplierController.js";
import { protectBusiness } from "../middleware/businessAuthMiddleware.js";

const router = express.Router();
router.use(protectBusiness);

// Supplier CRUD
router.post("/", createSupplier);
router.get("/", getSuppliers);

// Supplier accounting
router.post("/debt", createSupplierDebt);   // create invoice
router.get("/debts", getSupplierDebts);     // list unpaid invoices
router.post("/pay", paySupplier);           // pay invoice

export default router;
