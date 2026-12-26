import React, { useEffect, useState } from "react";
import axios from "axios";
import { useBusinessAuth } from "../context/BusinessAuthContext";

const API = "http://localhost:5000/api";

const SalePayment = ({
  saleId,
  onSaved,
  onCancel,
}) => {
  const { token } = useBusinessAuth();

  const [sale, setSale] = useState(null);
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    amount: "",
    method: "CASH",
    referenceNo: "",
    note: "",
  });

  useEffect(() => {
    if (saleId && token) {
      loadSale();
    }
  }, [saleId, token]);

  const loadSale = async () => {
    try {
      const res = await axios.get(
        `${API}/sales/${saleId}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setSale(res.data.sale);
    } catch (err) {
      console.error(err);

      setMessage(
        err.response?.data?.message ||
          "Failed to load sale"
      );
    }
  };

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const submitPayment = async (e) => {
    e.preventDefault();

    const amount = Number(form.amount);

    if (amount <= 0) {
      return setMessage("Invalid amount");
    }

    if (amount > sale.balance) {
      return setMessage(
        "Amount exceeds balance"
      );
    }

    try {
      setSaving(true);

      await axios.post(
        `${API}/sales/${saleId}/payments`,
        {
          amount,
          method: form.method,
          referenceNo: form.referenceNo,
          note: form.note,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      onSaved();
    } catch (err) {
      console.error(err);

      setMessage(
        err.response?.data?.message ||
          "Payment failed"
      );
    } finally {
      setSaving(false);
    }
  };

  if (!sale) {
    return <div>Loading...</div>;
  }

  return (
    <div className="dashboard">
      <h2>Receive Customer Payment</h2>

      {message && (
        <p style={{ color: "red" }}>
          {message}
        </p>
      )}

      <div className="card">
        <p>
          <strong>Sale No:</strong>{" "}
          {sale.saleNumber}
        </p>

        <p>
          <strong>Customer:</strong>{" "}
          {sale.customerName}
        </p>

        <p>
          <strong>Total Amount:</strong>{" "}
          {Number(
            sale.totalAmount
          ).toLocaleString()}
        </p>

        <p>
          <strong>Paid:</strong>{" "}
          {Number(
            sale.paidAmount
          ).toLocaleString()}
        </p>

        <p>
          <strong>Balance:</strong>{" "}
          {Number(
            sale.balance
          ).toLocaleString()}
        </p>
      </div>

      <form
        className="card"
        onSubmit={submitPayment}
      >
        <input
          type="number"
          name="amount"
          placeholder="Amount"
          value={form.amount}
          onChange={handleChange}
          required
        />

        <select
          name="method"
          value={form.method}
          onChange={handleChange}
        >
          <option value="CASH">
            CASH
          </option>

          <option value="BANK">
            BANK
          </option>

          <option value="TELEBIRR">
            TELEBIRR
          </option>
        </select>

        <input
          type="text"
          name="referenceNo"
          placeholder="Reference Number"
          value={form.referenceNo}
          onChange={handleChange}
        />

        <textarea
          name="note"
          placeholder="Payment Note"
          value={form.note}
          onChange={handleChange}
        />

        <button
          type="submit"
          disabled={saving}
        >
          {saving
            ? "Saving..."
            : "Receive Payment"}
        </button>

        <button
          type="button"
          onClick={onCancel}
        >
          Cancel
        </button>
      </form>
    </div>
  );
};

export default SalePayment;