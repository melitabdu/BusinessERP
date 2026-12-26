import express from "express";

import {
  getCustomerTransactions,
  getCustomerTransactionsByCustomer,
  getCustomerOutstanding,
  getCustomerTransactionById,
} from "../controllers/customerTransactionController.js";

import { protectBusiness } from "../middleware/businessAuthMiddleware.js";

const router = express.Router();

router.use(protectBusiness);

/* ==========================================
   CUSTOMER TRANSACTIONS
========================================== */

// All customer invoices
router.get(
  "/",
  getCustomerTransactions
);

// Only unpaid invoices
router.get(
  "/outstanding",
  getCustomerOutstanding
);

// Customer history
router.get(
  "/customer/:customerId",
  getCustomerTransactionsByCustomer
);

// Single invoice
router.get(
  "/:id",
  getCustomerTransactionById
);

export default router;