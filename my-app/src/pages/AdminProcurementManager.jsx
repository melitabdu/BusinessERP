import React, { useEffect, useState } from "react";
import axios from "axios";
import InviteBusinessesModal from "./InviteBusinessesModal";

const AdminProcurementManager = () => {
  const [procurements, setProcurements] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [inviteFor, setInviteFor] = useState(null);

  const [form, setForm] = useState({
    title: "",
    category: "",
    description: "",
    budget: "",
    deadline: "",
    type: "invited",
  });

  const [files, setFiles] = useState([]);
  const adminToken = localStorage.getItem("adminToken");

  const authConfig = {
    headers: {
      Authorization: `Bearer ${adminToken}`,
    },
  };

  /* ===============================
     LOAD PROCUREMENTS
  =============================== */
  useEffect(() => {
    if (adminToken) loadProcurements();
    else setMessage("❌ Admin not authenticated");
  }, []);

  const loadProcurements = async () => {
    try {
      const res = await axios.get(
        "http://localhost:5000/api/procurements",
        authConfig
      );
      setProcurements(res.data);
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to load procurements");
    }
  };

  /* ===============================
     FORM HANDLERS
  =============================== */
  const handleChange = (e) =>
    setForm({ ...form, [e.target.name]: e.target.value });

  const handleFileChange = (e) =>
    setFiles(Array.from(e.target.files));

  /* ===============================
     CREATE PROCUREMENT
  =============================== */
  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    try {
      const formData = new FormData();
      Object.entries(form).forEach(([key, value]) =>
        formData.append(key, value)
      );
      files.forEach((file) => formData.append("documents", file));

      const res = await axios.post(
        "http://localhost:5000/api/procurements",
        formData,
        authConfig
      );

      setProcurements((prev) => [res.data, ...prev]);
      setMessage("✅ Procurement created successfully");

      setForm({
        title: "",
        category: "",
        description: "",
        budget: "",
        deadline: "",
        type: "invited",
      });
      setFiles([]);
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to create procurement");
    } finally {
      setLoading(false);
    }
  };

  /* ===============================
     UPDATE PROCUREMENT STATUS
  =============================== */
  const updateStatus = async (id, status) => {
    const validStatuses = [
      "draft",
      "published",
      "closed",
      "awarded",
      "archived",
    ];
    if (!validStatuses.includes(status)) {
      return setMessage(`❌ Invalid status: ${status}`);
    }

    try {
      await axios.patch(
        `http://localhost:5000/api/procurements/${id}/status`,
        { status },
        authConfig
      );

      setProcurements((prev) =>
        prev.map((p) => (p._id === id ? { ...p, status } : p))
      );
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to update status");
    }
  };

  /* ===============================
     OPEN SEALED BIDS
  =============================== */
  const openBids = async (procurementId) => {
    if (!window.confirm("Open sealed bids? This action cannot be undone.")) return;

    try {
      await axios.patch(
        `http://localhost:5000/api/invitations/open/${procurementId}`,
        {},
        authConfig
      );
      setMessage("✅ Bids opened successfully");
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to open bids");
    }
  };

  /* ===============================
     ARCHIVE PROCUREMENT
  =============================== */
  const archiveProcurement = async (id) => {
    if (!window.confirm("Archive this procurement?")) return;

    try {
      await axios.patch(
        `http://localhost:5000/api/procurements/${id}/archive`,
        {},
        authConfig
      );
      setProcurements((prev) => prev.filter((p) => p._id !== id));
      setMessage("✅ Procurement archived");
    } catch (err) {
      console.error(err);
      setMessage("❌ Failed to archive procurement");
    }
  };

  /* ===============================
     RENDER
  =============================== */
  return (
    <div className="admin-container">
      <h2>Procurement Management</h2>
      {message && <p className="form-message">{message}</p>}

      {/* CREATE PROCUREMENT FORM */}
      <form
        onSubmit={handleSubmit}
        className="admin-form"
        encType="multipart/form-data"
      >
        <input
          name="title"
          placeholder="Title"
          value={form.title}
          onChange={handleChange}
          required
        />
        <input
          name="category"
          placeholder="Category"
          value={form.category}
          onChange={handleChange}
          required
        />
        <input
          type="number"
          name="budget"
          placeholder="Budget (ETB)"
          value={form.budget}
          onChange={handleChange}
          required
        />
        <input
          type="date"
          name="deadline"
          value={form.deadline}
          onChange={handleChange}
          required
        />
        <select name="type" value={form.type} onChange={handleChange}>
          <option value="invited">Invited</option>
          <option value="open">Open</option>
        </select>
        <textarea
          name="description"
          placeholder="Description"
          value={form.description}
          onChange={handleChange}
          required
        />
        <input type="file" multiple onChange={handleFileChange} />
        <button type="submit" disabled={loading}>
          {loading ? "Saving..." : "Add Procurement"}
        </button>
      </form>

      {/* LIST PROCUREMENTS */}
      <h3>All Procurements</h3>
      {procurements.length === 0 && <p>No procurements found</p>}

      <ul className="procurement-list">
        {procurements.map((p) => (
          <li key={p._id} className="procurement-card">
            <h4>{p.title}</h4>
            <p><b>Category:</b> {p.category}</p>
            <p><b>Budget:</b> {p.budget} ETB</p>
            <p><b>Deadline:</b> {p.deadline?.slice(0, 10)}</p>
            <p><b>Status:</b> {p.status}</p>
            <p><b>Type:</b> {p.type}</p>

            {p.documents?.length > 0 && (
              <>
                <b>Documents:</b>
                <ul>
                  {p.documents.map((doc, i) => (
                    <li key={i}>
                      <a href={doc.url} target="_blank" rel="noreferrer">
                        {doc.name}
                      </a>
                    </li>
                  ))}
                </ul>
              </>
            )}

            {/* STATUS BUTTONS */}
            <div className="status-buttons">
              {["draft", "published", "closed", "awarded", "archived"].map(
                (status) => (
                  <button key={status} onClick={() => updateStatus(p._id, status)}>
                    {status.charAt(0).toUpperCase() + status.slice(1)}
                  </button>
                )
              )}
            </div>

            {/* INVITE BUSINESSES */}
            {p.type === "invited" && (
              <button onClick={() => setInviteFor(p._id)}>Invite Businesses</button>
            )}

            {/* OPEN BIDS */}
            {p.status === "closed" && (
              <button onClick={() => openBids(p._id)}>Open Sealed Bids</button>
            )}

            {/* ARCHIVE */}
            <button className="delete-btn" onClick={() => archiveProcurement(p._id)}>
              Archive
            </button>
          </li>
        ))}
      </ul>

      {/* INVITATION MODAL */}
      {inviteFor && (
        <InviteBusinessesModal
          procurementId={inviteFor}
          onClose={() => setInviteFor(null)}
        />
      )}
    </div>
  );
};

export default AdminProcurementManager;
