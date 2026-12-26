import express from "express";
import { getTransactions } from "../controllers/transactionController.js";
import { protectBusiness } from "../middleware/businessAuthMiddleware.js";

const router = express.Router();

router.get(
  "/",
  protectBusiness,
  getTransactions
);

export default router;