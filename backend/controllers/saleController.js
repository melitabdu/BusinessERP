
import asyncHandler from "express-async-handler";
import mongoose from "mongoose";

import Sale from "../models/sales.js";
import Stock from "../models/stock.js";
import Product from "../models/product.js";
import Customer from "../models/customer.js";
import CustomerLedger from "../models/customerLedger.js";
import CustomerTransaction from "../models/customerTransaction.js";

import Payment from "../models/payment.js";
import FinancialAccount from "../models/financialAccount.js";
import FinancialTransaction from "../models/financialTransaction.js";

// ==========================================
// CREATE SALE
// ==========================================

export const createSale = asyncHandler(async (req, res) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const businessId = req.business._id;

    const {
      customerId,
      customer,
      items,
      costs = [],
      paidAmount = 0,
      paymentMethod = "cash",
      financialAccountId,
    } = req.body;

    // ==========================================
    // VALIDATION
    // ==========================================

    if (!Array.isArray(items) || items.length === 0) {
      throw new Error("No items selected");
    }

    const paid = Number(paidAmount);

    if (!Number.isFinite(paid) || paid < 0) {
      throw new Error("Invalid paid amount");
    }

    if (!["cash", "bank", "mobile"].includes(paymentMethod)) {
      throw new Error("Invalid payment method");
    }

    if (paid > 0 && !financialAccountId) {
      throw new Error(
        "Financial account is required when recording a payment"
      );
    }

    // ==========================================
    // CUSTOMER
    // ==========================================

    let customerDoc;

    if (customerId) {
      customerDoc = await Customer.findOne({
        _id: customerId,
        business: businessId,
      }).session(session);

      if (!customerDoc) {
        throw new Error("Customer not found");
      }
    } else {
      const customerName = customer?.name?.trim();

      if (!customerName) {
        throw new Error("Customer name required");
      }

      const createdCustomers = await Customer.create(
        [
          {
            business: businessId,
            name: customerName,
            phone: customer?.phone || "",
          },
        ],
        { session }
      );

      customerDoc = createdCustomers[0];
    }

    // ==========================================
    // TOTALS
    // ==========================================

    let totalRevenue = 0;
    let totalPurchaseCost = 0;

    const saleItems = [];

    // ==========================================
    // STOCK DEDUCTION
    // ==========================================

    for (const item of items) {
      if (!item.stockId || !item.batchId) {
        throw new Error("Stock and batch are required");
      }

      const qty = Number(item.quantity);
      const sellPrice = Number(item.unitSellPrice);

      if (!Number.isFinite(qty) || qty <= 0) {
        throw new Error("Invalid quantity");
      }

      if (!Number.isFinite(sellPrice) || sellPrice < 0) {
        throw new Error("Invalid selling price");
      }

      const stock = await Stock.findOne({
        _id: item.stockId,
        businessId,
      })
        .populate("product")
        .session(session);

      if (!stock) {
        throw new Error("Stock not found");
      }

      if (!stock.product) {
        throw new Error("Product not found for this stock");
      }

      const batch = stock.batches.id(item.batchId);

      if (!batch) {
        throw new Error("Batch not found");
      }

      const availableQty = Number(batch.quantityAvailable);

      if (qty > availableQty) {
        throw new Error(
          `${stock.product.name}: insufficient stock. Available: ${availableQty}`
        );
      }

      const unitCost = Number(batch.unitCost);

      if (!Number.isFinite(unitCost) || unitCost < 0) {
        throw new Error("Invalid batch unit cost");
      }

      // LINE TOTALS

      const lineCost = unitCost * qty;
      const lineRevenue = sellPrice * qty;
      const profit = lineRevenue - lineCost;

      // UPDATE BATCH

      batch.quantityAvailable -= qty;

      batch.soldQuantity =
        Number(batch.soldQuantity || 0) + qty;

      await stock.save({ session });

      // UPDATE PRODUCT STOCK

      const product = await Product.findById(
        stock.product._id
      ).session(session);

      if (!product) {
        throw new Error("Product not found");
      }

      product.currentStock =
        Number(product.currentStock || 0) - qty;

      if (product.currentStock < 0) {
        throw new Error(
          `${product.name}: product stock cannot be negative`
        );
      }

      await product.save({ session });

      // UPDATE TOTALS

      totalPurchaseCost += lineCost;
      totalRevenue += lineRevenue;

      // SALE ITEM

      saleItems.push({
        stockId: stock._id,
        batchId: batch._id,
        product: product._id,
        productName: product.name,
        quantity: qty,
        sellPrice,
        unitCost,
        lineRevenue,
        lineCost,
        profit,
      });
    }

    // ==========================================
    // EXTRA COSTS
    // ==========================================

    if (!Array.isArray(costs)) {
      throw new Error("Invalid sale costs");
    }

    const normalizedCosts = costs.map((cost) => {
      const costAmount = Number(cost.amount);

      if (
        !cost.title?.trim() ||
        !Number.isFinite(costAmount) ||
        costAmount < 0
      ) {
        throw new Error("Invalid extra cost");
      }

      return {
        title: cost.title.trim(),
        amount: costAmount,
        remark: cost.remark || "",
      };
    });

    const totalExtraCost = normalizedCosts.reduce(
      (sum, cost) => sum + cost.amount,
      0
    );

    // ==========================================
    // FINAL CALCULATIONS
    // ==========================================

    const totalProfit =
      totalRevenue -
      totalPurchaseCost -
      totalExtraCost;

    if (paid > totalRevenue) {
      throw new Error(
        "Paid amount cannot exceed the total sale amount"
      );
    }

    const balance = totalRevenue - paid;

    // ==========================================
    // CREATE SALE
    // ==========================================

    const saleNumber = `SAL-${Date.now()}`;

    const saleDocs = await Sale.create(
      [
        {
          business: businessId,

          customerId: customerDoc._id,
          customerName: customerDoc.name,

          items: saleItems,
          costs: normalizedCosts,

          totalAmount: totalRevenue,
          totalRevenue,
          totalPurchaseCost,
          totalExtraCost,
          totalProfit,

          saleNumber,

          paidAmount: paid,
          balance,

          paymentMethod,
        },
      ],
      { session }
    );

    const sale = saleDocs[0];

    // ==========================================
    // PAYMENT & FINANCIAL TRANSACTION
    // ==========================================

    let payment = null;

    if (paid > 0) {
      if (!mongoose.Types.ObjectId.isValid(financialAccountId)) {
        throw new Error("Invalid financial account ID");
      }

      const accountTypeMap = {
        cash: "CASH",
        bank: "BANK",
        mobile: "MOBILE",
      };

      const paymentMethodMap = {
        cash: "CASH",
        bank: "BANK",
        mobile: "MOBILE",
      };

      const financialMethodMap = {
        cash: "CASH",
        bank: "BANK_TRANSFER",
        mobile: "TELEBIRR",
      };

      // Get and update financial account

      const financialAccount = await FinancialAccount.findOneAndUpdate(
        {
          _id: financialAccountId,
          business: businessId,
          accountType: accountTypeMap[paymentMethod],
          isActive: true,
        },
        {
          $inc: {
            currentBalance: paid,
          },
        },
        {
          new: false,
          session,
        }
      );

      if (!financialAccount) {
        throw new Error(
          "Financial account not found, inactive, or incompatible with payment method"
        );
      }

      const balanceBefore = Number(
        financialAccount.currentBalance || 0
      );

      const balanceAfter = balanceBefore + paid;

      const paymentNumber = `PAY-${Date.now()}`;

      // CREATE PAYMENT

      const paymentDocs = await Payment.create(
        [
          {
            businessId,

            paymentNumber,

            partyType: "CUSTOMER",
            partyId: customerDoc._id,
            partyName: customerDoc.name,

            saleInvoice: sale._id,
            invoiceNumber: sale.saleNumber,

            amount: paid,
            paymentDate: new Date(),

            paymentMethod: paymentMethodMap[paymentMethod],

            financialAccount: financialAccount._id,

            note: `Payment for sale ${sale.saleNumber}`,

            status: "COMPLETED",
          },
        ],
        { session }
      );

      payment = paymentDocs[0];

      // CREATE FINANCIAL TRANSACTION

      await FinancialTransaction.create(
        [
          {
            business: businessId,

            financialAccount: financialAccount._id,

            transactionType: "INCOME",

            referenceType: "SALE_PAYMENT",
            referenceId: sale._id,

            transactionNumber: paymentNumber,

            amount: paid,

            balanceBefore,
            balanceAfter,

            description: `Customer payment for sale ${sale.saleNumber}`,

            paymentMethod: financialMethodMap[paymentMethod],

            partyType: "CUSTOMER",
            partyId: customerDoc._id,
            partyName: customerDoc.name,

            isReversed: false,
          },
        ],
        { session }
      );
    }

    // ==========================================
    // UPDATE CUSTOMER BALANCE
    // ==========================================

    customerDoc.balance =
      Number(customerDoc.balance || 0) + balance;

    await customerDoc.save({ session });

    // ==========================================
    // CUSTOMER LEDGER
    // ==========================================

    await CustomerLedger.create(
      [
        {
          businessId,

          customer: customerDoc._id,

          type: "PAYMENT",

          referenceType: "SALE_PAYMENT",
          referenceId: sale._id,

          debit: totalRevenue,
          credit: paid,

          balanceAfter: customerDoc.balance,

          note: sale.saleNumber,
        },
      ],
      { session }
    );

    // ==========================================
    // CUSTOMER TRANSACTION
    // ==========================================

    await CustomerTransaction.create(
      [
        {
          business: businessId,

          customerId: customerDoc._id,

          sale: sale._id,

          saleNumber: sale.saleNumber,

          customerName: customerDoc.name,

          phone: customerDoc.phone || "",

          totalAmount: sale.totalAmount,

          amountPaid: sale.paidAmount,

          remainingBalance: sale.balance,

          status:
            sale.balance <= 0
              ? "paid"
              : sale.paidAmount > 0
              ? "partial"
              : "unpaid",
        },
      ],
      { session }
    );

    // ==========================================
    // COMMIT TRANSACTION
    // ==========================================

    await session.commitTransaction();

    return res.status(201).json({
      success: true,
      message: "Sale recorded successfully",
      sale,
      payment,
    });

  } catch (err) {
    if (session.inTransaction()) {
      await session.abortTransaction();
    }

    console.error("CREATE SALE ERROR:", err);

    throw err;

  } finally {
    await session.endSession();
  }
});

// ==========================================
// GET SALE BY ID
// ==========================================

export const getSaleById = asyncHandler(async (req, res) => {
  const { id } = req.params;

  if (!mongoose.Types.ObjectId.isValid(id)) {
    res.status(400);
    throw new Error("Invalid sale ID");
  }

  const sale = await Sale.findOne({
    _id: id,
    business: req.business._id,
  })
    .populate({
      path: "customerId",
      select: "name phone address balance",
    })
    .populate({
      path: "items.product",
      select: "name",
    })
    .lean();

  if (!sale) {
    res.status(404);
    throw new Error("Sale not found");
  }

  return res.status(200).json({
    success: true,
    sale,
  });
});

// ==========================================
// GET ALL SALES
// ==========================================

export const getSales = asyncHandler(async (req, res) => {
  const sales = await Sale.find({
    business: req.business._id,
  })
    .populate({
      path: "customerId",
      select: "name phone",
    })
    .sort({ createdAt: -1 })
    .lean();

  return res.status(200).json({
    success: true,
    count: sales.length,
    sales,
  });
});
