import React, { useEffect, useState } from "react";
import axios from "axios";

const InviteBusinessesModal = ({ procurementId, onClose }) => {
  const [businesses, setBusinesses] = useState([]);
  const [selectedBusinesses, setSelectedBusinesses] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const adminToken = localStorage.getItem("adminToken");

  const authConfig = {
    headers: {
      Authorization: `Bearer ${adminToken}`,
    },
  };

  /* ===============================
     LOAD ALL BUSINESSES
  =============================== */
  useEffect(() => {
    const loadBusinesses = async () => {
      try {
        const res = await axios.get(
          "http://localhost:5000/api/businesses",
          authConfig
        );
        setBusinesses(res.data);
      } catch (err) {
        console.error(err);
        setMessage("❌ Failed to load businesses");
      }
    };

    loadBusinesses();
  }, []);

  /* ===============================
     HANDLE CHECKBOX
  =============================== */
  const toggleBusiness = (id) => {
    setSelectedBusinesses((prev) =>
      prev.includes(id)
        ? prev.filter((b) => b !== id)
        : [...prev, id]
    );
  };

  /* ===============================
     SEND INVITATIONS
  =============================== */
  const sendInvitations = async () => {
    if (!procurementId || selectedBusinesses.length === 0) {
      return setMessage("❌ Procurement ID and business IDs are required");
    }

    setLoading(true);
    setMessage("");

    try {
      await axios.post(
        "http://localhost:5000/api/invitations",
        {
          procurementId,
          businessIds: selectedBusinesses,
        },
        authConfig
      );

      setMessage("✅ Invitations sent successfully");
      setSelectedBusinesses([]);
      onClose();
    } catch (err) {
      console.error(err);
      setMessage(
        err.response?.data?.message ||
          "❌ Failed to send invitations"
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="modal-overlay">
      <div className="modal-content">
        <h3>Invite Businesses</h3>
        {message && <p className="form-message">{message}</p>}

        <ul className="business-list">
          {businesses.map((b) => (
            <li key={b._id}>
              <label>
                <input
                  type="checkbox"
                  checked={selectedBusinesses.includes(b._id)}
                  onChange={() => toggleBusiness(b._id)}
                />
                {b.name} ({b.category})
              </label>
            </li>
          ))}
        </ul>

        <div className="modal-actions">
          <button onClick={sendInvitations} disabled={loading}>
            {loading ? "Sending..." : "Send Invitations"}
          </button>
          <button onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default InviteBusinessesModal;
