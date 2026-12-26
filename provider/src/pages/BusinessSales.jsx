import React, { useEffect, useState } from "react";
import axios from "axios";
import { useBusinessAuth } from "../context/BusinessAuthContext";
import "./BusinessSales.css";

const API_BASE = "http://localhost:5000/api";

const PAYMENT_METHOD_TO_ACCOUNT_TYPE = {
  cash: "CASH",
  bank: "BANK",
  mobile: "MOBILE",
};

const BusinessSales = () => {
  const { token } = useBusinessAuth();

  /* ============================
      DATA
  ============================ */

  const [customers, setCustomers] = useState([]);
  const [stock, setStock] = useState([]);
  const [accounts, setAccounts] = useState([]);

  const [loading, setLoading] = useState(true);

  const [message, setMessage] = useState("");

  const [saleMode, setSaleMode] = useState("existing");

  /* ============================
      FORM
  ============================ */

  const [form, setForm] = useState({
    customerId: "",

    customerName: "",

    customerPhone: "",

    items: [],

    costs: [],

    paidAmount: "",

    paymentMethod: "cash",

    financialAccount: "",

    referenceNo: "",

    note: "",
  });

  /* ============================
      LOAD DATA
  ============================ */

  const loadData = async () => {
    if (!token) return;

    try {
      setLoading(true);

      const headers = {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      };

      const [
        customerRes,
        stockRes,
        accountRes,
      ] = await Promise.all([
        axios.get(
          `${API_BASE}/customers`,
          headers
        ),

        axios.get(
          `${API_BASE}/stock`,
          headers
        ),

        axios.get(
          `${API_BASE}/financial-accounts`,
          headers
        ),
      ]);

      setCustomers(customerRes.data);

      setStock(stockRes.data);

      setAccounts(
        accountRes.data.accounts || []
      );
    } catch (err) {
      console.error(err);

      setMessage(
        "❌ Failed to load data."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [token]);

  /* ============================
      FORM CHANGE
  ============================ */

  const handleChange = (e) => {
    const { name, value } =
      e.target;

    setForm((prev) => {
      const next = {
        ...prev,
        [name]: value,
      };

      if (name === "paymentMethod" && prev.financialAccount) {
        const targetType =
          PAYMENT_METHOD_TO_ACCOUNT_TYPE[value];
        const currentAcc = accounts.find(
          (a) => a._id === prev.financialAccount
        );
        if (
          currentAcc &&
          targetType &&
          currentAcc.accountType !== targetType
        ) {
          next.financialAccount = "";
        }
      }

      return next;
    });
  };

  /* ============================
      ADD ITEM
  ============================ */

  const addItem = (stockItem) => {
    if (
      form.items.find(
        (i) =>
          i.batchId ===
          stockItem.batchId
      )
    ) {
      return;
    }

    setForm((prev) => ({
      ...prev,

      items: [
        ...prev.items,

        {
          stockId:
            stockItem.stockId,

          productId:
            stockItem.productId,

          batchId:
            stockItem.batchId,

          itemName:
            stockItem.itemName,

          quantityAvailable:
            stockItem.quantityAvailable,

          quantity: 1,

          unitCost:
            stockItem.unitCost,

          unitSellPrice:
            stockItem.sellingPrice ||
            stockItem.unitCost,
        },
      ],
    }));
  };

  /* ============================
      UPDATE ITEM
  ============================ */

  const updateItem = (
    index,
    field,
    value
  ) => {
    const items = [...form.items];

    items[index][field] =
      Number(value);

    setForm({
      ...form,
      items,
    });
  };

  /* ============================
      REMOVE ITEM
  ============================ */

  const removeItem = (batchId) => {
    setForm({
      ...form,

      items: form.items.filter(
        (i) =>
          i.batchId !== batchId
      ),
    });
  };

  /* ============================
      COSTS
  ============================ */

  const addCost = () => {
    setForm({
      ...form,

      costs: [
        ...form.costs,

        {
          title: "",
          amount: 0,
          remark: "",
        },
      ],
    });
  };

  const updateCost = (
    index,
    field,
    value
  ) => {
    const costs = [...form.costs];

    costs[index][field] =
      field === "amount"
        ? Number(value)
        : value;

    setForm({
      ...form,
      costs,
    });
  };

  const removeCost = (index) => {
    const costs = [...form.costs];

    costs.splice(index, 1);

    setForm({
      ...form,
      costs,
    });
  };

  /* ============================
      CALCULATIONS
  ============================ */

  const totalRevenue = form.items.reduce(
    (sum, item) =>
      sum +
      item.quantity *
        item.unitSellPrice,
    0
  );

  const totalPurchaseCost = form.items.reduce(
    (sum, item) =>
      sum +
      item.quantity *
        item.unitCost,
    0
  );

  const totalExtraCost = form.costs.reduce(
    (sum, cost) =>
      sum +
      Number(cost.amount || 0),
    0
  );

  const totalProfit =
    totalRevenue -
    totalPurchaseCost -
    totalExtraCost;

  const paidAmount =
    Number(form.paidAmount) || 0;

  const balance =
    totalRevenue -
    paidAmount;

  const expectedAccountType =
    PAYMENT_METHOD_TO_ACCOUNT_TYPE[form.paymentMethod];

  const activeAccounts = accounts.filter(
    (a) => a.isActive !== false
  );

  const matchingAccounts = activeAccounts.filter(
    (a) => a.accountType === expectedAccountType
  );

  const selectableAccounts =
    matchingAccounts.length > 0
      ? matchingAccounts
      : activeAccounts;

  /* ============================
      VALIDATION
  ============================ */

  const validateSale = () => {
    if (!form.items.length) {
      setMessage(
        "❌ Please add items."
      );

      return false;
    }

    if (
      saleMode === "existing" &&
      !form.customerId
    ) {
      setMessage(
        "❌ Select customer."
      );

      return false;
    }

    if (
      saleMode === "new" &&
      !form.customerName.trim()
    ) {
      setMessage(
        "❌ Customer name required."
      );

      return false;
    }

    if (
      paidAmount > 0 &&
      !form.financialAccount
    ) {
      setMessage(
        "❌ Select receiving account."
      );

      return false;
    }

    if (paidAmount > totalRevenue) {
      setMessage(
        "❌ Payment cannot exceed total."
      );

      return false;
    }

    return true;
  };

  /* ============================
      SUBMIT SALE
  ============================ */

  const submitSale = async () => {
    if (!validateSale()) {
      return;
    }

    try {
      const headers = {
        headers: {
          Authorization:
            `Bearer ${token}`,
        },
      };

      const payload = {
        customerId:
          saleMode === "existing"
            ? form.customerId
            : undefined,

        customer:
          saleMode === "new"
            ? {
                name:
                  form.customerName,

                phone:
                  form.customerPhone,
              }
            : undefined,

        items:
          form.items.map(
            (item) => ({
              stockId:
                item.stockId,

              productId:
                item.productId,

              batchId:
                item.batchId,

              quantity:
                item.quantity,

              unitSellPrice:
                item.unitSellPrice,
            })
          ),

        costs:
          form.costs,

        paidAmount,

        paymentMethod:
          form.paymentMethod,

        financialAccountId:
          form.financialAccount || undefined,

        referenceNo:
          form.referenceNo,

        note:
          form.note,
      };

      await axios.post(
        `${API_BASE}/sales`,
        payload,
        headers
      );

      setMessage(
        "✅ Sale recorded successfully"
      );

      setForm({
        customerId: "",

        customerName: "",

        customerPhone: "",

        items: [],

        costs: [],

        paidAmount: "",

        paymentMethod: "cash",

        financialAccount: "",

        referenceNo: "",

        note: "",
      });

      await loadData();
    } catch (error) {
      console.error(error);

      setMessage(
        error.response?.data?.message ||
        "❌ Sale failed"
      );
    }
  };

  if (loading) {
    return <p>Loading sales data...</p>;
  }

  return (
    <div className="dashboard sales-dashboard">

      <h2>
        Create Sale
      </h2>

      {message && (
        <p className="message">
          {message}
        </p>
      )}

      {/* ============================
          CUSTOMER
      ============================ */}

      <div className="card">

        <h4>
          Customer
        </h4>

        <label>
          <input
            type="radio"
            checked={
              saleMode === "existing"
            }
            onChange={() =>
              setSaleMode("existing")
            }
          />

          Existing Customer
        </label>

        <label style={{marginLeft:"20px"}}>
          <input
            type="radio"
            checked={
              saleMode === "new"
            }
            onChange={() =>
              setSaleMode("new")
            }
          />

          New Customer
        </label>

        {
          saleMode === "existing"
          ?

          <select
            name="customerId"
            value={form.customerId}
            onChange={handleChange}
          >

            <option value="">
              Select Customer
            </option>

            {customers.map((c)=>(

              <option
                key={c._id}
                value={c._id}
              >

                {c.name}
                {" "}
                (Balance:
                {c.balance || 0})

              </option>

            ))}

          </select>

          :

          <>

            <input
              name="customerName"
              placeholder="Customer Name"
              value={form.customerName}
              onChange={handleChange}
            />

            <input
              name="customerPhone"
              placeholder="Phone"
              value={form.customerPhone}
              onChange={handleChange}
            />

          </>

        }

      </div>

      {/* ============================
          STOCK
      ============================ */}

      <div className="card">

        <h4>
          Available Stock
        </h4>

        {
          stock.map((item)=>(

            <div
              className="stock-item"
              key={item.batchId}
            >

              <div>

                <b>
                  {item.itemName}
                </b>

                <br />

                Qty:
                {item.quantityAvailable}

                <br />

                Cost:
                {item.unitCost}

              </div>

              <button
                className="btn-add"
                onClick={() =>
                  addItem(item)
                }
              >

                Add

              </button>

            </div>

          ))
        }

      </div>

      {/* ============================
          SALE ITEMS
      ============================ */}

      <div className="card">

        <h4>
          Items
        </h4>

        {
          form.items.map(
            (item,index)=>(

            <div
              className="row"
              key={item.batchId}
            >

              <b>
                {item.itemName}
              </b>

              <input
                type="number"
                min="1"
                max={
                  item.quantityAvailable
                }
                value={
                  item.quantity
                }
                onChange={(e)=>
                  updateItem(
                    index,
                    "quantity",
                    e.target.value
                  )
                }
              />

              <input
                type="number"
                value={
                  item.unitSellPrice
                }
                onChange={(e)=>
                  updateItem(
                    index,
                    "unitSellPrice",
                    e.target.value
                  )
                }
              />

              <button
                onClick={() =>
                  removeItem(
                    item.batchId
                  )
                }
              >
                ❌
              </button>

            </div>

          ))
        }

      </div>

      {/* ============================
          EXTRA COSTS
      ============================ */}

      <div className="card">

        <h4>
          Additional Costs
        </h4>

        <button
          className="btn-secondary"
          onClick={addCost}
        >

          + Add Cost

        </button>

        {
          form.costs.map(
            (cost,index)=>(

            <div
              className="row"
              key={index}
            >

              <input
                placeholder="Title"
                value={
                  cost.title
                }
                onChange={(e)=>
                  updateCost(
                    index,
                    "title",
                    e.target.value
                  )
                }
              />

              <input
                type="number"
                placeholder="Amount"
                value={
                  cost.amount
                }
                onChange={(e)=>
                  updateCost(
                    index,
                    "amount",
                    e.target.value
                  )
                }
              />

              <input
                placeholder="Remark"
                value={
                  cost.remark
                }
                onChange={(e)=>
                  updateCost(
                    index,
                    "remark",
                    e.target.value
                  )
                }
              />

              <button
                onClick={() =>
                  removeCost(index)
                }
              >
                ❌
              </button>

            </div>

          ))
        }

      </div>

      {/* ============================
          PAYMENT
      ============================ */}

      <div className="card">

        <h4>
          Payment
        </h4>

        <input
          type="number"
          name="paidAmount"
          placeholder="Amount Received"
          value={
            form.paidAmount
          }
          onChange={handleChange}
        />

        <select
          name="paymentMethod"
          value={
            form.paymentMethod
          }
          onChange={handleChange}
        >
          <option value="cash">Cash</option>
          <option value="bank">Bank</option>
          <option value="mobile">Mobile</option>
        </select>

        <select
          name="financialAccount"
          value={
            form.financialAccount
          }
          onChange={handleChange}
        >

          <option value="">
            Select Account
          </option>

          {
            selectableAccounts.map(
              (account)=>(

              <option
                key={account._id}
                value={account._id}
              >

                {account.accountName}
                {" "}
                (
                {account.currentBalance}
                ETB)

              </option>

            ))
          }

        </select>

        <input
          name="referenceNo"
          placeholder="Reference No"
          value={
            form.referenceNo
          }
          onChange={handleChange}
        />

        <textarea
          name="note"
          placeholder="Note"
          value={
            form.note
          }
          onChange={handleChange}
        />

      </div>

      {/* ============================
          SUMMARY
      ============================ */}

      <div className="summary">

        <p>
          Revenue:
          {" "}
          {totalRevenue.toFixed(2)}
        </p>

        <p>
          Purchase Cost:
          {" "}
          {totalPurchaseCost.toFixed(2)}
        </p>

        <p>
          Extra Cost:
          {" "}
          {totalExtraCost.toFixed(2)}
        </p>

        <p>
          <b>
            Profit:
            {" "}
            {totalProfit.toFixed(2)}
          </b>
        </p>

        <hr />

        <p>
          Paid:
          {" "}
          {paidAmount.toFixed(2)}
        </p>

        <p>
          Balance:
          {" "}
          {balance.toFixed(2)}
        </p>

      </div>

      <button
        className="btn-primary"
        onClick={submitSale}
      >

        Save Sale

      </button>

    </div>
  );
};

export default BusinessSales;