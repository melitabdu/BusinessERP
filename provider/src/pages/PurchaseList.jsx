import React, { useEffect, useState } from "react";
import axios from "axios";
import { useBusinessAuth } from "../context/BusinessAuthContext";

const API = "http://localhost:5000/api";

const PurchaseList = ({
  onView,
  onNewPurchase,
  onPayment,
}) => {
  const { token } = useBusinessAuth();

  const [purchases, setPurchases] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      loadPurchases();
    }
  }, [token]);

  const loadPurchases = async () => {
    try {
      const res = await axios.get(`${API}/purchases`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setPurchases(res.data);
    } catch (err) {
      console.error(err);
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
        <h2>Purchase List</h2>

        <button onClick={onNewPurchase}>
          + New Purchase
        </button>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Invoice</th>
              <th>Supplier</th>
              <th>Date</th>
              <th>Total</th>
              <th>Paid</th>
              <th>Balance</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>

          <tbody>
            {purchases.length ? (
              purchases.map((purchase) => (
                <tr key={purchase._id}>
                  <td>{purchase.invoiceNumber}</td>

                  <td>{purchase.supplier?.name}</td>

                  <td>
                    {new Date(
                      purchase.invoiceDate
                    ).toLocaleDateString()}
                  </td>

                  <td>
                    {formatCurrency(
                      purchase.totalAmount
                    )}
                  </td>

                  <td>
                    {formatCurrency(
                      purchase.paidAmount
                    )}
                  </td>

                  <td>
                    {formatCurrency(
                      purchase.balance
                    )}
                  </td>

                  <td>{purchase.status}</td>

                  <td>
                    <button
                      onClick={() =>
                        onView(purchase._id)
                      }
                    >
                      View
                    </button>

                    {purchase.balance > 0 && (
                      <button
                        onClick={() =>
                          onPayment(
                            purchase._id
                          )
                        }
                      >
                        Payment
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
                  No purchases found
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default PurchaseList;