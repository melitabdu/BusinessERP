import React, {
  useEffect,
  useState,
} from "react";
import axios from "axios";
import { useBusinessAuth } from "../context/BusinessAuthContext";

const API =
  "http://localhost:5000/api";

const PurchasePaymentPage = ({
  purchaseId,
  onSaved,
  onCancel,
}) => {
  const { token } =
    useBusinessAuth();

  const [purchase, setPurchase] =
    useState(null);

  const [accounts, setAccounts] =
    useState([]);

  const [message, setMessage] =
    useState("");

  const [saving, setSaving] =
    useState(false);

  const [form, setForm] =
    useState({
      amount: "",
      method: "CASH",
      financialAccount: "",
      referenceNo: "",
      note: "",
    });

  //----------------------------------
  // Load Purchase
  //----------------------------------

  useEffect(() => {
    if (purchaseId && token) {
      loadPurchase();
    }
  }, [purchaseId, token]);

  //----------------------------------
  // Load Financial Accounts
  //----------------------------------

  useEffect(() => {
    if (!token) return;

    axios
      .get(
        `${API}/financial-accounts`,
        {
          headers: {
            Authorization:
              `Bearer ${token}`,
          },
        }
      )
      .then((res) => {
        const list =
          Array.isArray(res.data)
            ? res.data
            : res.data.accounts ||
              [];

        setAccounts(list);

        if (list.length > 0) {
          setForm((prev) => ({
            ...prev,
            financialAccount:
              list[0]._id,
          }));
        }
      })
      .catch(console.error);
  }, [token]);

  //----------------------------------
  // Load Purchase
  //----------------------------------

  const loadPurchase =
    async () => {
      try {
        const res =
          await axios.get(
            `${API}/purchases/${purchaseId}`,
            {
              headers: {
                Authorization:
                  `Bearer ${token}`,
              },
            }
          );

        setPurchase(
          res.data.purchase
        );
      } catch (err) {
        console.error(err);

        setMessage(
          err.response?.data
            ?.message ||
            "Failed to load purchase"
        );
      }
    };

  //----------------------------------
  // Handle Change
  //----------------------------------

  const handleChange = (
    e
  ) => {
    setForm({
      ...form,
      [e.target.name]:
        e.target.value,
    });
  };
   //----------------------------------
  // Submit Payment
  //----------------------------------

  const submitPayment =
    async (e) => {
      e.preventDefault();

      setMessage("");

      const amount = Number(
        form.amount
      );

      if (amount <= 0) {
        return setMessage(
          "Invalid payment amount."
        );
      }

      if (
        amount >
        purchase.balance
      ) {
        return setMessage(
          "Amount exceeds purchase balance."
        );
      }

      if (
        !form.financialAccount
      ) {
        return setMessage(
          "Please select a financial account."
        );
      }

      try {
        setSaving(true);

        await axios.post(
          `${API}/purchases/${purchaseId}/payments`,
          {
            amount,

            method:
              form.method,

            financialAccount:
              form.financialAccount,

            referenceNo:
              form.referenceNo,

            note:
              form.note,
          },
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

        setMessage(
          "Payment saved successfully."
        );

        if (onSaved) {
          onSaved();
        }
      } catch (err) {
        console.error(err);

        setMessage(
          err.response?.data
            ?.message ||
            "Payment failed."
        );
      } finally {
        setSaving(false);
      }
    };

  //----------------------------------
  // Loading
  //----------------------------------

  if (!purchase) {
    return (
      <div>
        Loading...
      </div>
    );
  }
    return (
    <div className="dashboard">
      <h2>Purchase Payment</h2>

      {message && (
        <p>{message}</p>
      )}

      <div className="card">
        <p>
          <strong>
            Invoice:
          </strong>{" "}
          {purchase.invoiceNumber}
        </p>

        <p>
          <strong>
            Supplier:
          </strong>{" "}
          {purchase.supplier?.name}
        </p>

        <p>
          <strong>
            Total:
          </strong>{" "}
          {purchase.totalAmount}
        </p>

        <p>
          <strong>
            Paid:
          </strong>{" "}
          {purchase.paidAmount}
        </p>

        <p>
          <strong>
            Balance:
          </strong>{" "}
          {purchase.balance}
        </p>
      </div>

      <form
        className="card"
        onSubmit={submitPayment}
      >
        <input
          type="number"
          name="amount"
          placeholder="Payment Amount"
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

         <option value="BANK_TRANSFER">
  Bank Transfer
</option>

          <option value="TELEBIRR">
            TELEBIRR
          </option>
        </select>

        <select
          name="financialAccount"
          value={form.financialAccount}
          onChange={handleChange}
          required
        >
          <option value="">
            Select Financial Account
          </option>

          {accounts.map(
            (account) => (
              <option
                key={account._id}
                value={account._id}
              >
                {account.accountName}
                {" - "}
                {account.accountType}
              </option>
            )
          )}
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
          placeholder="Note"
          value={form.note}
          onChange={handleChange}
        />

        <div
          style={{
            display: "flex",
            gap: "10px",
            marginTop: "15px",
          }}
        >
          <button
            type="submit"
            disabled={saving}
          >
            {saving
              ? "Saving..."
              : "Save Payment"}
          </button>

          <button
            type="button"
            onClick={onCancel}
          >
            Cancel
          </button>
        </div>
      </form>
    </div>
  );
};

export default PurchasePaymentPage;