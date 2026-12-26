import asyncHandler from "express-async-handler";
import Stock from "../models/stock.js";

export const getStockBatches = asyncHandler(
  async (req, res) => {
    const businessId = req.business._id;

    const stocks = await Stock.find({
      businessId,
    })
      .populate("product", "name sellingPrice")
      .sort({ createdAt: 1 });

    const result = [];

    stocks.forEach((stock) => {
      stock.batches.forEach((batch) => {
        if (batch.quantityAvailable > 0) {
          result.push({
            stockId: stock._id,

            // IMPORTANT
            batchId: batch._id,

            productId: stock.product?._id,

            itemName:
              stock.product?.name ||
              "Unknown Product",

            sellingPrice:
              stock.product?.sellingPrice || 0,

            quantityAvailable:
              batch.quantityAvailable,

            originalQuantity:
              batch.originalQuantity,

            soldQuantity:
              batch.soldQuantity,

            unitCost:
              batch.unitCost,

            purchaseDate:
              batch.purchaseDate,

            purchaseId:
              batch.purchaseId,
          });
        }
      });
    });

    res.json(result);
  }
);