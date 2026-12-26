
import asyncHandler from "express-async-handler";
import mongoose from "mongoose";

import Payment from "../models/payment.js";
import PurchaseInvoice from "../models/purchaseInvoice.js";
import Supplier from "../models/supplier.js";
import SupplierLedger from "../models/supplierLedger.js";

import {
  recordFinancialTransaction,
} from "../services/finincialServoce.js";


/* ==========================================
   CREATE PURCHASE PAYMENT
========================================== */

export const createPurchasePayment = asyncHandler(
  async (req, res) => {
    const session = await mongoose.startSession();

    try {
      session.startTransaction();

      const businessId = req.business._id;
      const purchaseId = req.params.id;

      const {
        amount,
        method = "CASH",
        referenceNo = "",
        financialAccount,
        note = "",
      } = req.body;

      // Validate amount
      const paymentAmount = Number(amount);

      if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
        throw new Error("Invalid payment amount");
      }

      if (!financialAccount) {
        throw new Error("Financial account is required");
      }

      // =====================================
      // NORMALIZE PAYMENT METHOD
      // =====================================

      const methodMap = {
        CASH: "CASH",
        BANK: "BANK",
        BANK_TRANSFER: "BANK",
        TELEBIRR: "MOBILE",
        MOBILE: "MOBILE",
        POS: "POS",
        CREDIT_CARD: "POS",
        CHEQUE: "CHEQUE",
      };

      const paymentMethod = methodMap[method];

      if (!paymentMethod) {
        throw new Error("Invalid payment method");
      }

      // =====================================
      // FIND PURCHASE
      // =====================================

      const purchase = await PurchaseInvoice.findOne({
        _id: purchaseId,
        business: businessId,
      }).session(session);

      if (!purchase) {
        throw new Error("Purchase not found");
      }

      const totalAmount = Number(purchase.totalAmount || 0);
      const previousPaid = Number(purchase.paidAmount || 0);

      const currentBalance = totalAmount - previousPaid;

      if (currentBalance <= 0) {
        throw new Error("Invoice already paid");
      }

      if (paymentAmount > currentBalance) {
        throw new Error("Payment exceeds purchase balance");
      }

      // =====================================
      // FIND SUPPLIER
      // =====================================

      const supplier = await Supplier.findOne({
        _id: purchase.supplier,
        business: businessId,
      }).session(session);

      if (!supplier) {
        throw new Error("Supplier not found");
      }

      // =====================================
      // CREATE PAYMENT
      // =====================================

      const [payment] = await Payment.create(
        [
          {
            businessId,

            partyType: "SUPPLIER",
            partyId: supplier._id,
            partyName: supplier.name,

            purchaseInvoice: purchase._id,
            invoiceNumber: purchase.invoiceNumber,

            financialAccount,

            amount: paymentAmount,
            paymentMethod,

            referenceNo,
            note,
          },
        ],
        { session }
      );

      // =====================================
      // UPDATE PURCHASE INVOICE
      // =====================================

      purchase.paidAmount = previousPaid + paymentAmount;

      purchase.balance =
        totalAmount - purchase.paidAmount;

      purchase.status =
        purchase.balance <= 0
          ? "PAID"
          : "PARTIALLY_PAID";

      await purchase.save({ session });

      // =====================================
      // UPDATE SUPPLIER BALANCE
      // =====================================

      supplier.balance = Math.max(
        0,
        Number(supplier.balance || 0) - paymentAmount
      );

      await supplier.save({ session });

      // =====================================
      // UPDATE FINANCIAL ACCOUNT
      // =====================================

      const financialTransaction =
        await recordFinancialTransaction({
          business: businessId,

          financialAccount,

          transactionType: "EXPENSE",

          referenceType: "PURCHASE_PAYMENT",

          referenceId: payment._id,

          amount: paymentAmount,

          paymentMethod,

          description:
            `Purchase Payment ${purchase.invoiceNumber}`,

          partyType: "SUPPLIER",

          partyId: supplier._id,

          createdBy: req.business._id,

          session,
        });

      // =====================================
      // SUPPLIER LEDGER
      // =====================================

      await SupplierLedger.create(
        [
          {
            businessId,

            supplier: supplier._id,

            type: "PAYMENT",

            debit: 0,
            credit: paymentAmount,

            balanceAfter: supplier.balance,

            referenceType: "PURCHASE_PAYMENT",

            referenceId: payment._id,

            paymentId: payment._id,

            financialTransaction:
              financialTransaction._id,

            note:
              note ||
              `Payment for ${purchase.invoiceNumber}`,
          },
        ],
        { session }
      );

      // =====================================
      // COMMIT TRANSACTION
      // =====================================

      await session.commitTransaction();

      return res.status(200).json({
        message: "Payment saved successfully",

        payment,

        purchase: {
          invoiceNumber: purchase.invoiceNumber,
          totalAmount: purchase.totalAmount,
          paidAmount: purchase.paidAmount,
          balance: purchase.balance,
          status: purchase.status,
        },

        supplierBalance: supplier.balance,
      });

    } catch (err) {

      if (session.inTransaction()) {
        await session.abortTransaction();
      }

      console.error(
        "PURCHASE PAYMENT ERROR:",
        err
      );

      return res.status(400).json({
        message: err.message || "Purchase payment failed",
      });

    } finally {
      await session.endSession();
    }
  }
);


/* ==========================================
   GET PURCHASE PAYMENTS
========================================== */

export const getPurchasePayments = asyncHandler(
  async (req, res) => {

    const payments = await Payment.find({
      businessId: req.business._id,
      purchaseInvoice: req.params.id,
    })
      .sort({ paymentDate: -1 });

    res.json(payments);
  }
);
