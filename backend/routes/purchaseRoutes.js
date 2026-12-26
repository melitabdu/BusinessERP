import express from "express";

import {
  createPurchase,
  getPurchases,
  getPurchaseById,
  
} from "../controllers/purchaseController.js";

import {
  createPurchasePayment,
  getPurchasePayments,
} from "../controllers/purchasePaymentController.js";

import { protectBusiness } from "../middleware/businessAuthMiddleware.js";

const router = express.Router();

/* ==========================================
   PURCHASES
========================================== */

// Create Purchase
router.post(
  "/",
  protectBusiness,
  createPurchase
);

// Get All Purchases
router.get(
  "/",
  protectBusiness,
  getPurchases
);

// Get Purchase Details
router.get(
  "/:id",
  protectBusiness,
  getPurchaseById
);

// Cancel Purchase
router.put(
  "/:id/cancel",
  protectBusiness,
  
);

/* ==========================================
   PURCHASE PAYMENTS
========================================== */

// Add Payment
router.post(
  "/:id/payments",
  protectBusiness,
  createPurchasePayment
);

// Get Payment History
router.get(
  "/:id/payments",
  protectBusiness,
  getPurchasePayments
);

export default router;