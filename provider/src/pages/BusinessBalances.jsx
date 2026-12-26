
import React, { useCallback, useEffect, useState } from "react";
import axios from "axios";
import { useBusinessAuth } from "../context/BusinessAuthContext";
import "./BusinessDashboard.css";

const API = "http://localhost:5000/api";

const PAYMENT_METHODS = [
  { value: "CASH", label: "Cash" },
  { value: "BANK", label: "Bank" },
  { value: "MOBILE", label: "Mobile Money" },
  { value: "POS", label: "POS" },
  { value: "CHEQUE", label: "Cheque" },
];

const formatMoney = (value) =>
  Number(value || 0).toLocaleString("en-ET", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  });

const getBalance = (invoice) => {
  if (invoice.balance !== undefined && invoice.balance !== null) {
    return Math.max(0, Number(invoice.balance) || 0);
  }

  return Math.max(
    0,
    Number(invoice.totalAmount || 0) -
      Number(invoice.paidAmount || 0)
  );
};

function BusinessBalances() {
  const { token } = useBusinessAuth();

  const [sales, setSales] = useState([]);
  const [purchases, setPurchases] = useState([]);
  const [transactions, setTransactions] = useState([]);
  const [accounts, setAccounts] = useState([]);

  const [amounts, setAmounts] = useState({});
  const [notes, setNotes] = useState({});
  const [accountSelections, setAccountSelections] = useState({});
  const [methodSelections, setMethodSelections] = useState({});

  const [showHistory, setShowHistory] = useState(false);
  const [loading, setLoading] = useState(true);
  const [processingId, setProcessingId] = useState(null);
  const [error, setError] = useState("");

  const authConfig = useCallback(
    () => ({
      headers: {
        Authorization: `Bearer ${token}`,
      },
    }),
    [token]
  );

  /* =========================================
     LOAD SALES, PURCHASES, ACCOUNTS & HISTORY
  ========================================= */

  const load = useCallback(async () => {
    if (!token) return;

    setLoading(true);
    setError("");

    try {
      const config = authConfig();

      const [
        salesRes,
        purchaseRes,
        transactionRes,
        accountRes,
      ] = await Promise.all([
        axios.get(`${API}/sales`, config),
        axios.get(`${API}/purchases`, config),
        axios.get(`${API}/transactions`, config),
        axios.get(`${API}/financial-accounts`, config),
      ]);

      setSales(
        Array.isArray(salesRes.data?.sales)
          ? salesRes.data.sales
          : []
      );

      const purchaseData =
        purchaseRes.data?.purchases ||
        purchaseRes.data;

      setPurchases(
        Array.isArray(purchaseData)
          ? purchaseData
          : []
      );

      // GET /transactions returns { success, total, transactions }
      setTransactions(
        Array.isArray(transactionRes.data?.transactions)
          ? transactionRes.data.transactions
          : []
      );

      const accountData =
        accountRes.data?.accounts ||
        accountRes.data?.financialAccounts ||
        accountRes.data;

      const activeAccounts = Array.isArray(accountData)
        ? accountData.filter((account) => account.isActive !== false)
        : [];

      setAccounts(activeAccounts);
    } catch (err) {
      console.error("LOAD BALANCES ERROR:", err);

      setError(
        err.response?.data?.message ||
          "Unable to load balances and financial accounts."
      );
    } finally {
      setLoading(false);
    }
  }, [token, authConfig]);

  useEffect(() => {
    load();
  }, [load]);

  /* =========================================
     ACCOUNT & PAYMENT METHOD SELECTION
  ========================================= */

  const getSelectedAccount = (invoiceId) => {
    const selectedId = accountSelections[invoiceId];

    if (selectedId) return selectedId;

    const defaultAccount =
      accounts.find((account) => account.isDefault) ||
      accounts[0];

    return defaultAccount?._id || "";
  };

  const getSelectedMethod = (invoiceId) =>
    methodSelections[invoiceId] || "CASH";

  const updateAccount = (invoiceId, accountId) => {
    setAccountSelections((prev) => ({
      ...prev,
      [invoiceId]: accountId,
    }));
  };

  const updateMethod = (invoiceId, method) => {
    setMethodSelections((prev) => ({
      ...prev,
      [invoiceId]: method,
    }));
  };

  /* =========================================
     PAYMENT VALIDATION
  ========================================= */

  const validatePayment = (invoiceId, balance) => {
    const amount = Number(amounts[invoiceId]);
    const financialAccount = getSelectedAccount(invoiceId);

    if (!amount || amount <= 0) {
      alert("Enter a valid payment amount.");
      return null;
    }

    if (amount > balance) {
      alert(
        `Payment cannot exceed the outstanding balance of ${formatMoney(balance)} ETB.`
      );
      return null;
    }

    if (!financialAccount) {
      alert("Please select the financial account.");
      return null;
    }

    const selectedAccount = accounts.find(
      (account) => account._id === financialAccount
    );

    if (!selectedAccount) {
      alert("The selected financial account is unavailable.");
      return null;
    }

    return {
      amount,
      financialAccount,
      method: getSelectedMethod(invoiceId),
      note: notes[invoiceId] || "",
    };
  };

  /* =========================================
     CLEAR PAYMENT FORM
  ========================================= */

  const clearPaymentForm = (invoiceId) => {
    setAmounts((prev) => ({
      ...prev,
      [invoiceId]: "",
    }));

    setNotes((prev) => ({
      ...prev,
      [invoiceId]: "",
    }));
  };

  /* =========================================
     RECEIVE CUSTOMER PAYMENT
  ========================================= */

  const receivePayment = async (sale) => {
    const balance = getBalance(sale);
    const payment = validatePayment(sale._id, balance);

    if (!payment) return;

    try {
      setProcessingId(sale._id);

      await axios.post(
        `${API}/sales/${sale._id}/payments`,
        payment,
        authConfig()
      );

      clearPaymentForm(sale._id);

      alert("Customer payment recorded successfully.");

      await load();
    } catch (err) {
      console.error("CUSTOMER PAYMENT ERROR:", err);

      alert(
        err.response?.data?.message ||
          "Customer payment failed."
      );
    } finally {
      setProcessingId(null);
    }
  };

  /* =========================================
     PAY SUPPLIER
  ========================================= */

  const paySupplier = async (purchase) => {
    const balance = getBalance(purchase);
    const payment = validatePayment(purchase._id, balance);

    if (!payment) return;

    try {
      setProcessingId(purchase._id);

      await axios.post(
        `${API}/purchases/${purchase._id}/payments`,
        payment,
        authConfig()
      );

      clearPaymentForm(purchase._id);

      alert("Supplier payment recorded successfully.");

      await load();
    } catch (err) {
      console.error("SUPPLIER PAYMENT ERROR:", err);

      alert(
        err.response?.data?.message ||
          "Supplier payment failed."
      );
    } finally {
      setProcessingId(null);
    }
  };

  /* =========================================
     PAYMENT FORM
  ========================================= */

  const renderPaymentForm = (invoiceId, balance, onPay, buttonLabel) => (
    <div className="balance-payment-form">
      <div>
        <label>Payment Amount (ETB)</label>
        <input
          type="number"
          min="0.01"
          max={balance}
          step="0.01"
          placeholder="Enter amount"
          value={amounts[invoiceId] || ""}
          onChange={(e) =>
            setAmounts((prev) => ({
              ...prev,
              [invoiceId]: e.target.value,
            }))
          }
        />
      </div>

      <div>
        <label>Financial Account</label>
        <select
          value={getSelectedAccount(invoiceId)}
          onChange={(e) =>
            updateAccount(invoiceId, e.target.value)
          }
          disabled={accounts.length === 0}
        >
          <option value="">Select financial account</option>

          {accounts.map((account) => (
            <option key={account._id} value={account._id}>
              {account.accountName} ({account.accountType})
              {account.isDefault ? " - Default" : ""}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label>Payment Method</label>
        <select
          value={getSelectedMethod(invoiceId)}
          onChange={(e) =>
            updateMethod(invoiceId, e.target.value)
          }
        >
          {PAYMENT_METHODS.map((method) => (
            <option key={method.value} value={method.value}>
              {method.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <label>Note</label>
        <input
          type="text"
          placeholder="Optional note"
          value={notes[invoiceId] || ""}
          onChange={(e) =>
            setNotes((prev) => ({
              ...prev,
              [invoiceId]: e.target.value,
            }))
          }
        />
      </div>

      <button
        type="button"
        onClick={onPay}
        disabled={
          processingId === invoiceId ||
          accounts.length === 0
        }
      >
        {processingId === invoiceId
          ? "Processing..."
          : buttonLabel}
      </button>

      {accounts.length === 0 && (
        <p style={{ color: "red" }}>
          No active financial accounts found. Create an account first.
        </p>
      )}
    </div>
  );

  /* =========================================
     SUMMARY
  ========================================= */

  const customerOutstanding = sales.reduce(
    (total, sale) => total + getBalance(sale),
    0
  );

  const supplierOutstanding = purchases.reduce(
    (total, purchase) => total + getBalance(purchase),
    0
  );

  /* =========================================
     DISPLAY
  ========================================= */

  if (loading) {
    return (
      <div className="dashboard">
        <h2>Balances Management</h2>
        <p>Loading balances...</p>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <h2>Balances Management</h2>

      {error && (
        <div
          className="card"
          style={{ color: "red", marginBottom: 15 }}
        >
          {error}
          <button type="button" onClick={load}>
            Retry
          </button>
        </div>
      )}

      {/* =========================================
          SUMMARY CARDS
      ========================================= */}

      <div className="row" style={{ gap: 15, flexWrap: "wrap" }}>
        <div className="card">
          <h4>Customer Outstanding</h4>
          <h2 style={{ color: "#dc3545" }}>
            {formatMoney(customerOutstanding)} ETB
          </h2>
        </div>

        <div className="card">
          <h4>Supplier Outstanding</h4>
          <h2 style={{ color: "#fd7e14" }}>
            {formatMoney(supplierOutstanding)} ETB
          </h2>
        </div>

        <div className="card">
          <h4>Net Receivable</h4>
          <h2 style={{ color: "#198754" }}>
            {formatMoney(
              customerOutstanding - supplierOutstanding
            )} ETB
          </h2>
        </div>
      </div>

      {/* =========================================
          CUSTOMER BALANCES
      ========================================= */}

      <h3>💰 Customer Invoice Balances</h3>

      {sales.filter((sale) => getBalance(sale) > 0).length === 0 ? (
        <p>No unpaid sales.</p>
      ) : (
        sales
          .filter((sale) => getBalance(sale) > 0)
          .map((sale) => {
            const balance = getBalance(sale);

            return (
              <div key={sale._id} className="card">
                <h4>
                  {sale.customerName ||
                    sale.customerId?.name ||
                    "Customer"}
                </h4>

                <p>
                  Invoice: {sale.saleNumber || "-"}
                </p>

                <p>
                  Total: {formatMoney(sale.totalAmount)} ETB
                </p>

                <p>
                  Paid: {formatMoney(sale.paidAmount)} ETB
                </p>

                <p>
                  Remaining:{" "}
                  <strong style={{ color: "red" }}>
                    {formatMoney(balance)} ETB
                  </strong>
                </p>

                {renderPaymentForm(
                  sale._id,
                  balance,
                  () => receivePayment(sale),
                  "Receive Payment"
                )}
              </div>
            );
          })
      )}

      {/* =========================================
          SUPPLIER BALANCES
      ========================================= */}

      <h3>📦 Supplier Invoice Balances</h3>

      {purchases.filter(
        (purchase) => getBalance(purchase) > 0
      ).length === 0 ? (
        <p>No unpaid purchases.</p>
      ) : (
        purchases
          .filter((purchase) => getBalance(purchase) > 0)
          .map((purchase) => {
            const balance = getBalance(purchase);

            return (
              <div key={purchase._id} className="card">
                <h4>
                  {purchase.supplier?.name ||
                    purchase.supplierName ||
                    "Supplier"}
                </h4>

                <p>
                  Invoice: {purchase.invoiceNumber || "-"}
                </p>

                <p>
                  Total: {formatMoney(purchase.totalAmount)} ETB
                </p>

                <p>
                  Paid: {formatMoney(purchase.paidAmount)} ETB
                </p>

                <p>
                  Remaining:{" "}
                  <strong style={{ color: "#fd7e14" }}>
                    {formatMoney(balance)} ETB
                  </strong>
                </p>

                {renderPaymentForm(
                  purchase._id,
                  balance,
                  () => paySupplier(purchase),
                  "Pay Supplier"
                )}
              </div>
            );
          })
      )}

      {/* =========================================
          PAYMENT HISTORY
      ========================================= */}

      <button
        type="button"
        className="btn"
        style={{
          marginTop: 25,
          marginBottom: 15,
        }}
        onClick={() => setShowHistory((prev) => !prev)}
      >
        {showHistory
          ? "Hide Payment History"
          : "View Payment History"}
      </button>

      {showHistory && (
        <>
          <h3>📜 Financial Transaction History</h3>

          <div className="table-wrapper">
            <table className="table">
              <thead>
                <tr>
                  <th>Date</th>
                  <th>Transaction</th>
                  <th>Party</th>
                  <th>Account</th>
                  <th>Method</th>
                  <th>Amount</th>
                  <th>Reference No.</th>
                  <th>Description</th>
                </tr>
              </thead>

              <tbody>
                {transactions.length > 0 ? (
                  transactions.map((transaction) => (
                    <tr key={transaction._id}>
                      <td>
                        {transaction.transactionDate
                          ? new Date(
                              transaction.transactionDate
                            ).toLocaleString()
                          : transaction.createdAt
                          ? new Date(
                              transaction.createdAt
                            ).toLocaleString()
                          : "-"}
                      </td>

                      <td>
                        {transaction.transactionType || "-"}
                      </td>

                      <td>
                        {transaction.partyName ||
                          transaction.partyType ||
                          "-"}
                      </td>

                      <td>
                        {transaction.financialAccount?.accountName ||
                          "Account unavailable"}

                        {transaction.financialAccount?.accountType && (
                          <small style={{ display: "block" }}>
                            {transaction.financialAccount.accountType}
                          </small>
                        )}
                      </td>

                      <td>
                        {transaction.paymentMethod || "-"}
                      </td>

                      <td>
                        {formatMoney(transaction.amount)} ETB
                      </td>

                      <td>
                        {transaction.referenceNo || "-"}
                      </td>

                      <td>
                        {transaction.description || "-"}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="8" style={{ textAlign: "center" }}>
                      No financial transactions found.
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </>
      )}
    </div>
  );
}

export default BusinessBalances;
