import asyncHandler from "express-async-handler";

import FinancialTransaction from "../models/financialTransaction.js";
import FinancialAccount from "../models/financialAccount.js";

/* =====================================================
   GET ALL FINANCIAL TRANSACTIONS
===================================================== */

export const getFinancialTransactions = asyncHandler(
  async (req, res) => {
    const business = req.business._id;

    const {
      account,
      transactionType,
      referenceType,
      paymentMethod,
      startDate,
      endDate,
      page = 1,
      limit = 50,
    } = req.query;

    const filter = {
      business,
    };

    if (account)
      filter.financialAccount = account;

    if (transactionType)
      filter.transactionType = transactionType;

    if (referenceType)
      filter.referenceType = referenceType;

    if (paymentMethod)
      filter.paymentMethod = paymentMethod;

    if (startDate || endDate) {
      filter.transactionDate = {};

      if (startDate)
        filter.transactionDate.$gte =
          new Date(startDate);

      if (endDate)
        filter.transactionDate.$lte =
          new Date(endDate);
    }

    const skip =
      (Number(page) - 1) * Number(limit);

    const transactions =
      await FinancialTransaction.find(filter)
        .populate(
          "financialAccount",
          "accountName accountType"
        )
        .sort({
          transactionDate: -1,
          createdAt: -1,
        })
        .skip(skip)
        .limit(Number(limit));

    const total =
      await FinancialTransaction.countDocuments(
        filter
      );

    res.json({
      success: true,
      total,
      page: Number(page),
      pages: Math.ceil(
        total / Number(limit)
      ),
      transactions,
    });
  }
);

/* =====================================================
   GET SINGLE TRANSACTION
===================================================== */

export const getFinancialTransaction =
  asyncHandler(async (req, res) => {
    const transaction =
      await FinancialTransaction.findOne({
        _id: req.params.id,
        business: req.business._id,
      }).populate(
        "financialAccount",
        "accountName accountType"
      );

    if (!transaction) {
      return res.status(404).json({
        success: false,
        message:
          "Transaction not found.",
      });
    }

    res.json({
      success: true,
      transaction,
    });
  });

/* =====================================================
   ACCOUNT STATEMENT
===================================================== */

export const getAccountStatement =
  asyncHandler(async (req, res) => {
    const business = req.business._id;

    const account =
      await FinancialAccount.findOne({
        _id: req.params.id,
        business,
      });

    if (!account) {
      return res.status(404).json({
        success: false,
        message:
          "Account not found.",
      });
    }

    const transactions =
      await FinancialTransaction.find({
        business,
        financialAccount:
          account._id,
      }).sort({
        transactionDate: 1,
        createdAt: 1,
      });

    res.json({
      success: true,
      account,
      transactions,
    });
  });

/* =====================================================
   CASHBOOK
===================================================== */

export const getCashBook =
  asyncHandler(async (req, res) => {
    const business = req.business._id;

    const cashAccounts =
      await FinancialAccount.find({
        business,
        accountType: "CASH",
        isActive: true,
      });

    const ids = cashAccounts.map(
      (a) => a._id
    );

    const transactions =
      await FinancialTransaction.find({
        business,
        financialAccount: {
          $in: ids,
        },
      })
        .populate(
          "financialAccount",
          "accountName"
        )
        .sort({
          transactionDate: -1,
        });

    res.json({
      success: true,
      transactions,
    });
  });

/* =====================================================
   BANK BOOK
===================================================== */

export const getBankBook =
  asyncHandler(async (req, res) => {
    const business = req.business._id;

    const accounts =
      await FinancialAccount.find({
        business,
        accountType: "BANK",
        isActive: true,
      });

    const ids = accounts.map(
      (a) => a._id
    );

    const transactions =
      await FinancialTransaction.find({
        business,
        financialAccount: {
          $in: ids,
        },
      })
        .populate(
          "financialAccount",
          "accountName"
        )
        .sort({
          transactionDate: -1,
        });

    res.json({
      success: true,
      transactions,
    });
  });

/* =====================================================
   MOBILE MONEY BOOK
===================================================== */

export const getMobileMoneyBook =
  asyncHandler(async (req, res) => {
    const business = req.business._id;

    const accounts =
      await FinancialAccount.find({
        business,
        accountType: "MOBILE",
        isActive: true,
      });

    const ids = accounts.map(
      (a) => a._id
    );

    const transactions =
      await FinancialTransaction.find({
        business,
        financialAccount: {
          $in: ids,
        },
      })
        .populate(
          "financialAccount",
          "accountName"
        )
        .sort({
          transactionDate: -1,
        });

    res.json({
      success: true,
      transactions,
    });
  });

/* =====================================================
   FINANCE SUMMARY
===================================================== */

export const getFinanceSummary =
  asyncHandler(async (req, res) => {
    const business = req.business._id;

    const accounts =
      await FinancialAccount.find({
        business,
        isActive: true,
      });

    let totalCash = 0;
    let totalBank = 0;
    let totalMobile = 0;
    let totalPOS = 0;
    let totalOther = 0;

    accounts.forEach((a) => {
      switch (a.accountType) {
        case "CASH":
          totalCash +=
            a.currentBalance;
          break;

        case "BANK":
          totalBank +=
            a.currentBalance;
          break;

        case "MOBILE":
          totalMobile +=
            a.currentBalance;
          break;

        case "POS":
          totalPOS +=
            a.currentBalance;
          break;

        default:
          totalOther +=
            a.currentBalance;
      }
    });

    res.json({
      success: true,

      cash: totalCash,

      bank: totalBank,

      mobile: totalMobile,

      pos: totalPOS,

      other: totalOther,

      total:
        totalCash +
        totalBank +
        totalMobile +
        totalPOS +
        totalOther,
    });
  });