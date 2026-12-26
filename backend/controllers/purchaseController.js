
import asyncHandler from "express-async-handler";
import mongoose from "mongoose";

import Product from "../models/product.js";
import Stock from "../models/stock.js";
import Supplier from "../models/supplier.js";

import PurchaseInvoice from "../models/purchaseInvoice.js";
import PurchaseInvoiceItem from "../models/purchaseInvoiceItem.js";

import StockLedger from "../models/stockLedger.js";
import SupplierLedger from "../models/supplierLedger.js";
import Payment from "../models/payment.js";
import { recordFinancialTransaction } from "../services/finincialServoce.js";



/* ===================================================
   CREATE PURCHASE
=================================================== */
export const createPurchase = asyncHandler(async (req, res) => {
  const session = await mongoose.startSession();

  try {
    session.startTransaction();

    const businessId = req.business._id;

    const {
    invoiceNumber,
    supplierId,
    supplierName,
    invoiceDate,
    additionalCosts = 0,
    paidAmount = 0,
    financialAccount,
    paymentMethod = "CASH",
    remark,
    items = [],
} = req.body;

    if (!invoiceNumber) {
      throw new Error("Invoice number is required");
    }

    if (!items.length) {
      throw new Error("At least one item is required");
    }
    if (paidAmount > 0 && !financialAccount) {
    throw new Error(
        "Financial account is required for paid purchases."
    );
}

    // ----------------------------------
    // FIND OR CREATE SUPPLIER
    // ----------------------------------

    let supplier = supplierId;

    if (!supplier && supplierName?.trim()) {
      const created = await Supplier.create(
        [
          {
            business: businessId,
            name: supplierName.trim(),
            balance: 0,
          },
        ],
        { session }
      );

      supplier = created[0]._id;
    }

    const supplierDoc = await Supplier.findOne({
      _id: supplier,
      business: businessId,
    }).session(session);

    if (!supplierDoc) {
      throw new Error("Supplier not found");
    }

    // ----------------------------------
    // CALCULATE TOTALS
    // ----------------------------------

    let subtotal = 0;

    for (const item of items) {
      const qty = Number(item.quantity);
      const price = Number(item.unitPrice);

      if (qty <= 0) {
        throw new Error(
          `${item.productName}: invalid quantity`
        );
      }

      if (price < 0) {
        throw new Error(
          `${item.productName}: invalid price`
        );
      }

      subtotal += qty * price;
    }

    const totalAmount =
      subtotal + Number(additionalCosts);

    const balance =
      totalAmount - Number(paidAmount);
      if (paidAmount > totalAmount) {
    throw new Error(
        "Paid amount cannot exceed invoice total."
    );
}

    // ----------------------------------
    // CREATE PURCHASE INVOICE
    // ----------------------------------

    const purchaseDocs =
      await PurchaseInvoice.create(
        [
          {
            business: businessId,
            supplier,
            invoiceNumber,
            invoiceDate,
            subtotal,
            additionalCosts,
            totalAmount,
            paidAmount,
            balance,
            remark,
          },
        ],
        { session }
      );
      

    const purchase = purchaseDocs[0];

    // ----------------------------------
    // DISTRIBUTE EXTRA COST
    // ----------------------------------

    const totalQty = items.reduce(
      (sum, item) =>
        sum + Number(item.quantity),
      0
    );

    const extraPerUnit =
      totalQty > 0
        ? Number(additionalCosts) / totalQty
        : 0;

    // ----------------------------------
    // PROCESS ITEMS
    // ----------------------------------

    for (const item of items) {
      const quantity = Number(item.quantity);
      const unitPrice = Number(item.unitPrice);

      const finalUnitCost =
        unitPrice + extraPerUnit;

      const lineTotal =
        quantity * unitPrice;

      //----------------------------------
      // FIND OR CREATE PRODUCT
      //----------------------------------

      let product = await Product.findOne({
        businessId,
        name: item.productName.trim(),
      }).session(session);

      if (!product) {
        const created =
          await Product.create(
            [
              {
                businessId,
                name:
                  item.productName.trim(),
                currentStock: 0,
                averageCost: 0,
                sellingPrice: 0,
              },
            ],
            { session }
          );

        product = created[0];
      }

      //----------------------------------
      // PURCHASE ITEM
      //----------------------------------

      await PurchaseInvoiceItem.create(
  [
    {
    invoice: purchase._id,

    product: product._id,

    itemName: item.productName.trim(),

    quantity,

    unitPrice,

    lineTotal,

    allocatedCost:
        quantity * extraPerUnit,

    finalCost:
        quantity * finalUnitCost,

    unitCost:
        finalUnitCost,
}
  ],
  { session }
);    

      //----------------------------------
      // UPDATE PRODUCT STOCK
      //----------------------------------

      const oldStock =
        product.currentStock || 0;

      const oldCost =
        product.averageCost || 0;

      const newStock =
        oldStock + quantity;

      const newAverageCost =
        (
          oldStock * oldCost +
          quantity * finalUnitCost
        ) / newStock;

      product.currentStock =
        newStock;

      product.averageCost =
        newAverageCost;

      await product.save({
        session,
      });

      //----------------------------------
      // STOCK RECORD
      //----------------------------------

      let stock =
        await Stock.findOne({
          businessId,
          product: product._id,
        }).session(session);

      if (!stock) {
        const created =
          await Stock.create(
            [
              {
                businessId,
                product:
                  product._id,
                batches: [],
              },
            ],
            { session }
          );

        stock = created[0];
      }

      stock.batches.push({
    purchaseId: purchase._id,

    invoiceNumber,

    supplierId: supplier,

    quantityAvailable: quantity,

    originalQuantity: quantity,

    soldQuantity: 0,

    unitCost: finalUnitCost,

    purchaseDate: invoiceDate || new Date(),
});

      await stock.save({
        session,
      });

      //----------------------------------
      // STOCK LEDGER
      //----------------------------------

      await StockLedger.create(
        [
          {
            businessId,
            product:
              product._id,
            type: "PURCHASE",
            quantityIn:
              quantity,
            quantityOut: 0,
            balanceAfter:
              newStock,
            unitCost:
              finalUnitCost,
            referenceId:
              purchase._id,
          },
        ],
        { session }
      );
    }

    //----------------------------------
    // UPDATE SUPPLIER BALANCE
    //----------------------------------

    supplierDoc.balance += balance;

    await supplierDoc.save({
      session,
    });

    //----------------------------------
    // SUPPLIER LEDGER
    //----------------------------------

    await SupplierLedger.create(
      [
        {
          businessId,
          supplier,
          type: "PURCHASE",
          debit: totalAmount,
          credit: paidAmount,
          referenceType: "PURCHASE",
          balanceAfter:
            supplierDoc.balance,
          referenceId:
            purchase._id,
          note:
            invoiceNumber,
        },
      ],
      { session }
    );

    //----------------------------------
    // COMMIT
    //----------------------------------
     if (paidAmount > 0) {

    //---------------------------------
    // Save Payment
    //---------------------------------

    await Payment.create(
        [{
            businessId,

            partyType: "SUPPLIER",

            partyId: supplierDoc._id,

            partyName: supplierDoc.name,

            purchaseInvoice: purchase._id,

            invoiceNumber,

            amount: paidAmount,

            method: paymentMethod,

            financialAccount,

            paymentDate:
                invoiceDate || new Date(),

            createdBy:
                req.business._id,
        }],
        { session }
    );

    //---------------------------------
    // Record Financial Transaction
    //---------------------------------

    await recordFinancialTransaction({
        business: businessId,

        financialAccount,

        transactionType: "EXPENSE",

        referenceType: "PURCHASE_PAYMENT",

        referenceId: purchase._id,

        amount: paidAmount,

        paymentMethod,

        description:
            `Purchase Invoice ${invoiceNumber}`,

        partyType: "SUPPLIER",

        partyId: supplierDoc._id,

        createdBy: req.business._id,

        session,
    });

}
    await session.commitTransaction();

    res.status(201).json({
      message:
        "Purchase created successfully",
      purchase,
    });
  } catch (err) {
    await session.abortTransaction();
    throw err;
  } finally {
    session.endSession();
  }
});


