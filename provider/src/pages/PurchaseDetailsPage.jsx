import React, { useEffect, useState } from "react";
import axios from "axios";
import { useBusinessAuth } from "../context/BusinessAuthContext";

const API = "http://localhost:5000/api";

const PurchaseDetailsPage = ({
  purchaseId,
  onBack,
  onAddPayment,
}) => {
  const { token } = useBusinessAuth();

  const [purchase, setPurchase] = useState(null);
  const [items, setItems] = useState([]);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const formatCurrency = (value) =>
    Number(value || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  useEffect(() => {
    if (token && purchaseId) {
      loadData();
    }
  }, [token, purchaseId]);

  const loadData = async () => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const [purchaseRes, paymentRes] =
        await Promise.all([
          axios.get(
            `${API}/purchases/${purchaseId}`,
            config
          ),
          axios.get(
            `${API}/purchases/${purchaseId}/payments`,
            config
          ),
        ]);

      setPurchase(purchaseRes.data.purchase);
      setItems(purchaseRes.data.items || []);
      setPayments(paymentRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  if (!purchase)
    return <div>Purchase not found</div>;

  return (
    <div className="dashboard">
      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
      >
        <h2>Purchase Details</h2>

        <div>
          <button onClick={onBack}>
            Back
          </button>

          {purchase.balance > 0 && (
            <button
              onClick={() =>
                onAddPayment(
                  purchase._id
                )
              }
            >
              Add Payment
            </button>
          )}
        </div>
      </div>

      <div className="card">
        <h3>Purchase Information</h3>

        <p>
          <strong>Invoice:</strong>{" "}
          {purchase.invoiceNumber}
        </p>

        <p>
          <strong>Date:</strong>{" "}
          {new Date(
            purchase.invoiceDate
          ).toLocaleDateString()}
        </p>

        <p>
          <strong>Status:</strong>{" "}
          {purchase.status}
        </p>

        <p>
          <strong>Remark:</strong>{" "}
          {purchase.remark || "-"}
        </p>
      </div>

      <div className="card">
        <h3>Supplier</h3>

        <p>
          <strong>Name:</strong>{" "}
          {purchase.supplier?.name}
        </p>

        <p>
          <strong>Phone:</strong>{" "}
          {purchase.supplier?.phone || "-"}
        </p>
      </div>

      <div className="card">
        <h3>Purchased Items</h3>

        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Item</th>
              <th>Qty</th>
              <th>Unit Cost</th>
              <th>Total</th>
            </tr>
          </thead>

          <tbody>
            {items.map((item, index) => (
              <tr key={item._id}>
                <td>{index + 1}</td>
                <td>{item.itemName}</td>
                <td>{item.quantity}</td>
                <td>
                  {formatCurrency(
                    item.unitPrice
                  )}
                </td>
                <td>
                  {formatCurrency(
                    item.total
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Payment History</h3>

        <table className="table">
          <thead>
            <tr>
              <th>#</th>
              <th>Amount</th>
              <th>Method</th>
              <th>Note</th>
              <th>Date</th>
            </tr>
          </thead>

          <tbody>
            {payments.length ? (
              payments.map(
                (payment, index) => (
                  <tr
                    key={payment._id}
                  >
                    <td>
                      {index + 1}
                    </td>
                    <td>
                      {formatCurrency(
                        payment.amount
                      )}
                    </td>
                    <td>
                      {payment.method}
                    </td>
                    <td>
                      {payment.note ||
                        "-"}
                    </td>
                    <td>
                      {new Date(
                        payment.createdAt
                      ).toLocaleDateString()}
                    </td>
                  </tr>
                )
              )
            ) : (
              <tr>
                <td colSpan="5">
                  No payments
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      <div className="card">
        <h3>Financial Summary</h3>

        <p>
          Total:
          {formatCurrency(
            purchase.totalAmount
          )}
        </p>

        <p>
          Paid:
          {formatCurrency(
            purchase.paidAmount
          )}
        </p>

        <p>
          Balance:
          {formatCurrency(
            purchase.balance
          )}
        </p>
      </div>
    </div>
  );
};

export default PurchaseDetailsPage;