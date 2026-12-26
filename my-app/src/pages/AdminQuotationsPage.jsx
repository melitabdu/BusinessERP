import React, { useEffect, useState } from "react";
import axios from "axios";
import "./AdminQuotationsPage.css";

const AdminQuotationsPage = () => {
  const [quotations, setQuotations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");

  const token = localStorage.getItem("adminToken");

  useEffect(() => {
    loadQuotations();
  }, []);

  const loadQuotations = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/invitations/submitted",
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setQuotations(res.data);
    } catch (err) {
      setMessage("❌ Failed to load quotations");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p className="loading">Loading quotations...</p>;

  return (
    <div className="quotation-page">
      <h2>📑 Submitted Quotations</h2>
      {message && <p className="error">{message}</p>}

      {quotations.length === 0 ? (
        <p>No quotations submitted yet.</p>
      ) : (
        <div className="table-wrapper">
          <table className="quotation-table">
            <thead>
              <tr>
                <th>Business</th>
                <th>Procurement</th>
                <th>Bid Amount (ETB)</th>
                <th>Delivery (Days)</th>
                <th>Price Valid Until</th>
                <th>Remarks</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {quotations.map((inv) => {
                const q = inv.quotation;

                return (
                  <tr key={inv._id}>
                    <td>{inv.business?.name || "—"}</td>
                    <td>{inv.procurement?.title || "—"}</td>

                    <td>
                      {q?.bidAmount !== undefined
                        ? q.bidAmount.toLocaleString()
                        : "Not Submitted"}
                    </td>

                    <td>{q?.deliveryTimeDays ?? "—"}</td>

                    <td>
                      {q?.priceValidityUntil
                        ? new Date(q.priceValidityUntil).toDateString()
                        : "—"}
                    </td>

                    <td>{q?.remarks || "—"}</td>

                    <td>
                      <span className={`status ${inv.status}`}>
                        {inv.status}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
};

export default AdminQuotationsPage;
