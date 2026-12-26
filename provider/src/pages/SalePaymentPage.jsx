
import React, { useEffect, useState } from "react";
import axios from "axios";
import { useBusinessAuth } from "../context/BusinessAuthContext";

const API = "http://localhost:5000/api";

const ReceiveSalePayment = ({ saleId, onSaved, onCancel }) => {
  const { token } = useBusinessAuth();

  const [sale, setSale] = useState(null);
  const [accounts, setAccounts] = useState([]);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  const [form, setForm] = useState({
    amount: "",
    method: "CASH",
    financialAccount: "",
    referenceNo: "",
    note: "",
  });

  const headers = {
    Authorization: `Bearer ${token}`,
  };

  // Match payment method to financial account type
  const getAccountType = (method) => {
    const accountTypes = {
      CASH: "CASH",
      BANK: "BANK",
      MOBILE: "MOBILE",
      POS: "POS",
      CHEQUE: "BANK",
    };

    return accountTypes[method];
  };

  // Load sale and financial accounts
  useEffect(() => {
    if (!saleId || !token) return;

    const loadData = async () => {
      setLoading(true);
      setMessage("");

      try {
        const [saleRes, accountRes] = await Promise.all([
          axios.get(`${API}/sales/${saleId}`, { headers }),
          axios.get(`${API}/financial-accounts`, { headers }),
        ]);

        setSale(saleRes.data.sale);

        const accountData = accountRes.data;

        const accountList = Array.isArray(accountData)
          ? accountData
          : accountData.accounts ||
            accountData.financialAccounts ||
            accountData.data ||
            [];

        const activeAccounts = accountList.filter(
          (account) => account.isActive !== false
        );

        setAccounts(activeAccounts);

        const cashAccounts = activeAccounts.filter(
          (account) => account.accountType === "CASH"
        );

        const defaultAccount =
          cashAccounts.find((account) => account.isDefault) ||
          cashAccounts[0];

        if (defaultAccount) {
          setForm((previous) => ({
            ...previous,
            financialAccount: defaultAccount._id,
          }));
        }
      } catch (err) {
        console.error("Payment form loading error:", err);

        setMessage(
          err.response?.data?.message ||
            "Failed to load sale or financial accounts."
        );
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [saleId, token]);

  // Filter accounts according to selected payment method
  const filteredAccounts = accounts.filter(
    (account) =>
      account.accountType === getAccountType(form.method)
  );

  // Update form fields
  const handleChange = (e) => {
    const { name, value } = e.target;

    if (name === "method") {
      const matchingAccounts = accounts.filter(
        (account) => account.accountType === getAccountType(value)
      );

      const defaultAccount =
        matchingAccounts.find((account) => account.isDefault) ||
        matchingAccounts[0];

      setForm((previous) => ({
        ...previous,
        method: value,
        financialAccount: defaultAccount?._id || "",
      }));

      setMessage("");
      return;
    }

    setForm((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  // Submit payment
  const submitPayment = async (e) => {
    e.preventDefault();
    setMessage("");

    const amount = Number(form.amount);

    if (!sale) {
      return setMessage("Sale information is unavailable.");
    }

    if (!Number.isFinite(amount) || amount <= 0) {
      return setMessage("Please enter a valid payment amount.");
    }

    if (amount > Number(sale.balance)) {
      return setMessage("Amount exceeds the outstanding balance.");
    }

    if (!form.financialAccount) {
      return setMessage(
        "Please select a financial account for this payment."
      );
    }

    try {
      setSaving(true);

      await axios.post(
        `${API}/sales/${saleId}/payments`,
        {
          amount,
          paymentMethod: form.method,
          financialAccount: form.financialAccount,
          referenceNo: form.referenceNo,
          note: form.note,
        },
        { headers }
      );

      onSaved();
    } catch (err) {
      console.error("Payment submission error:", err);

      setMessage(
        err.response?.data?.message || "Payment failed."
      );
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return <div className="dashboard">Loading payment information...</div>;
  }

  if (!sale) {
    return (
      <div className="dashboard">
        <p>{message || "Sale could not be loaded."}</p>
        <button type="button" onClick={onCancel}>
          Cancel
        </button>
      </div>
    );
  }

  return (
    <div className="dashboard">
      <h2>Receive Sale Payment</h2>

      {message && (
        <p style={{ color: "red", marginBottom: "15px" }}>
          {message}
        </p>
      )}

      <div className="card">
        <p>
          <strong>Sale:</strong> {sale.saleNumber}
        </p>

        <p>
          <strong>Customer:</strong> {sale.customerName}
        </p>

        <p>
          <strong>Total Amount:</strong>{" "}
          {Number(sale.totalAmount).toLocaleString()} ETB
        </p>

        <p>
          <strong>Already Paid:</strong>{" "}
          {Number(sale.paidAmount || 0).toLocaleString()} ETB
        </p>

        <p>
          <strong>Outstanding Balance:</strong>{" "}
          {Number(sale.balance).toLocaleString()} ETB
        </p>
      </div>

      <form className="card" onSubmit={submitPayment}>
        <label>Payment Amount</label>

        <input
          type="number"
          name="amount"
          placeholder="Enter amount"
          min="0.01"
          max={sale.balance}
          step="0.01"
          value={form.amount}
          onChange={handleChange}
          required
        />

        <label>Payment Method</label>

        <select
          name="method"
          value={form.method}
          onChange={handleChange}
          required
        >
          <option value="CASH">Cash</option>
          <option value="BANK">Bank Transfer</option>
          <option value="MOBILE">Telebirr / Mobile Money</option>
          <option value="POS">POS</option>
          <option value="CHEQUE">Cheque</option>
        </select>

        <label>Receive Into Account</label>

        <select
          name="financialAccount"
          value={form.financialAccount}
          onChange={handleChange}
          required
        >
          <option value="">Select financial account</option>

          {filteredAccounts.map((account) => (
            <option key={account._id} value={account._id}>
              {account.accountName}
              {account.isDefault ? " (Default)" : ""}
            </option>
          ))}
        </select>

        {filteredAccounts.length === 0 && (
          <p style={{ color: "red" }}>
            No active {getAccountType(form.method)} account found.
            Please create or activate one in Financial Accounts.
          </p>
        )}

        <label>Reference Number</label>

        <input
          type="text"
          name="referenceNo"
          placeholder="Transaction/reference number"
          value={form.referenceNo}
          onChange={handleChange}
        />

        <label>Note</label>

        <textarea
          name="note"
          placeholder="Payment note"
          value={form.note}
          onChange={handleChange}
        />

        <button
          type="submit"
          disabled={
            saving ||
            filteredAccounts.length === 0 ||
            !form.financialAccount
          }
        >
          {saving ? "Processing Payment..." : "Receive Payment"}
        </button>

        <button
          type="button"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </button>
      </form>
    </div>
  );
};

export default ReceiveSalePayment;
