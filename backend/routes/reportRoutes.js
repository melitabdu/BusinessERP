import express from "express";
import { protectBusiness } from "../middleware/businessAuthMiddleware.js";
import {
  getPurchaseReport,
  getSalesReport,
  profitReport,
  itemProfitReport,
  generateReportPDF,
} from "../controllers/reportController.js";

const router = express.Router();

router.get("/purchases", protectBusiness, getPurchaseReport);
router.get("/sales", protectBusiness, getSalesReport);
router.get("/profit", protectBusiness, profitReport);
router.get("/item-profit", protectBusiness, itemProfitReport);
router.get("/pdf", protectBusiness, generateReportPDF);

export default router;
