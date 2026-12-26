import React, { useEffect, useState } from "react";
import axios from "axios";
import { useBusinessAuth } from "../context/BusinessAuthContext";

const API = "http://localhost:5000/api";

const MobileMoneyBookPage = () => {
  const { token } = useBusinessAuth();

  const [transactions, setTransactions] = useState([]);

  const [loading, setLoading] = useState(true);

  const [startDate, setStartDate] = useState("");

  const [endDate, setEndDate] = useState("");

  const [page, setPage] = useState(1);

  const [pages, setPages] = useState(1);

  const [total, setTotal] = useState(0);

  useEffect(() => {
    if (token) {
      loadTransactions();
    }
  }, [token, page]);

  const loadTransactions = async () => {
    try {
      setLoading(true);

      const params = {
        page,
      };

      if (startDate) params.startDate = startDate;

      if (endDate) params.endDate = endDate;

      const res = await axios.get(
        `${API}/financial-transactions/mobile-money-book`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
          params,
        }
      );

      setTransactions(res.data.transactions || []);

      setPages(res.data.pages || 1);

      setTotal(res.data.total || 0);
    } catch (err) {
      console.error(err);

      alert(
        err.response?.data?.message ||
          "Unable to load mobile money transactions."
      );
    } finally {
      setLoading(false);
    }
  };

  const money = (value) =>
    Number(value || 0).toLocaleString(undefined, {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

  const clearFilters = () => {
    setStartDate("");
    setEndDate("");
    setPage(1);

    setTimeout(() => {
      loadTransactions();
    }, 100);
  };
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
        <h2>Mobile Money Book</h2>

        <button onClick={loadTransactions}>
          Refresh
        </button>
      </div>

      <div
        style={{
          display: "flex",
          gap: 15,
          flexWrap: "wrap",
          marginBottom: 20,
          background: "#fff",
          padding: 15,
          borderRadius: 8,
        }}
      >
        <div>
          <label>Start Date</label>

          <br />

          <input
            type="date"
            value={startDate}
            onChange={(e) =>
              setStartDate(e.target.value)
            }
          />
        </div>

        <div>
          <label>End Date</label>

          <br />

          <input
            type="date"
            value={endDate}
            onChange={(e) =>
              setEndDate(e.target.value)
            }
          />
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "flex-end",
            gap: 10,
          }}
        >
          <button onClick={loadTransactions}>
            Search
          </button>

          <button onClick={clearFilters}>
            Clear
          </button>
        </div>
      </div>

      <div
        style={{
          marginBottom: 15,
          fontWeight: "bold",
        }}
      >
        Total Transactions : {total}
      </div>

      {loading ? (
        <p>Loading...</p>
      ) : (
        <table className="table">
          <thead>
            <tr>
              <th>Date</th>

              <th>Account</th>

              <th>Reference</th>

              <th>Description</th>

              <th>Income</th>

              <th>Expense</th>

              <th>Balance</th>
            </tr>
          </thead>

          <tbody>

            {transactions.length > 0 ? (

              transactions.map((trx) => (

                <tr key={trx._id}>

                  <td>
                    {new Date(
                      trx.transactionDate
                    ).toLocaleDateString()}
                  </td>

                  <td>
                    {trx.financialAccount
                      ?.accountName}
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
                    {trx.transactionType ===
                    "INCOME"
                      ? money(trx.amount)
                      : "-"}
                  </td>

                  <td
                    style={{
                      color: "red",
                      fontWeight: "bold",
                    }}
                  >
                    {trx.transactionType ===
                    "EXPENSE"
                      ? money(trx.amount)
                      : "-"}
                  </td>

                  <td>
                    {money(
                      trx.balanceAfter
                    )}
                  </td>

                </tr>

              ))

            ) : (

              <tr>

                <td
                  colSpan="7"
                  style={{
                    textAlign: "center",
                  }}
                >
                  No Mobile Money
                  Transactions Found
                </td>

              </tr>

            )}

          </tbody>
        </table>
      )};
            <div
        style={{
          marginTop: 20,
          display: "flex",
          justifyContent: "center",
          alignItems: "center",
          gap: 10,
        }}
      >
        <button
          disabled={page <= 1}
          onClick={() => setPage(page - 1)}
        >
          Previous
        </button>

        <span>
          Page {page} of {pages}
        </span>

        <button
          disabled={page >= pages}
          onClick={() => setPage(page + 1)}
        >
          Next
        </button>
      </div>

    </div>
  );
};

export default MobileMoneyBookPage;
      