import React, { useEffect, useState } from "react";
import axios from "axios";
import { useBusinessAuth } from "../context/BusinessAuthContext";

const API = "http://localhost:5000/api";

const FinanceSummaryPage = () => {
  const { token } = useBusinessAuth();

  const [loading, setLoading] = useState(true);

  const [summary, setSummary] = useState({
    cash: 0,
    bank: 0,
    mobileMoney: 0,
    pos: 0,
    other: 0,
    total: 0,
  });

  const [accounts, setAccounts] = useState([]);

  useEffect(() => {
    if (token) {
      loadFinanceSummary();
    }
  }, [token]);

  const loadFinanceSummary = async () => {
    try {
      setLoading(true);

      const summaryRes = await axios.get(
        `${API}/financial-transactions/summary`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSummary(summaryRes.data);

      const accountRes = await axios.get(
        `${API}/financial-accounts`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setAccounts(accountRes.data.accounts || []);
    } catch (err) {
      console.error(err);

      alert(
        err.response?.data?.message ||
          "Unable to load finance summary."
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

  const cardStyle = {
    background: "#fff",
    borderRadius: 10,
    padding: 20,
    boxShadow: "0 2px 6px rgba(0,0,0,.1)",
  };
    if (loading) {
    return (
      <div className="dashboard">
        <h2>Finance Summary</h2>
        <p>Loading...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">

      <div
        style={{
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          marginBottom: 25,
        }}
      >
        <h2>Finance Summary</h2>

        <button onClick={loadFinanceSummary}>
          Refresh
        </button>
      </div>

      {/* ================= SUMMARY CARDS ================= */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns:
            "repeat(auto-fit,minmax(220px,1fr))",
          gap: 20,
          marginBottom: 30,
        }}
      >

        <div style={cardStyle}>
          <h4>Cash</h4>

          <h2 style={{ color: "#2E7D32" }}>
            {money(summary.cash)}
          </h2>
        </div>

        <div style={cardStyle}>
          <h4>Bank</h4>

          <h2 style={{ color: "#1565C0" }}>
            {money(summary.bank)}
          </h2>
        </div>

        <div style={cardStyle}>
          <h4>Mobile Money</h4>

          <h2 style={{ color: "#00897B" }}>
            {money(summary.mobileMoney)}
          </h2>
        </div>

        <div style={cardStyle}>
          <h4>POS</h4>

          <h2 style={{ color: "#EF6C00" }}>
            {money(summary.pos)}
          </h2>
        </div>

        <div style={cardStyle}>
          <h4>Other</h4>

          <h2 style={{ color: "#8E24AA" }}>
            {money(summary.other)}
          </h2>
        </div>

        <div
          style={{
            ...cardStyle,
            background: "#1976D2",
            color: "#fff",
          }}
        >
          <h3>Total Business Money</h3>

          <h1>{money(summary.total)}</h1>
        </div>

      </div>

      {/* ================= FINANCIAL ACCOUNTS ================= */}

      <div
        style={{
          background: "#fff",
          padding: 20,
          borderRadius: 10,
        }}
      >

        <h3>Financial Accounts</h3>

        <table className="table">

          <thead>

            <tr>

              <th>Account</th>

              <th>Type</th>

              <th>Current Balance</th>

              <th>Status</th>

            </tr>

          </thead>

          <tbody>

            {accounts.length > 0 ? (

              accounts.map((account) => (

                <tr key={account._id}>

                  <td>{account.accountName}</td>

                  <td>{account.accountType}</td>

                  <td>
                    {money(account.currentBalance)}
                  </td>

                  <td>
                    {account.isActive
                      ? "Active"
                      : "Inactive"}
                  </td>

                </tr>

              ))

            ) : (

              <tr>

                <td
                  colSpan="4"
                  style={{
                    textAlign: "center",
                  }}
                >
                  No Financial Accounts
                </td>

              </tr>

            )}

          </tbody>

        </table>

      </div>
            {/* ================= ACCOUNT STATISTICS ================= */}

      <div
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(auto-fit,minmax(250px,1fr))",
          gap: 20,
          marginTop: 30,
        }}
      >
        <div
          style={{
            background: "#fff",
            padding: 20,
            borderRadius: 10,
          }}
        >
          <h3>Statistics</h3>

          <p>
            <strong>Total Accounts:</strong>{" "}
            {accounts.length}
          </p>

          <p>
            <strong>Active Accounts:</strong>{" "}
            {
              accounts.filter((a) => a.isActive)
                .length
            }
          </p>

          <p>
            <strong>Default Account:</strong>{" "}
            {accounts.find((a) => a.isDefault)
              ?.accountName || "None"}
          </p>
        </div>

        <div
          style={{
            background: "#fff",
            padding: 20,
            borderRadius: 10,
          }}
        >
          <h3>Finance Overview</h3>

          <p>
            This page summarizes all business
            financial accounts.
          </p>

          <p>
            Use the Cash Book, Bank Book and
            Mobile Money Book to review every
            transaction.
          </p>

          <p>
            The balances shown here are updated
            automatically whenever a financial
            transaction is recorded.
          </p>
        </div>
      </div>

    </div>
  );
};

export default FinanceSummaryPage;