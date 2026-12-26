import express from "express";
import {
  createFinancialAccount,
  getFinancialAccounts,
  getFinancialAccount,
  updateFinancialAccount,
  deleteFinancialAccount,
  getDefaultFinancialAccount,
} from "../controllers/financialAccountsController.js";

import { protectBusiness } from "../middleware/businessAuthMiddleware.js";

const router = express.Router();

router.use(protectBusiness);

router.post("/", createFinancialAccount);

router.get("/", getFinancialAccounts);

router.get("/default", getDefaultFinancialAccount);

router.get("/:id", getFinancialAccount);

router.put("/:id", updateFinancialAccount);

router.delete("/:id", deleteFinancialAccount);

export default router;