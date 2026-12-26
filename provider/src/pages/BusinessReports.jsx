import React, { useState } from "react";
import axios from "axios";
import { useBusinessAuth } from "../context/BusinessAuthContext";
import "./BusinessReports.css";

const API_BASE = "http://localhost:5000/api";

/* ==========================================================
   SALES REPORT COMPONENT
========================================================== */

const SalesReport = ({ data, formatCurrency }) => (
  <div className="report-card">
    <h3>Sales Report</h3>

    <div className="summary-grid">
      <div>
        <strong>Total Sales</strong>
        <p>{data?.totalSales || 0}</p>
      </div>

      <div>
        <strong>Total Revenue</strong>
        <p>{formatCurrency(data?.totalRevenue)}</p>
      </div>
    </div>

    <div className="table-wrapper">
      <table className="table">
        <thead>
          <tr>
            <th>#</th>
            <th>Sale No</th>
            <th>Product</th>
            <th>Qty</th>
            <th>Sell Price</th>
            <th>Revenue</th>
            <th>Customer</th>
            <th>Date</th>
          </tr>
        </thead>

        <tbody>
          {data?.sales?.length ? (
            data.sales.map((sale, index) => (
              <tr key={`${sale.saleId}-${index}`}>
                <td>{index + 1}</td>

                <td>{sale.saleNumber}</td>

                <td>{sale.productName}</td>

                <td>{sale.quantity}</td>

                <td>
                  {formatCurrency(sale.sellPrice)}
                </td>

                <td>
                  {formatCurrency(
                    sale.lineRevenue
                  )}
                </td>

                <td>{sale.customerName}</td>

                <td>
                  {new Date(
                    sale.createdAt
                  ).toLocaleDateString()}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td
                colSpan="8"
                className="no-data"
              >
                No sales found
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  </div>
);

/* ==========================================================
   MAIN COMPONENT
========================================================== */

const BusinessReports = () => {
  const { token } = useBusinessAuth();

  const [fromDate, setFromDate] =
    useState("");

  const [toDate, setToDate] =
    useState("");

  const [data, setData] =
    useState(null);

  const [itemProfit, setItemProfit] =
    useState([]);

  const formatCurrency = (value) =>
    Number(value || 0).toLocaleString(
      undefined,
      {
        minimumFractionDigits: 2,
        maximumFractionDigits: 2,
      }
    );

  const generateReports = async () => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },

        params: {
          fromDate,
          toDate,
        },
      };

      const [
        purchaseRes,
        salesRes,
        profitRes,
        itemProfitRes,
      ] = await Promise.all([
        axios.get(
          `${API_BASE}/reports/purchases`,
          config
        ),

        axios.get(
          `${API_BASE}/reports/sales`,
          config
        ),

        axios.get(
          `${API_BASE}/reports/profit`,
          config
        ),

        axios.get(
          `${API_BASE}/reports/item-profit`,
          config
        ),
      ]);

      setData({
        purchases: purchaseRes.data,

        sales: salesRes.data,

        profit: profitRes.data,
      });

      setItemProfit(
        itemProfitRes.data.items || []
      );
    } catch (error) {
      console.log(error);

      alert("Failed to load reports");
    }
  };

  return (
    <div className="reports-container">
      <h2 className="page-title">
        Business Reports
      </h2>

      <div className="filter-card">
        <div className="filter-input">
          <label>From</label>

          <input
            type="date"
            value={fromDate}
            onChange={(e) =>
              setFromDate(
                e.target.value
              )
            }
          />
        </div>

        <div className="filter-input">
          <label>To</label>

          <input
            type="date"
            value={toDate}
            onChange={(e) =>
              setToDate(
                e.target.value
              )
            }
          />
        </div>

        <button
          className="btn-primary"
          onClick={generateReports}
        >
          Generate Report
        </button>
      </div>

      {data && (
        <>          {/* ======================================================
              PURCHASE REPORT
          ====================================================== */}

          <div className="report-card">
            <h3>Purchase Report</h3>

            <div className="summary-grid">
              <div>
                <strong>Total Purchases</strong>
                <p>
                  {data.purchases?.totalPurchases || 0}
                </p>
              </div>

              <div>
                <strong>Total Purchase Cost</strong>
                <p>
                  {formatCurrency(
                    data.purchases?.totalAmount
                  )}
                </p>
              </div>
            </div>

            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Invoice</th>
                    <th>Item</th>
                    <th>Qty</th>
                    <th>Unit Cost</th>
                    <th>Total Cost</th>
                    <th>Supplier</th>
                    <th>Date</th>
                  </tr>
                </thead>

                <tbody>
                  {data.purchases?.purchases?.length ? (
                    data.purchases.purchases.map(
                      (purchase, index) => (
                        <tr key={purchase._id}>
                          <td>{index + 1}</td>

                          <td>
                            {purchase.invoiceNumber}
                          </td>

                          <td>
                            {purchase.itemName}
                          </td>

                          <td>
                            {purchase.quantity}
                          </td>

                          <td>
                            {formatCurrency(
                              purchase.unitPrice
                            )}
                          </td>

                          <td>
                            {formatCurrency(
                              purchase.total
                            )}
                          </td>

                          <td>
                            {purchase.supplierName}
                          </td>

                          <td>
                            {new Date(
                              purchase.createdAt
                            ).toLocaleDateString()}
                          </td>
                        </tr>
                      )
                    )
                  ) : (
                    <tr>
                      <td
                        colSpan="8"
                        className="no-data"
                      >
                        No purchases found
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>

          {/* ======================================================
              SALES REPORT
          ====================================================== */}

          <SalesReport
            data={data.sales}
            formatCurrency={formatCurrency}
          />

          {/* ======================================================
              PROFIT SUMMARY
          ====================================================== */}

          <div className="report-card highlight">
            <h3>Profit Summary</h3>

            <div className="summary-grid">
              <div>
                <strong>Total Revenue</strong>

                <p>
                  {formatCurrency(
                    data.profit?.totalRevenue
                  )}
                </p>
              </div>

              <div>
                <strong>Purchase Cost</strong>

                <p>
                  {formatCurrency(
                    data.profit?.totalCost
                  )}
                </p>
              </div>

              <div>
                <strong>Extra Cost</strong>

                <p>
                  {formatCurrency(
                    data.profit?.totalExtraCost
                  )}
                </p>
              </div>

              <div>
                <strong>Net Profit</strong>

                <p
                  style={{
                    color:
                      data.profit?.profit >= 0
                        ? "green"
                        : "red",
                    fontWeight: "bold",
                  }}
                >
                  {formatCurrency(
                    data.profit?.profit
                  )}
                </p>
              </div>

              <div>
                <strong>Profit Margin</strong>

                <p>
                  {data.profit?.margin || 0}%
                </p>
              </div>
            </div>
          </div>

          {/* ======================================================
              PRODUCT PROFIT ANALYSIS
          ====================================================== */}

          <div className="report-card">
            <h3>
              Product Profit Analysis
            </h3>

            <div className="table-wrapper">
              <table className="table">
                <thead>
                  <tr>
                    <th>#</th>
                    <th>Product</th>
                    <th>Qty Sold</th>
                    <th>Revenue</th>
                    <th>Purchase Cost</th>
                    <th>Profit</th>
                  </tr>
                </thead>

                <tbody>
                  {itemProfit.length ? (
                    itemProfit.map(
                      (item, index) => (
                        <tr
                          key={
                            item.productId ||
                            index
                          }
                        >
                          <td>{index + 1}</td>

                          <td>
                            {item.productName}
                          </td>

                          <td>
                            {item.quantity}
                          </td>

                          <td>
                            {formatCurrency(
                              item.revenue
                            )}
                          </td>

                          <td>
                            {formatCurrency(
                              item.cost
                            )}
                          </td>

                          <td
                            style={{
                              color:
                                item.profit >= 0
                                  ? "green"
                                  : "red",
                              fontWeight:
                                "bold",
                            }}
                          >
                            {formatCurrency(
                              item.profit
                            )}
                          </td>
                        </tr>
                      )
                    )
                  ) : (
                    <tr>
                      <td
                        colSpan="6"
                        className="no-data"
                      >
                        No product profit data
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
};

export default BusinessReports;