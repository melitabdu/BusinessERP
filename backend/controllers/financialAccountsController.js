import asyncHandler from "express-async-handler";
import FinancialAccount from "../models/financialAccount.js";

/* =====================================================
   CREATE ACCOUNT
===================================================== */

export const createFinancialAccount = asyncHandler(async (req, res) => {
  const business = req.business._id;

  const {
    accountName,
    accountType,
    openingBalance = 0,
    accountNumber,
    bankName,
    branchName,
    currency = "ETB",
    description,
    isDefault = false,
  } = req.body;

  if (!accountName || !accountType) {
    return res.status(400).json({
      success: false,
      message: "Account name and account type are required.",
    });
  }

  const exists = await FinancialAccount.findOne({
    business,
    accountName,
  });

  if (exists) {
    return res.status(400).json({
      success: false,
      message: "Account already exists.",
    });
  }

  if (isDefault) {
    await FinancialAccount.updateMany(
      { business },
      { isDefault: false }
    );
  }

  const account = await FinancialAccount.create({
    business,
    accountName,
    accountType,
    openingBalance,
    currentBalance: openingBalance,
    accountNumber,
    bankName,
    branchName,
    currency,
    description,
    isDefault,
  });

  res.status(201).json({
    success: true,
    account,
  });
});

/* =====================================================
   GET ALL ACCOUNTS
===================================================== */

export const getFinancialAccounts = asyncHandler(async (req, res) => {
  const business = req.business._id;

  const accounts = await FinancialAccount.find({
    business,
    isActive: true,
  }).sort({
    accountType: 1,
    accountName: 1,
  });

  res.json({
    success: true,
    accounts,
  });
});

/* =====================================================
   GET ONE ACCOUNT
===================================================== */

export const getFinancialAccount = asyncHandler(async (req, res) => {
  const account = await FinancialAccount.findOne({
    _id: req.params.id,
    business: req.business._id,
  });

  if (!account) {
    return res.status(404).json({
      success: false,
      message: "Account not found.",
    });
  }

  res.json({
    success: true,
    account,
  });
});

/* =====================================================
   UPDATE ACCOUNT
===================================================== */

export const updateFinancialAccount = asyncHandler(async (req, res) => {
  const business = req.business._id;

  const account = await FinancialAccount.findOne({
    _id: req.params.id,
    business,
  });

  if (!account) {
    return res.status(404).json({
      success: false,
      message: "Account not found.",
    });
  }

  const {
    accountName,
    accountType,
    accountNumber,
    bankName,
    branchName,
    currency,
    description,
    isDefault,
    isActive,
  } = req.body;

  if (accountName !== undefined)
    account.accountName = accountName;

  if (accountType !== undefined)
    account.accountType = accountType;

  if (accountNumber !== undefined)
    account.accountNumber = accountNumber;

  if (bankName !== undefined)
    account.bankName = bankName;

  if (branchName !== undefined)
    account.branchName = branchName;

  if (currency !== undefined)
    account.currency = currency;

  if (description !== undefined)
    account.description = description;

  if (isActive !== undefined)
    account.isActive = isActive;

  if (isDefault) {
    await FinancialAccount.updateMany(
      { business },
      { isDefault: false }
    );

    account.isDefault = true;
  }

  await account.save();

  res.json({
    success: true,
    account,
  });
});

/* =====================================================
   DELETE (DEACTIVATE)
===================================================== */

export const deleteFinancialAccount = asyncHandler(async (req, res) => {
  const account = await FinancialAccount.findOne({
    _id: req.params.id,
    business: req.business._id,
  });

  if (!account) {
    return res.status(404).json({
      success: false,
      message: "Account not found.",
    });
  }

  account.isActive = false;

  await account.save();

  res.json({
    success: true,
    message: "Account deactivated successfully.",
  });
});

/* =====================================================
   GET DEFAULT ACCOUNT
===================================================== */

export const getDefaultFinancialAccount = asyncHandler(async (req, res) => {
  const account = await FinancialAccount.findOne({
    business: req.business._id,
    isDefault: true,
    isActive: true,
  });

  res.json({
    success: true,
    account,
  });
});