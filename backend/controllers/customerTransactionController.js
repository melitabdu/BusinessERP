import asyncHandler from "express-async-handler";
import CustomerTransaction from "../models/customerTransaction.js";

/* ==========================================
   ALL CUSTOMER TRANSACTIONS
========================================== */
export const getCustomerTransactions = asyncHandler(
  async (req, res) => {
    const transactions = await CustomerTransaction.find({
      business: req.business._id,
    })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });
  }
);

/* ==========================================
   OUTSTANDING (UNPAID + PARTIAL)
========================================== */
export const getCustomerOutstanding = asyncHandler(
  async (req, res) => {
    const transactions = await CustomerTransaction.find({
      business: req.business._id,
      remainingBalance: { $gt: 0 },
    })
      .sort({ createdAt: -1 })
      .lean();

    res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });
  }
);

/* ==========================================
   CUSTOMER HISTORY
========================================== */
export const getCustomerTransactionsByCustomer =
  asyncHandler(async (req, res) => {
    const transactions =
      await CustomerTransaction.find({
        business: req.business._id,
        customerId: req.params.customerId,
      })
        .sort({ createdAt: -1 })
        .lean();

    res.status(200).json({
      success: true,
      count: transactions.length,
      transactions,
    });
  });

/* ==========================================
   SINGLE TRANSACTION
========================================== */
export const getCustomerTransactionById =
  asyncHandler(async (req, res) => {
    const transaction =
      await CustomerTransaction.findOne({
        _id: req.params.id,
        business: req.business._id,
      }).lean();

    if (!transaction) {
      res.status(404);
      throw new Error("Transaction not found");
    }

    res.status(200).json({
      success: true,
      transaction,
    });
  });