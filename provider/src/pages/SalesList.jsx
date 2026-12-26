import React, { useEffect, useState } from "react";
import axios from "axios";
import { useBusinessAuth } from "../context/BusinessAuthContext";

const API = "http://localhost:5000/api";

const SalesList = ({
  onView,
  onNewSale,
  onPayment,
}) => {
  const { token } = useBusinessAuth();

  const [sales, setSales] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      loadSales();
    }
  }, [token]);

  const loadSales = async () => {
    try {
      const res = await axios.get(`${API}/sales`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setSales(res.data.sales || []);
    } catch (err) {
      console.error("Load sales error:", err);
    } finally {
      setLoading(false);
    }
  };

  const formatCurrency = (num) =>
    Number(num || 0).toLocaleString();

  return (
    <div className="dashboard">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
      >
        <h2>Sales List</h2>

        <button onClick={onNewSale}>
          + New Sale
        </button>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Sale No</th>
              <th>Customer</th>
              <th>Date</th>
              <th>Total</th>
              <th>Paid</th>
              <th>Balance</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {sales.length ? (
              sales.map((sale) => (
                <tr key={sale._id}>
                  <td>{sale.saleNumber}</td>

                  <td>
                    {sale.customerId?.name ||
                      sale.customerName}
                  </td>

                  <td>
                    {new Date(
                      sale.createdAt
                    ).toLocaleDateString()}
                  </td>

                  <td>
                    {formatCurrency(
                      sale.totalAmount
                    )}
                  </td>

                  <td>
                    {formatCurrency(
                      sale.paidAmount
                    )}
                  </td>

                  <td>
                    {formatCurrency(
                      sale.balance
                    )}
                  </td>

                  <td>
                    {sale.balance <= 0
                      ? "PAID"
                      : sale.paidAmount > 0
                      ? "PARTIALLY PAID"
                      : "UNPAID"}
                  </td>

                  <td>
                    <button
                      onClick={() =>
                        onView(sale._id)
                      }
                    >
                      View
                    </button>

                    {sale.balance > 0 && (
                      <button
                        style={{
                          marginLeft: "8px",
                        }}
                        onClick={() =>
                          onPayment(
                            sale._id,
                            loadSales
                          )
                        }
                      >
                        Receive Payment
                      </button>
                    )}
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td
                  colSpan="8"
                  style={{
                    textAlign: "center",
                  }}
                >
                  No sales found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default SalesList;