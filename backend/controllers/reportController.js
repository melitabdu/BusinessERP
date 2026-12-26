import asyncHandler from "express-async-handler";
import PurchaseInvoice from "../models/purchaseInvoice.js";
import PurchaseInvoiceItem from "../models/purchaseInvoiceItem.js";
import Sale from "../models/sales.js";
import PDFDocument from "pdfkit";

/* ==========================================================
   DATE FILTER
========================================================== */

const buildDateFilter = (fromDate, toDate) => {
  if (!fromDate && !toDate) return {};

  const filter = {};

  if (fromDate) {
    filter.$gte = new Date(fromDate);
  }

  if (toDate) {
    filter.$lte = new Date(`${toDate}T23:59:59.999Z`);
  }

  return filter;
};

/* ==========================================================
   PURCHASE REPORT
========================================================== */

export const getPurchaseReport = asyncHandler(async (req, res) => {
  const business = req.business._id;

  const { fromDate, toDate } = req.query;

  const filter = {
    business,
  };

  const dateFilter = buildDateFilter(fromDate, toDate);

  if (Object.keys(dateFilter).length) {
    filter.createdAt = dateFilter;
  }

  const invoices = await PurchaseInvoice.find(filter)
    .populate({
      path: "supplier",
      select: "name",
    })
    .lean();

  const purchases = [];

  for (const invoice of invoices) {
    const items = await PurchaseInvoiceItem.find({
      invoice: invoice._id,
    }).lean();

    for (const item of items) {
      const total =
        Number(item.finalCost || 0);

      const unitCost =
        Number(item.quantity) > 0
          ? total / Number(item.quantity)
          : 0;

      purchases.push({
        _id: item._id,

        invoiceNumber:
          invoice.invoiceNumber,

        itemName:
          item.itemName,

        quantity:
          Number(item.quantity),

        unitPrice:
          unitCost,

        total,

        supplierName:
          invoice.supplier?.name ||
          "N/A",

        createdAt:
          invoice.createdAt,
      });
    }
  }

  const totalAmount =
    purchases.reduce(
      (sum, item) =>
        sum + Number(item.total),
      0
    );

  res.json({
    totalPurchases:
      purchases.length,

    totalAmount,

    purchases,
  });
});

/* ==========================================================
   SALES REPORT
========================================================== */

export const getSalesReport = asyncHandler(async (req, res) => {
  const business =
    req.business._id;

  const {
    fromDate,
    toDate,
  } = req.query;

  const filter = {
    business,
  };

  const dateFilter =
    buildDateFilter(
      fromDate,
      toDate
    );

  if (
    Object.keys(dateFilter).length
  ) {
    filter.createdAt =
      dateFilter;
  }

  const sales =
    await Sale.find(filter)
      .sort({
        createdAt: -1,
      })
      .lean();

  const rows = [];

  let totalRevenue = 0;

  sales.forEach((sale) => {
    totalRevenue += Number(
      sale.totalRevenue || 0
    );

    sale.items.forEach((item) => {
      rows.push({
        saleId:
          sale._id,

        saleNumber:
          sale.saleNumber,

        productName:
          item.productName,

        quantity:
          Number(item.quantity),

        sellPrice:
          Number(
            item.sellPrice || 0
          ),

        lineRevenue:
          Number(
            item.lineRevenue || 0
          ),

        lineCost:
          Number(
            item.lineCost || 0
          ),

        profit:
          Number(
            item.profit || 0
          ),

        customerName:
          sale.customerName ||
          "Walk In",

        paymentMethod:
          sale.paymentMethod,

        paidAmount:
          Number(
            sale.paidAmount || 0
          ),

        balance:
          Number(
            sale.balance || 0
          ),

        createdAt:
          sale.createdAt,
      });
    });
  });

  res.json({
    totalSales:
      sales.length,

    totalRevenue,

    sales: rows,
  });
});
/* ==========================================================
   PROFIT SUMMARY
========================================================== */

export const profitReport = asyncHandler(async (req, res) => {
  const business = req.business._id;

  const { fromDate, toDate } = req.query;

  const filter = {
    business,
  };

  const dateFilter = buildDateFilter(
    fromDate,
    toDate
  );

  if (Object.keys(dateFilter).length) {
    filter.createdAt = dateFilter;
  }

  const sales = await Sale.find(filter).lean();

  let totalRevenue = 0;

  let totalPurchaseCost = 0;

  let totalExtraCost = 0;

  let totalProfit = 0;

  sales.forEach((sale) => {
    totalRevenue += Number(
      sale.totalRevenue || 0
    );

    totalPurchaseCost += Number(
      sale.totalPurchaseCost || 0
    );

    totalExtraCost += Number(
      sale.totalExtraCost || 0
    );

    totalProfit += Number(
      sale.totalProfit || 0
    );
  });

  const margin =
    totalRevenue > 0
      ? (
          (totalProfit / totalRevenue) *
          100
        ).toFixed(2)
      : 0;

  res.json({
    totalRevenue,

    totalCost: totalPurchaseCost,

    totalPurchaseCost,

    totalExtraCost,

    profit: totalProfit,

    totalProfit,

    margin,
  });
});

