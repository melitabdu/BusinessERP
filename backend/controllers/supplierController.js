import asyncHandler from "express-async-handler";
import mongoose from "mongoose";
import Supplier from "../models/supplier.js";
import Transaction from "../models/transaction.js";
import SupplierTransaction from "../models/supplierTransaction.js";

/* ======================================
   CREATE SUPPLIER
====================================== */
export const createSupplier = asyncHandler(async (req, res) => {
  const business = req.business._id;
  const { name, phone, address } = req.body;

  if (!name?.trim()) throw new Error("Supplier name is required");

  const existing = await Supplier.findOne({ business, name: name.trim() });
  if (existing) throw new Error("Supplier already exists");

  const supplier = await Supplier.create({
    business,
    name: name.trim(),
    phone: phone || "",
    address: address || "",
    balance: 0,
  });

  res.status(201).json(supplier);
});

/* ======================================
   GET ALL SUPPLIERS
====================================== */
export const getSuppliers = asyncHandler(async (req, res) => {
  const suppliers = await Supplier.find({
    business: req.business._id,
  }).sort({ createdAt: -1 });

  res.json(suppliers);
});

/* ======================================
   CREATE SUPPLIER DEBT (INVOICE)
====================================== */
export const createSupplierDebt = asyncHandler(async (req, res) => {
  const business = req.business._id;
  const { supplierId, itemPurchased, quantity, totalCost, amountPaid } = req.body;

  if (!mongoose.Types.ObjectId.isValid(supplierId))
    throw new Error("Invalid supplier ID");

  const supplier = await Supplier.findOne({ _id: supplierId, business });
  if (!supplier) throw new Error("Supplier not found");

  const total = Number(totalCost);
  const paid = Number(amountPaid || 0);

  if (!total || total <= 0) throw new Error("Invalid total cost");

  const remainingBalance = total - paid;

  const debt = await SupplierTransaction.create({
    business,
    supplierId,
    supplierName: supplier.name,
    phone: supplier.phone,
    itemPurchased,
    quantity,
    totalCost: total,
    amountPaid: paid,
    remainingBalance,
    status: remainingBalance === 0 ? "paid" : "partial",
  });

  supplier.balance += remainingBalance;
  await supplier.save();

  res.status(201).json(debt);
});

/* ======================================
   GET SUPPLIER UNPAID DEBTS
====================================== */
export const getSupplierDebts = asyncHandler(async (req, res) => {
  const debts = await SupplierTransaction.find({
    business: req.business._id,
    remainingBalance: { $gt: 0 },
  }).sort({ createdAt: -1 });

  res.json(debts);
});

/* ======================================
   PAY SUPPLIER (INVOICE BASED)
====================================== */
export const paySupplier = asyncHandler(async (req, res) => {
const { supplierId, amount, note } = req.body;

const business = req.business._id;

if (!mongoose.Types.ObjectId.isValid(supplierId))
throw new Error("Invalid supplier ID");

const payment = Number(amount);

if (!payment || payment <= 0)
throw new Error("Invalid payment amount");

const supplier = await Supplier.findOne({
_id: supplierId,
business,
});

if (!supplier)
throw new Error("Supplier not found");

if (payment > supplier.balance)
throw new Error(
"Payment exceeds supplier balance"
);

const balanceBefore = supplier.balance;

supplier.balance -= payment;

await supplier.save();

await Transaction.create({
  business,
  type: "SUPPLIER_PAYMENT",
  partyName: supplier.name,
  partyId: supplier._id,
  amount: payment,
  balanceBefore,
  balanceAfter: supplier.balance,
  note: note || "Supplier payment",
});
res.json({
message: "Payment successful",


balance: supplier.balance,

});
});