/* ===================================================
   GET PURCHASES
=================================================== */
export const getPurchases = asyncHandler(
  async (req, res) => {
    const purchases =
      await PurchaseInvoice.find({
        business: req.business._id,
      })
        .populate(
          "supplier",
          "name phone"
        )
        .sort({
          createdAt: -1,
        });

    res.json(purchases);
  }
);


/* ===================================================
   GET PURCHASE BY ID
=================================================== */
export const getPurchaseById = asyncHandler(
  async (req, res) => {
    try {
      console.log("PARAM ID:", req.params.id);
      console.log("BUSINESS:", req.business);

      if (!req.business) {
        return res.status(401).json({
          message: "Business not found in request",
        });
      }

      const purchase =
        await PurchaseInvoice.findOne({
          _id: req.params.id,
          business: req.business._id,
        }).populate(
          "supplier",
          "name phone address"
        );

      if (!purchase) {
        return res.status(404).json({
          message: "Purchase not found",
        });
      }

      const items =
        await PurchaseInvoiceItem.find({
          invoice: purchase._id,
        }).populate(
          "product",
          "name"
        );

      res.status(200).json({
        purchase,
        items,
      });
    } catch (error) {
      console.error(
        "GET PURCHASE ERROR:",
        error
      );

      res.status(500).json({
        success: false,
        message: error.message,
        stack: error.stack,
      });
    }
  }
);