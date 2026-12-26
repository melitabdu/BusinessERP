import React, { useEffect, useState } from "react";
import axios from "axios";
import { useBusinessAuth } from "../context/BusinessAuthContext";

const API = "http://localhost:5000/api";

const SaleDetailsPage = ({
  saleId,
  onBack,
  onReceivePayment,
}) => {
  const { token } = useBusinessAuth();

  const [sale, setSale] = useState(null);
  const [payments, setPayments] = useState([]);
  const [loading, setLoading] = useState(true);

  const formatCurrency = (value) =>
    Number(value || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  useEffect(() => {
    if (token && saleId) {
      loadData();
    }
  }, [token, saleId]);

  const loadData = async () => {
    try {
      const config = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const [saleRes, paymentRes] = await Promise.all([
        axios.get(`${API}/sales/${saleId}`, config),
        axios.get(`${API}/sales/${saleId}/payments`, config),
      ]);

      setSale(saleRes.data.sale);
      setPayments(paymentRes.data || []);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <div>Loading...</div>;

  if (!sale) return <div>Sale not found</div>;

  return (
    <div className="dashboard">

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
      >
        <h2>Sale Details</h2>

        <div>

          <button onClick={onBack}>
            Back
          </button>

          {sale.balance > 0 && (
            <button
              onClick={() =>
                onReceivePayment(sale._id)
              }
            >
              Receive Payment
            </button>
          )}

        </div>
      </div>

      <div className="card">

        <h3>Sale Information</h3>

        <p>
          <strong>Sale No:</strong> {sale.saleNumber}
        </p>

        <p>
          <strong>Date:</strong>{" "}
          {new Date(sale.createdAt).toLocaleDateString()}
        </p>

        <p>
          <strong>Status:</strong>{" "}
          {sale.balance <= 0
            ? "PAID"
            : sale.paidAmount > 0
            ? "PARTIALLY PAID"
            : "UNPAID"}
        </p>

      </div>

      <div className="card">

        <h3>Customer</h3>

        <p>
          <strong>Name:</strong>{" "}
          {sale.customerId?.name || sale.customerName}
        </p>

        <p>
          <strong>Phone:</strong>{" "}
          {sale.customerId?.phone || "-"}
        </p>

      </div>

      <div className="card">

        <h3>Sold Items</h3>

        <table className="table">

          <thead>
            <tr>
              <th>#</th>
              <th>Product</th>
              <th>Qty</th>
              <th>Price</th>
              <th>Total</th>
            </tr>
          </thead>

          <tbody>

            {sale.items?.map((item, index) => (

              <tr key={index}>

                <td>{index + 1}</td>

                <td>
                  {item.productName ||
                    item.product?.name}
                </td>

                <td>{item.quantity}</td>

                <td>
                  {formatCurrency(
                    item.sellPrice
                  )}
                </td>

                <td>
                  {formatCurrency(
                    item.lineRevenue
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

              payments.map((payment, index) => (

                <tr key={payment._id}>

                  <td>{index + 1}</td>

                  <td>
                    {formatCurrency(payment.amount)}
                  </td>

                  <td>{payment.method}</td>

                  <td>{payment.note || "-"}</td>

                  <td>
                    {new Date(
                      payment.createdAt
                    ).toLocaleDateString()}
                  </td>

                </tr>

              ))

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
          Total :
          {formatCurrency(sale.totalAmount)}
        </p>

        <p>
          Paid :
          {formatCurrency(sale.paidAmount)}
        </p>

        <p>
          Balance :
          {formatCurrency(sale.balance)}
        </p>

      </div>

    </div>
  );
};

export default SaleDetailsPage;