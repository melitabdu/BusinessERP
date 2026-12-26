import React, { useEffect, useState } from "react";
import axios from "axios";
import { useBusinessAuth } from "../context/BusinessAuthContext";

const API = "http://localhost:5000/api";

const CashBookPage = () => {
  const { token } = useBusinessAuth();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      loadCashBook();
    }
  }, [token]);

  const loadCashBook = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        `${API}/financial-transactions/cashbook`,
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
          "Unable to load cash book."
      );
    } finally {
      setLoading(false);
    }
  };

  const money = (value) =>
    Number(value || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
    });

  const date = (d) =>
    new Date(d).toLocaleDateString();

  const totalIncome = transactions
    .filter(
      (t) =>
        t.transactionType === "INCOME" ||
        t.transactionType === "TRANSFER_IN" ||
        t.transactionType === "OPENING_BALANCE"
    )
    .reduce((sum, t) => sum + Number(t.amount), 0);

  const totalExpense = transactions
    .filter(
      (t) =>
        t.transactionType === "EXPENSE" ||
        t.transactionType === "TRANSFER_OUT"
    )
    .reduce((sum, t) => sum + Number(t.amount), 0);

  return (
    <div className="dashboard">

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 20,
        }}
      >
        <h2>Cash Book</h2>

        <button onClick={loadCashBook}>
          Refresh
        </button>
      </div>

      <div
        style={{
          display: "flex",
          gap: 20,
          marginBottom: 20,
          flexWrap: "wrap",
        }}
      >
        <div className="card">
          <h4>Total Cash In</h4>

          <h2 style={{ color: "green" }}>
            {money(totalIncome)}
          </h2>
        </div>

        <div className="card">
          <h4>Total Cash Out</h4>

          <h2 style={{ color: "red" }}>
            {money(totalExpense)}
          </h2>
        </div>

        <div className="card">
          <h4>Net Cash Flow</h4>

          <h2>
            {money(totalIncome - totalExpense)}
          </h2>
        </div>
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>

              <th>Cash Account</th>

              <th>Reference</th>

              <th>Description</th>

              <th>Cash In</th>

              <th>Cash Out</th>

              <th>Balance</th>
            </tr>
          </thead>

          <tbody>

            {transactions.length > 0 ? (

              transactions.map((trx) => {

                const income =
                  trx.transactionType ===
                    "INCOME" ||
                  trx.transactionType ===
                    "TRANSFER_IN" ||
                  trx.transactionType ===
                    "OPENING_BALANCE";

                return (
                  <tr key={trx._id}>
                    <td>
                      {date(trx.transactionDate)}
                    </td>

                    <td>
                      {
                        trx.financialAccount
                          ?.accountName
                      }
                    </td>

                    <td>
                      {trx.referenceType}
                    </td>

                    <td>
                      {trx.description}
                    </td>

                    <td
                      style={{
                        color: "green",
                        fontWeight: "bold",
                      }}
                    >
                      {income
                        ? money(trx.amount)
                        : "-"}
                    </td>

                    <td
                      style={{
                        color: "red",
                        fontWeight: "bold",
                      }}
                    >
                      {!income
                        ? money(trx.amount)
                        : "-"}
                    </td>

                    <td>
                      {money(
                        trx.balanceAfter
                      )}
                    </td>
                  </tr>
                );
              })

            ) : (

              <tr>
                <td
                  colSpan="7"
                  style={{
                    textAlign: "center",
                  }}
                >
                  No cash transactions found.
                </td>
              </tr>

            )}

          </tbody>
        </table>
      )}
    </div>
  );
};

export default CashBookPage;