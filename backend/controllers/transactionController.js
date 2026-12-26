import Payment from "../models/payment.js";

export const getTransactions = async (req, res) => {
  try {
    const transactions = await Payment.find({
      businessId: req.business._id,
    })
      .populate("saleInvoice", "saleNumber")
      .populate("purchaseInvoice", "invoiceNumber")
      .sort({
        paymentDate: -1,
      });

    const result = transactions.map((payment) => ({
      _id: payment._id,

      createdAt: payment.paymentDate,

      type:
        payment.partyType === "CUSTOMER"
          ? "CUSTOMER PAYMENT"
          : "SUPPLIER PAYMENT",

      // Use the value stored in the Payment document
      partyName: payment.partyName || "Unknown",

      amount: payment.amount,

      invoice:
        payment.saleInvoice?.saleNumber ||
        payment.purchaseInvoice?.invoiceNumber ||
        "",

      method: payment.paymentMethod,

      referenceNo: payment.referenceNo,

      note: payment.note,
    }));

    res.json(result);
  } catch (error) {
    console.error(error);

    res.status(500).json({
      message: "Failed to load payment history",
    });
  }
};