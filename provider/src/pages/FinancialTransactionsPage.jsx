import React, { useEffect, useState } from "react";
import axios from "axios";
import { useBusinessAuth } from "../context/BusinessAuthContext";

const API = "http://localhost:5000/api";

const FinancialTransactionsPage = () => {
  const { token } = useBusinessAuth();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      loadTransactions();
    }
  }, [token]);

  const loadTransactions = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        `${API}/financial-transactions`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setTransactions(res.data.transactions || []);
    } catch (err) {
      console.error(err);
      alert(
        err.response?.data?.message ||
          "Failed to load transactions"
      );
    } finally {
      setLoading(false);
    }
  };

  const formatMoney = (value) =>
    Number(value || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
    });

  const formatDate = (date) =>
    new Date(date).toLocaleDateString();

  return (
    <div className="dashboard">

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: 20,
        }}
      >
        <h2>Financial Transactions</h2>

        <button onClick={loadTransactions}>
          Refresh
        </button>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>

              <th>Account</th>

              <th>Transaction</th>

              <th>Reference</th>

              <th>Amount</th>

              <th>Method</th>

              <th>Balance</th>

              <th>Description</th>
            </tr>
          </thead>

          <tbody>
            {transactions.length > 0 ? (
              transactions.map((trx) => (
                <tr key={trx._id}>
                  <td>
                    {formatDate(trx.transactionDate)}
                  </td>

                  <td>
                    {trx.financialAccount?.accountName}
                  </td>

                  <td>
                    {trx.transactionType}
                  </td>

                  <td>
                    {trx.referenceType}
                  </td>

                  <td
                    style={{
                      color:
                        trx.transactionType ===
                          "INCOME" ||
                        trx.transactionType ===
                          "TRANSFER_IN"
                          ? "green"
                          : "red",
                      fontWeight: "bold",
                    }}
                  >
                    {trx.transactionType ===
                      "INCOME" ||
                    trx.transactionType ===
                      "TRANSFER_IN"
                      ? "+"
                      : "-"}
                    {formatMoney(trx.amount)}
                  </td>

                  <td>
                    {trx.paymentMethod}
                  </td>

                  <td>
                    {formatMoney(
                      trx.balanceAfter
                    )}
                  </td>

                  <td>
                    {trx.description}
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
                  No financial transactions found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default FinancialTransactionsPage;