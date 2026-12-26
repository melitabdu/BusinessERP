import express from "express";
import { protectBusiness } from "../middleware/businessAuthMiddleware.js";
import { getStockBatches } from "../controllers/stockController.js";

const router = express.Router();

router.get("/", protectBusiness, getStockBatches);

export default router;