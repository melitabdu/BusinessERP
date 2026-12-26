
import asyncHandler from "express-async-handler";
import mongoose from "mongoose";

import Payment from "../models/payment.js";
import Sale from "../models/sales.js";
import Customer from "../models/customer.js";
import CustomerLedger from "../models/customerLedger.js";
import CustomerTransaction from "../models/customerTransaction.js";
import FinancialAccount from "../models/financialAccount.js";
import FinancialTransaction from "../models/financialTransaction.js";

// ==========================================
// RECEIVE PAYMENT FOR AN EXISTING SALE
// ==========================================

export const createSalePayment = asyncHandler(async (req, res) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const businessId = req.business._id;
    const saleId = req.params.id;

    const {
      amount,
      note = "",
      financialAccount: accountId,
      paymentMethod,
      referenceNo = "",
    } = req.body;

    // ==========================================
    // 1. VALIDATION
    // ==========================================

    const paymentAmount = Number(amount);

    if (!Number.isFinite(paymentAmount) || paymentAmount <= 0) {
      throw new Error("Please enter a valid payment amount.");
    }

    if (!mongoose.Types.ObjectId.isValid(saleId)) {
      throw new Error("Invalid sale ID.");
    }

    if (
      !accountId ||
      !mongoose.Types.ObjectId.isValid(accountId)
    ) {
      throw new Error("Please select a valid financial account.");
    }

    // ==========================================
    // 2. FIND SALE
    // ==========================================

    const sale = await Sale.findOne({
      _id: saleId,
      business: businessId,
    }).session(session);

    if (!sale) {
      throw new Error("Sale not found.");
    }

    // ==========================================
    // 3. FIND CUSTOMER
    // ==========================================

    const customer = await Customer.findOne({
      _id: sale.customerId,
      business: businessId,
    }).session(session);

    if (!customer) {
      throw new Error("Customer not found.");
    }

    // ==========================================
    // 4. CHECK OUTSTANDING BALANCE
    // ==========================================

    const outstandingBalance =
      Number(sale.totalAmount) -
      Number(sale.paidAmount || 0);

    if (outstandingBalance <= 0) {
      throw new Error("This sale has already been fully paid.");
    }

    if (paymentAmount > outstandingBalance) {
      throw new Error(
        `Payment cannot exceed the outstanding balance of ${outstandingBalance}.`
      );
    }

    // ==========================================
    // 5. FIND FINANCIAL ACCOUNT
    // ==========================================

    const account = await FinancialAccount.findOne({
      _id: accountId,
      business: businessId,
      isActive: true,
    }).session(session);

    if (!account) {
      throw new Error(
        "Selected financial account was not found or is inactive."
      );
    }

    // ==========================================
    // 6. PAYMENT METHOD MAPPING
    // ==========================================

    const accountMethod = {
      CASH: "CASH",
      BANK: "BANK",
      MOBILE: "MOBILE",
      POS: "POS",
    };

    const selectedPaymentMethod = String(
      paymentMethod || accountMethod[account.accountType] || ""
    ).toUpperCase();

    const allowedPaymentMethods = [
      "CASH",
      "BANK",
      "MOBILE",
      "POS",
      "CHEQUE",
    ];

    if (!allowedPaymentMethods.includes(selectedPaymentMethod)) {
      throw new Error("Invalid payment method.");
    }

    // FinancialTransaction schema payment methods
    const financialPaymentMethod = {
      CASH: "CASH",
      BANK: "BANK_TRANSFER",
      MOBILE: "TELEBIRR",
      POS: "POS",
      CHEQUE: "CHEQUE",
    }[selectedPaymentMethod];

    // Sale schema payment methods
    const salePaymentMethod = {
      CASH: "cash",
      BANK: "bank",
      MOBILE: "mobile",
      POS: "mobile",
      CHEQUE: "bank",
    }[selectedPaymentMethod];

    // ==========================================
    // 7. CREATE PAYMENT RECORD
    // ==========================================

    const [payment] = await Payment.create(
      [
        {
          businessId,
          partyType: "CUSTOMER",
          partyId: customer._id,
          partyName: customer.name,
          saleInvoice: sale._id,
          invoiceNumber: sale.saleNumber || "",
          amount: paymentAmount,
          paymentMethod: selectedPaymentMethod,
          financialAccount: account._id,
          referenceNo,
          note,
        },
      ],
      { session }
    );

    if (!payment) {
      throw new Error("Unable to create payment record.");
    }

    // ==========================================
    // 8. UPDATE FINANCIAL ACCOUNT
    // ==========================================

    const updatedAccount = await FinancialAccount.findOneAndUpdate(
      {
        _id: account._id,
        business: businessId,
        isActive: true,
      },
      {
        $inc: {
          currentBalance: paymentAmount,
        },
      },
      {
        new: true,
        session,
        runValidators: true,
      }
    );

    if (!updatedAccount) {
      throw new Error("Failed to update financial account balance.");
    }

    const balanceAfter = Number(updatedAccount.currentBalance);
    const balanceBefore = balanceAfter - paymentAmount;

    // ==========================================
    // 9. CREATE FINANCIAL TRANSACTION
    // ==========================================

    const [financialTransaction] = await FinancialTransaction.create(
      [
        {
          business: businessId,

          financialAccount: updatedAccount._id,

          transactionType: "INCOME",

          referenceType: "SALE_PAYMENT",

          referenceId: sale._id,

          amount: paymentAmount,

          balanceBefore,

          balanceAfter,

          description: `Payment received for sale ${sale.saleNumber || ""}`,

          paymentMethod: financialPaymentMethod,

          referenceNo,

          partyType: "CUSTOMER",

          partyId: customer._id,

          partyName: customer.name,
        },
      ],
      { session }
    );

    if (!financialTransaction || !financialTransaction._id) {
      throw new Error(
        "Financial transaction record could not be created."
      );
    }

    // ==========================================
    // 10. UPDATE SALE
    // ==========================================

    const previousPaidAmount = Number(sale.paidAmount || 0);

    sale.paidAmount = previousPaidAmount + paymentAmount;

    sale.balance =
      Number(sale.totalAmount) - sale.paidAmount;

    sale.status =
      sale.balance <= 0
        ? "PAID"
        : sale.paidAmount > 0
          ? "PARTIALLY_PAID"
          : "UNPAID";

    if (previousPaidAmount === 0) {
      sale.paymentMethod = salePaymentMethod;
    }

    await sale.save({ session });

    // ==========================================
    // 11. UPDATE CUSTOMER BALANCE
    // ==========================================

    customer.balance = Math.max(
      0,
      Number(customer.balance || 0) - paymentAmount
    );

    await customer.save({ session });

    // ==========================================
    // 12. CUSTOMER LEDGER
    // ==========================================

    const [ledgerEntry] = await CustomerLedger.create(
      [
        {
          businessId,

          customer: customer._id,

          type: "PAYMENT",

          referenceType: "SALE_PAYMENT",

          referenceId: sale._id,

          paymentId: payment._id,

          financialTransaction: financialTransaction._id,

          debit: 0,

          credit: paymentAmount,

          balanceAfter: customer.balance,

          note: note || `Payment for sale ${sale.saleNumber || ""}`,
        },
      ],
      { session }
    );

    if (!ledgerEntry) {
      throw new Error("Customer ledger entry could not be created.");
    }

    // ==========================================
    // 13. UPDATE CUSTOMER TRANSACTION
    // ==========================================

    const customerTransaction = await CustomerTransaction.findOne({
      business: businessId,
      sale: sale._id,
      customerId: customer._id,
    }).session(session);

    if (customerTransaction) {
      customerTransaction.amountPaid = sale.paidAmount;

      customerTransaction.remainingBalance = sale.balance;

      customerTransaction.status =
        sale.balance <= 0
          ? "paid"
          : sale.paidAmount > 0
            ? "partial"
            : "unpaid";

      await customerTransaction.save({ session });
    }

    // ==========================================
    // 14. COMMIT TRANSACTION
    // ==========================================

    await session.commitTransaction();

    console.log("SALE PAYMENT SUCCESS:", {
      saleId: sale._id,
      paymentId: payment._id,
      financialTransactionId: financialTransaction._id,
      account: updatedAccount.accountName,
      amount: paymentAmount,
      balanceBefore,
      balanceAfter,
    });

    // ==========================================
    // 15. RESPONSE
    // ==========================================

    return res.status(200).json({
      success: true,

      message: "Payment received successfully.",

      payment,

      financialTransaction,

      sale,

      customerBalance: customer.balance,

      financialAccount: {
        _id: updatedAccount._id,
        accountName: updatedAccount.accountName,
        accountType: updatedAccount.accountType,
        currentBalance: updatedAccount.currentBalance,
      },
    });

  } catch (error) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    console.error("SALE PAYMENT ERROR:", error);

    return res.status(400).json({
      success: false,
      message: error.message || "Unable to process sale payment.",
    });

  } finally {
    await session.endSession();
  }
});

// ==========================================
// GET ALL PAYMENTS BELONGING TO A SALE
// ==========================================

export const getSalePayments = asyncHandler(async (req, res) => {
  const sale = await Sale.findOne({
    _id: req.params.id,
    business: req.business._id,
  });

  if (!sale) {
    return res.status(404).json({
      success: false,
      message: "Sale not found.",
    });
  }

  const payments = await Payment.find({
    businessId: req.business._id,
    saleInvoice: sale._id,
  }).sort({
    paymentDate: -1,
  });

  return res.status(200).json({
    success: true,
    payments,
  });
});
