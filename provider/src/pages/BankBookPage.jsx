import React, { useEffect, useState } from "react";
import axios from "axios";
import { useBusinessAuth } from "../context/BusinessAuthContext";

const API = "http://localhost:5000/api";

const BankBookPage = () => {
  const { token } = useBusinessAuth();

  const [transactions, setTransactions] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (token) {
      loadBankBook();
    }
  }, [token]);

  const loadBankBook = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        `${API}/financial-transactions/bankbook`,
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
          "Unable to load Bank Book."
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

  const totalIn = transactions
    .filter((t) =>
      [
        "INCOME",
        "TRANSFER_IN",
        "OPENING_BALANCE",
      ].includes(t.transactionType)
    )
    .reduce(
      (sum, t) => sum + Number(t.amount),
      0
    );

  const totalOut = transactions
    .filter((t) =>
      [
        "EXPENSE",
        "TRANSFER_OUT",
      ].includes(t.transactionType)
    )
    .reduce(
      (sum, t) => sum + Number(t.amount),
      0
    );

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
        <h2>Bank Book</h2>

        <button onClick={loadBankBook}>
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
          <h4>Total Bank In</h4>

          <h2 style={{ color: "green" }}>
            {money(totalIn)}
          </h2>
        </div>

        <div className="card">
          <h4>Total Bank Out</h4>

          <h2 style={{ color: "red" }}>
            {money(totalOut)}
          </h2>
        </div>

        <div className="card">
          <h4>Net Bank Flow</h4>

          <h2>
            {money(totalIn - totalOut)}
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
              <th>Bank Account</th>
              <th>Reference</th>
              <th>Description</th>
              <th>Money In</th>
              <th>Money Out</th>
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
                      {date(
                        trx.transactionDate
                      )}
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
                  No bank transactions found.
                </td>
              </tr>

            )}

          </tbody>
        </table>
      )}
    </div>
  );
};

export default BankBookPage;