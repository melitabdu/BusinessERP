import React, {
  useEffect,
  useMemo,
  useState,
} from "react";
import axios from "axios";
import { useBusinessAuth } from "../context/BusinessAuthContext";

const API = "http://localhost:5000/api";

const BusinessPurchases = () => {
  const { token } = useBusinessAuth();

  const [message, setMessage] = useState("");

  const [saving, setSaving] = useState(false);

  const [suppliers, setSuppliers] = useState([]);

  const [accounts, setAccounts] = useState([]);

  const [supplierMode, setSupplierMode] =
    useState("existing");

  const [form, setForm] = useState({
    invoiceNumber: `PI-${Date.now()}`,

    supplierId: "",

    supplierName: "",

    invoiceDate: new Date()
      .toISOString()
      .slice(0, 10),

    additionalCosts: "",

    paidAmount: "",

    paymentMethod: "CASH",

    financialAccount: "",

    remark: "",
  });

  const [items, setItems] = useState([
    {
      productName: "",

      quantity: "",

      unitPrice: "",
    },
  ]);

  /* =====================================
      LOAD SUPPLIERS
  ===================================== */

  useEffect(() => {
    if (!token) return;

    axios
      .get(`${API}/suppliers`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      })
      .then((res) => setSuppliers(res.data))
      .catch(console.error);
  }, [token]);

  /* =====================================
      LOAD FINANCIAL ACCOUNTS
  ===================================== */

 useEffect(() => {
  if (!token) return;

  axios
    .get(`${API}/financial-accounts`, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
    })
    .then((res) => {
      console.log(res.data);

      const accounts = res.data.accounts || [];

      setAccounts(accounts);

      if (accounts.length > 0) {
        setForm((prev) => ({
          ...prev,
          financialAccount: accounts[0]._id,
        }));
      }
    })
    .catch(console.error);
}, [token]);  /* =====================================
      FORM CHANGE
  ===================================== */

  const handleFormChange = (e) => {
    setForm((prev) => ({
      ...prev,
      [e.target.name]:
        e.target.value,
    }));
  };

  /* =====================================
      ITEM CHANGE
  ===================================== */

  const handleItemChange = (
    index,
    field,
    value
  ) => {
    const copy = [...items];

    copy[index][field] = value;

    setItems(copy);
  };

  const addItem = () => {
    setItems([
      ...items,
      {
        productName: "",
        quantity: "",
        unitPrice: "",
      },
    ]);
  };

  const removeItem = (index) => {
    setItems(
      items.filter(
        (_, i) => i !== index
      )
    );
  };
    /* =====================================
      TOTALS
  ===================================== */

  const subtotal = useMemo(() => {
    return items.reduce((sum, item) => {
      return (
        sum +
        Number(item.quantity || 0) *
          Number(item.unitPrice || 0)
      );
    }, 0);
  }, [items]);

  const additionalCosts = Number(
    form.additionalCosts || 0
  );

  const paidAmount = Number(
    form.paidAmount || 0
  );

  const totalAmount =
    subtotal + additionalCosts;

  const balance =
    totalAmount - paidAmount;

  /* =====================================
      SUBMIT
  ===================================== */

  const handleSubmit = async (e) => {
    e.preventDefault();

    setMessage("");

    //----------------------------------
    // Supplier Validation
    //----------------------------------

    if (
      supplierMode === "existing" &&
      !form.supplierId
    ) {
      return setMessage(
        "Please select a supplier."
      );
    }

    if (
      supplierMode === "new" &&
      !form.supplierName.trim()
    ) {
      return setMessage(
        "Supplier name is required."
      );
    }

    //----------------------------------
    // Items Validation
    //----------------------------------

    if (
      items.length === 0
    ) {
      return setMessage(
        "Please add at least one item."
      );
    }

    for (const item of items) {
      if (!item.productName.trim()) {
        return setMessage(
          "Product name is required."
        );
      }

      if (
        Number(item.quantity) <= 0
      ) {
        return setMessage(
          `Invalid quantity for ${item.productName}`
        );
      }

      if (
        Number(item.unitPrice) < 0
      ) {
        return setMessage(
          `Invalid price for ${item.productName}`
        );
      }
    }

    //----------------------------------
    // Paid Validation
    //----------------------------------

    if (
      paidAmount > totalAmount
    ) {
      return setMessage(
        "Paid amount cannot exceed total."
      );
    }

    //----------------------------------
    // Financial Account Validation
    //----------------------------------

    if (
      paidAmount > 0 &&
      !form.financialAccount
    ) {
      return setMessage(
        "Select financial account."
      );
    }

    //----------------------------------
    // Build Payload
    //----------------------------------

    const payload = {
      invoiceNumber:
        form.invoiceNumber,

      supplierId:
        supplierMode ===
        "existing"
          ? form.supplierId
          : undefined,

      supplierName:
        supplierMode ===
        "new"
          ? form.supplierName
          : undefined,

      invoiceDate:
        form.invoiceDate,

      additionalCosts,

      paidAmount,

      paymentMethod:
        form.paymentMethod,

      financialAccount:
        form.financialAccount,

      remark:
        form.remark,

      items,
    };

    try {
      setSaving(true);

      const res =
        await axios.post(
          `${API}/purchases`,
          payload,
          {
            headers: {
              Authorization: `Bearer ${token}`,
            },
          }
        );

      setMessage(
        `✅ ${res.data.message}`
      );

      //----------------------------------
      // Reset Form
      //----------------------------------

      setItems([
        {
          productName: "",
          quantity: "",
          unitPrice: "",
        },
      ]);

      setForm({
        invoiceNumber:
          `PI-${Date.now()}`,

        supplierId: "",

        supplierName: "",

        invoiceDate:
          new Date()
            .toISOString()
            .slice(0, 10),

        additionalCosts: "",

        paidAmount: "",

        paymentMethod:
          "CASH",

        financialAccount:
          accounts.length
            ? accounts[0]._id
            : "",

        remark: "",
      });
    } catch (err) {
      setMessage(
        err.response?.data
          ?.message ||
          "Failed to save purchase."
      );
    } finally {
      setSaving(false);
    }
  };
    return (
    <div className="dashboard">

      <h2>Purchase Invoice</h2>

      {message && (
        <div className="alert">
          {message}
        </div>
      )}

      <form
        className="card"
        onSubmit={handleSubmit}
      >

        <div className="grid">

          <div>

            <label>
              Invoice Number
            </label>

            <input
              name="invoiceNumber"
              value={form.invoiceNumber}
              onChange={handleFormChange}
            />

          </div>

          <div>

            <label>
              Invoice Date
            </label>

            <input
              type="date"
              name="invoiceDate"
              value={form.invoiceDate}
              onChange={handleFormChange}
            />

          </div>

        </div>

        <hr />

        <h3>Supplier</h3>

        <div>

          <label>

            <input
              type="radio"
              checked={
                supplierMode ===
                "existing"
              }
              onChange={() =>
                setSupplierMode(
                  "existing"
                )
              }
            />

            Existing Supplier

          </label>

          <label
            style={{
              marginLeft: 20,
            }}
          >

            <input
              type="radio"
              checked={
                supplierMode ===
                "new"
              }
              onChange={() =>
                setSupplierMode(
                  "new"
                )
              }
            />

            New Supplier

          </label>

        </div>

        {supplierMode ===
        "existing" ? (

          <select
            name="supplierId"
            value={form.supplierId}
            onChange={handleFormChange}
          >

            <option value="">
              Select Supplier
            </option>

            {suppliers.map(
              (supplier) => (

                <option
                  key={supplier._id}
                  value={supplier._id}
                >
                  {supplier.name}
                </option>

              )
            )}

          </select>

        ) : (

          <input
            name="supplierName"
            placeholder="Supplier Name"
            value={
              form.supplierName
            }
            onChange={
              handleFormChange
            }
          />

        )}

        <hr />

        <h3>Items</h3>

        {items.map(
          (item, index) => (

            <div
              key={index}
              className="row"
            >

              <input
                placeholder="Product"
                value={
                  item.productName
                }
                onChange={(e) =>
                  handleItemChange(
                    index,
                    "productName",
                    e.target.value
                  )
                }
              />

              <input
                type="number"
                placeholder="Quantity"
                value={
                  item.quantity
                }
                onChange={(e) =>
                  handleItemChange(
                    index,
                    "quantity",
                    e.target.value
                  )
                }
              />

              <input
                type="number"
                placeholder="Unit Price"
                value={
                  item.unitPrice
                }
                onChange={(e) =>
                  handleItemChange(
                    index,
                    "unitPrice",
                    e.target.value
                  )
                }
              />

              {items.length > 1 && (

                <button
                  type="button"
                  onClick={() =>
                    removeItem(index)
                  }
                >
                  ❌
                </button>

              )}

            </div>

          )
        )}

        <button
          type="button"
          onClick={addItem}
        >
          ➕ Add Item
        </button>

        <hr />
                <h3>Payment</h3>

        <div className="grid">

          <div>
            <label>Additional Costs</label>

            <input
              type="number"
              name="additionalCosts"
              value={form.additionalCosts}
              onChange={handleFormChange}
            />
          </div>

          <div>
            <label>Paid Amount</label>

            <input
              type="number"
              name="paidAmount"
              value={form.paidAmount}
              onChange={handleFormChange}
            />
          </div>

        </div>

        <div className="grid">

          <div>

            <label>
              Payment Method
            </label>

            <select
              name="paymentMethod"
              value={form.paymentMethod}
              onChange={handleFormChange}
            >

              <option value="CASH">
                Cash
              </option>

              <option value="BANK_TRANSFER">
                Bank Transfer
              </option>

              <option value="CHEQUE">
                Cheque
              </option>

              <option value="POS">
                POS
              </option>

              <option value="MOBILE">
                Mobile
              </option>

            </select>

          </div>

          <div>

            <label>
              Financial Account
            </label>

            <select
              name="financialAccount"
              value={
                form.financialAccount
              }
              onChange={
                handleFormChange
              }
            >

              <option value="">
                Select Account
              </option>

              {accounts.map(
                (account) => (

                  <option
                    key={account._id}
                    value={account._id}
                  >
                    {account.accountName}
                  </option>

                )
              )}

            </select>

          </div>

        </div>

        <label>
          Remark
        </label>

        <textarea
          name="remark"
          rows={3}
          value={form.remark}
          onChange={handleFormChange}
        />

        <hr />

        <div className="totals">

          <p>
            <strong>
              Subtotal:
            </strong>{" "}
            {subtotal.toFixed(2)}
          </p>

          <p>
            <strong>
              Additional Costs:
            </strong>{" "}
            {additionalCosts.toFixed(2)}
          </p>

          <p>
            <strong>
              Total:
            </strong>{" "}
            {totalAmount.toFixed(2)}
          </p>

          <p>
            <strong>
              Paid:
            </strong>{" "}
            {paidAmount.toFixed(2)}
          </p>

          <p>
            <strong>
              Balance:
            </strong>{" "}
            {balance.toFixed(2)}
          </p>

        </div>

        <button
          type="submit"
          disabled={saving}
        >
          {saving
            ? "Saving Purchase..."
            : "Save Purchase"}
        </button>

      </form>

    </div>
  );
};

export default BusinessPurchases;