/* ==========================================================
   ITEM PROFIT REPORT
========================================================== */

export const itemProfitReport = asyncHandler(
  async (req, res) => {
    const business =
      req.business._id;

    const {
      fromDate,
      toDate,
    } = req.query;

    const filter = {
      business,
    };

    const dateFilter =
      buildDateFilter(
        fromDate,
        toDate
      );

    if (
      Object.keys(dateFilter).length
    ) {
      filter.createdAt =
        dateFilter;
    }

    const sales =
      await Sale.find(filter).lean();

    const products = {};

    sales.forEach((sale) => {
      sale.items.forEach((item) => {
        if (
          !products[item.productName]
        ) {
          products[item.productName] =
            {
              productId:
                item.product,

              productName:
                item.productName,

              quantity: 0,

              revenue: 0,

              cost: 0,

              profit: 0,
            };
        }

        products[
          item.productName
        ].quantity += Number(
          item.quantity || 0
        );

        products[
          item.productName
        ].revenue += Number(
          item.lineRevenue || 0
        );

        products[
          item.productName
        ].cost += Number(
          item.lineCost || 0
        );

        products[
          item.productName
        ].profit += Number(
          item.profit || 0
        );
      });
    });

    res.json({
      items: Object.values(
        products
      ).sort(
        (a, b) =>
          b.profit - a.profit
      ),
    });
  }
);

/* ==========================================================
   PDF REPORT
========================================================== */

export const generateReportPDF =
  asyncHandler(async (req, res) => {
    const business =
      req.business._id;

    const {
      fromDate,
      toDate,
    } = req.query;

    const filter = {
      business,
    };

    const dateFilter =
      buildDateFilter(
        fromDate,
        toDate
      );

    if (
      Object.keys(dateFilter).length
    ) {
      filter.createdAt =
        dateFilter;
    }

    const sales =
      await Sale.find(filter).lean();

    const doc =
      new PDFDocument({
        margin: 40,
        size: "A4",
      });

    res.setHeader(
      "Content-Type",
      "application/pdf"
    );

    res.setHeader(
      "Content-Disposition",
      "inline; filename=business-report.pdf"
    );

    doc.pipe(res);

    doc
      .fontSize(20)
      .text(
        "BUSINESS REPORT",
        {
          align: "center",
        }
      );

    doc.moveDown();

    let totalRevenue = 0;

    let totalPurchaseCost = 0;

    let totalProfit = 0;

    sales.forEach((sale) => {
      doc
        .fontSize(12)
        .text(
          `Sale No : ${
            sale.saleNumber
          }`
        );

      doc.text(
        `Customer : ${
          sale.customerName ||
          "Walk In"
        }`
      );

      doc.text(
        `Date : ${new Date(
          sale.createdAt
        ).toLocaleDateString()}`
      );

      doc.moveDown(0.5);

      sale.items.forEach((item) => {
        totalRevenue += Number(
          item.lineRevenue || 0
        );

        totalPurchaseCost += Number(
          item.lineCost || 0
        );

        totalProfit += Number(
          item.profit || 0
        );

        doc.fontSize(10).text(
          `${item.productName}
Qty : ${item.quantity}
Sell Price : ${Number(
            item.sellPrice
          ).toFixed(2)}
Revenue : ${Number(
            item.lineRevenue
          ).toFixed(2)}
Purchase Cost : ${Number(
            item.lineCost
          ).toFixed(2)}
Profit : ${Number(
            item.profit
          ).toFixed(2)}`
        );

        doc.moveDown();
      });

      doc.moveDown();
    });

    doc
      .moveDown()
      .fontSize(15)
      .text("SUMMARY");

    doc.moveDown();

    doc.text(
      `Total Revenue : ${totalRevenue.toFixed(
        2
      )}`
    );

    doc.text(
      `Total Purchase Cost : ${totalPurchaseCost.toFixed(
        2
      )}`
    );

    doc.text(
      `Net Profit : ${totalProfit.toFixed(
        2
      )}`
    );

    const margin =
      totalRevenue > 0
        ? (
            (totalProfit /
              totalRevenue) *
            100
          ).toFixed(2)
        : "0.00";

    doc.text(
      `Profit Margin : ${margin}%`
    );

    doc.end();
  });