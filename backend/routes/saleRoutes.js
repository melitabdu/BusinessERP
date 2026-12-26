import express from "express";

import {
  createSale,
  getSales,
  getSaleById,
} from "../controllers/saleController.js";

import {
  createSalePayment,
  getSalePayments,
} from "../controllers/salePaymentController.js";

import { protectBusiness } from "../middleware/businessAuthMiddleware.js";

const router = express.Router();

router.use(protectBusiness);

/* ======================================
   SALES
====================================== */

router.post("/", createSale);

router.get("/", getSales);

router.get("/:id", getSaleById);

/* ======================================
   SALE PAYMENTS
====================================== */

// Receive payment for a sale invoice
router.post("/:id/payments", createSalePayment);

// Get payment history for a sale invoice
router.get("/:id/payments", getSalePayments);

export default router;