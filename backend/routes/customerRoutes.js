import express from "express";
import {
createCustomer,
getCustomers,
getCustomerById,
updateCustomer,
deleteCustomer,
} from "../controllers/customerController.js";

import { protectBusiness } from "../middleware/businessAuthMiddleware.js";

const router = express.Router();

router.use(protectBusiness);

/* ======================================
MONEY ROUTES
====================================== */




/* ======================================
CUSTOMER CRUD
====================================== */

router.post("/", createCustomer);

router.get("/", getCustomers);

router.get("/:id", getCustomerById);

router.put("/:id", updateCustomer);

router.delete("/:id", deleteCustomer);

export default router;
