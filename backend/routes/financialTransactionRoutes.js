import express from "express";
import {
  getFinancialTransactions,
  getFinancialTransaction,
  getAccountStatement,
  getCashBook,
  getBankBook,
  getMobileMoneyBook,
  getFinanceSummary,
} from "../controllers/finincialTransactionController.js";

import { protectBusiness } from "../middleware/businessAuthMiddleware.js";

const router = express.Router();

router.use(protectBusiness);

/* ==========================================
   Dashboard / Summary
========================================== */

router.get("/summary", getFinanceSummary);

/* ==========================================
   Books
========================================== */

router.get("/cashbook", getCashBook);

router.get("/bankbook", getBankBook);

router.get("/mobile-money-book", getMobileMoneyBook);

/* ==========================================
   Account Statement
========================================== */

router.get("/account/:id", getAccountStatement);

/* ==========================================
   Transactions
========================================== */

router.get("/", getFinancialTransactions);

router.get("/:id", getFinancialTransaction);

export default router;