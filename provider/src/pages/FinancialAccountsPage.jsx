import React, { useEffect, useState } from "react";
import axios from "axios";
import { useBusinessAuth } from "../context/BusinessAuthContext";

const API = "http://localhost:5000/api/financial-accounts";

const emptyForm = {
  accountName: "",
  accountType: "CASH",
  openingBalance: 0,
  accountNumber: "",
  bankName: "",
  branchName: "",
  currency: "ETB",
  description: "",
  isDefault: false,
};

const FinancialAccountsPage = () => {
  const { token } = useBusinessAuth();

  const [accounts, setAccounts] = useState([]);
  const [filteredAccounts, setFilteredAccounts] = useState([]);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [message, setMessage] = useState("");

  const [search, setSearch] = useState("");

  const [editingId, setEditingId] = useState(null);

  const [showForm, setShowForm] = useState(false);

  const [form, setForm] = useState(emptyForm);

  const config = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  useEffect(() => {
    if (token) {
      loadAccounts();
    }
  }, [token]);

  useEffect(() => {
    filterAccounts();
  }, [search, accounts]);

  const loadAccounts = async () => {
    try {
      setLoading(true);

      const res = await axios.get(API, config);

      setAccounts(res.data.accounts || []);
    } catch (err) {
      console.error(err);

      setMessage(
        err.response?.data?.message ||
          "Failed to load financial accounts."
      );
    } finally {
      setLoading(false);
    }
  };

  const filterAccounts = () => {
    const text = search.toLowerCase();

    const list = accounts.filter((a) => {
      return (
        a.accountName.toLowerCase().includes(text) ||
        a.accountType.toLowerCase().includes(text) ||
        (a.bankName || "").toLowerCase().includes(text)
      );
    });

    setFilteredAccounts(list);
  };

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;

    setForm({
      ...form,
      [name]:
        type === "checkbox"
          ? checked
          : value,
    });
  };

  const resetForm = () => {
    setEditingId(null);

    setForm(emptyForm);

    setShowForm(false);
  };

  const openCreate = () => {
    setEditingId(null);

    setForm(emptyForm);

    setShowForm(true);
  };

  const openEdit = (account) => {
    setEditingId(account._id);

    setForm({
      accountName: account.accountName,
      accountType: account.accountType,
      openingBalance: account.openingBalance,
      accountNumber: account.accountNumber || "",
      bankName: account.bankName || "",
      branchName: account.branchName || "",
      currency: account.currency,
      description: account.description || "",
      isDefault: account.isDefault,
    });

    setShowForm(true);
  };

  const saveAccount = async (e) => {
    e.preventDefault();

    try {
      setSaving(true);

      if (editingId) {
        await axios.put(
          `${API}/${editingId}`,
          form,
          config
        );

        setMessage("Account updated successfully.");
      } else {
        await axios.post(
          API,
          form,
          config
        );

        setMessage("Account created successfully.");
      }

      await loadAccounts();

      resetForm();
    } catch (err) {
      console.error(err);

      setMessage(
        err.response?.data?.message ||
          "Unable to save account."
      );
    } finally {
      setSaving(false);
    }
  };

  const deleteAccount = async (id) => {
    if (!window.confirm("Deactivate this account?")) return;

    try {
      await axios.delete(`${API}/${id}`, config);

      loadAccounts();
    } catch (err) {
      console.error(err);

      alert(
        err.response?.data?.message ||
          "Unable to delete account."
      );
    }
  };

  const setDefaultAccount = async (account) => {
    try {
      await axios.put(
        `${API}/${account._id}`,
        {
          ...account,
          isDefault: true,
        },
        config
      );

      loadAccounts();
    } catch (err) {
      console.error(err);

      alert(
        err.response?.data?.message ||
          "Unable to set default account."
      );
    }
  };

  const formatMoney = (value) =>
    Number(value || 0).toLocaleString("en-US", {
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    });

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
        <h2>Financial Accounts</h2>

        <button
          className="btn-primary"
          onClick={openCreate}
        >
          + New Account
        </button>
      </div>

      {message && (
        <div
          style={{
            background: "#eef",
            padding: 10,
            marginBottom: 15,
            borderRadius: 6,
          }}
        >
          {message}
        </div>
      )}

      <input
        type="text"
        placeholder="Search account..."
        value={search}
        onChange={(e) =>
          setSearch(e.target.value)
        }
        style={{
          width: 350,
          padding: 10,
          marginBottom: 20,
        }}
      />

      <table className="table">
        <thead>
          <tr>
            <th>Account</th>
            <th>Type</th>
            <th>Balance</th>
            <th>Currency</th>
            <th>Default</th>
            <th>Actions</th>
          </tr>
        </thead>

        <tbody>
          {loading ? (
            <tr>
              <td colSpan={6}>Loading...</td>
            </tr>
          ) : filteredAccounts.length === 0 ? (
            <tr>
              <td colSpan={6}>
                No financial accounts found.
              </td>
            </tr>
          ) : (
            filteredAccounts.map((acc) => (
              <tr key={acc._id}>
                <td>
                  <strong>{acc.accountName}</strong>

                  <br />

                  <small>
                    {acc.bankName}

                    {acc.accountNumber &&
                      ` (${acc.accountNumber})`}
                  </small>
                </td>

                <td>{acc.accountType}</td>

                <td>
                  {formatMoney(
                    acc.currentBalance
                  )}
                </td>

                <td>{acc.currency}</td>

                <td>
                  {acc.isDefault ? "✅" : ""}
                </td>

                <td>
                  <button
                    onClick={() =>
                      openEdit(acc)
                    }
                  >
                    Edit
                  </button>

                  {!acc.isDefault && (
                    <button
                      style={{
                        marginLeft: 5,
                      }}
                      onClick={() =>
                        setDefaultAccount(acc)
                      }
                    >
                      Default
                    </button>
                  )}

                  <button
                    style={{
                      marginLeft: 5,
                    }}
                    onClick={() =>
                      deleteAccount(acc._id)
                    }
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
            {showForm && (
        <div className="card">
          <h3>
            {editingId
              ? "Edit Financial Account"
              : "Create Financial Account"}
          </h3>

          <form onSubmit={saveAccount}>

            <div className="form-group">
              <label>Account Name</label>

              <input
                type="text"
                name="accountName"
                value={form.accountName}
                onChange={handleChange}
                required
              />
            </div>

            <div className="form-group">
              <label>Account Type</label>

              <select
                name="accountType"
                value={form.accountType}
                onChange={handleChange}
              >
                <option value="CASH">Cash</option>
                <option value="BANK">Bank</option>
                <option value="MOBILE_MONEY">
                  Mobile Money
                </option>
                <option value="POS">
                  POS
                </option>
                <option value="OTHER">
                  Other
                </option>
              </select>
            </div>

            <div className="form-group">
              <label>Opening Balance</label>

              <input
                type="number"
                name="openingBalance"
                value={form.openingBalance}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Bank Name</label>

              <input
                type="text"
                name="bankName"
                value={form.bankName}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Branch Name</label>

              <input
                type="text"
                name="branchName"
                value={form.branchName}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Account Number</label>

              <input
                type="text"
                name="accountNumber"
                value={form.accountNumber}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Currency</label>

              <input
                type="text"
                name="currency"
                value={form.currency}
                onChange={handleChange}
              />
            </div>

            <div className="form-group">
              <label>Description</label>

              <textarea
                name="description"
                value={form.description}
                onChange={handleChange}
              />
            </div>

            <div style={{ marginTop: 15 }}>
              <label>
                <input
                  type="checkbox"
                  name="isDefault"
                  checked={form.isDefault}
                  onChange={handleChange}
                />

                {" "}Default Account
              </label>
            </div>

            <div style={{ marginTop: 20 }}>

              <button
                type="submit"
                className="btn-primary"
                disabled={saving}
              >
                {saving
                  ? "Saving..."
                  : editingId
                  ? "Update Account"
                  : "Create Account"}
              </button>

              <button
                type="button"
                style={{ marginLeft: 10 }}
                onClick={resetForm}
              >
                Cancel
              </button>

            </div>

          </form>
        </div>
      )}
    </div>
  );
};

export default FinancialAccountsPage;