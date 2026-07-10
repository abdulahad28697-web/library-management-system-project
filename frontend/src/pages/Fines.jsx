import { useEffect, useState } from "react";
import { getFines, payFine, createFine } from "../api/fines";
import Navbar from "../components/Navbar";

function Fines() {
  const [fines, setFines] = useState([]);
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL"); // ALL, PAID, UNPAID
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Modals / forms state
  const [selectedFine, setSelectedFine] = useState(null); // Detail modal
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [createUserId, setCreateUserId] = useState("");
  const [createBookId, setCreateBookId] = useState("");
  const [createAmount, setCreateAmount] = useState("");
  const [createReason, setCreateReason] = useState("");
  const [formLoading, setFormLoading] = useState(false);
  const [formError, setFormError] = useState("");

  // Retrieve user role from token
  const token = localStorage.getItem("token");
  let userRole = "MEMBER";
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      userRole = payload.role || "MEMBER";
    } catch {
      // ignore
    }
  }
  const isLibrarian = userRole === "LIBRARIAN";

  useEffect(() => {
    loadFines();
  }, []);

  const loadFines = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getFines();
      setFines(response.data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch fines list.");
    } finally {
      setLoading(false);
    }
  };

  const handlePayFine = async (fineId) => {
    if (window.confirm("Are you sure you want to mark this fine as PAID?")) {
      try {
        const response = await payFine(fineId);
        alert("Fine payment processed successfully! 💵");
        setFines((prev) =>
          prev.map((f) => (f.id === fineId ? { ...f, status: "PAID" } : f))
        );
        if (selectedFine && selectedFine.id === fineId) {
          setSelectedFine(response.data);
        }
      } catch (err) {
        console.error(err);
        alert("Failed to pay the fine.");
      }
    }
  };

  const handleCreateFineSubmit = async (e) => {
    e.preventDefault();
    setFormError("");

    if (!createUserId || !createBookId || !createAmount || !createReason.trim()) {
      setFormError("All fields are required");
      return;
    }

    if (parseFloat(createAmount) <= 0) {
      setFormError("Amount must be greater than zero");
      return;
    }

    setFormLoading(true);
    try {
      await createFine(createUserId, createBookId, createAmount, createReason);
      alert("New fine issued successfully!");
      setShowCreateModal(false);
      // Reset inputs
      setCreateUserId("");
      setCreateBookId("");
      setCreateAmount("");
      setCreateReason("");
      loadFines(); // reload list
    } catch (err) {
      console.error(err);
      const detail = err?.response?.data?.detail;
      setFormError(detail || "Failed to create fine. Ensure User ID and Book ID exist.");
    } finally {
      setFormLoading(false);
    }
  };

  // Filter and search logic on the client side for maximum responsiveness
  const filteredFines = fines.filter((fine) => {
    // Status Filter
    if (filter === "PAID" && fine.status !== "PAID") return false;
    if (filter === "UNPAID" && fine.status !== "UNPAID") return false;

    // Search term matching (book title, username, or reason)
    if (search.trim()) {
      const q = search.toLowerCase();
      const titleMatch = fine.book_title?.toLowerCase().includes(q);
      const userMatch = fine.user_username?.toLowerCase().includes(q);
      const reasonMatch = fine.reason?.toLowerCase().includes(q);
      return titleMatch || userMatch || reasonMatch;
    }

    return true;
  });

  return (
    <>
      <Navbar />

      <div className="page-container animate-fade-in">
        <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "15px" }}>
          <div>
            <h1>Fine Management</h1>
            <p>Track payments, view penalty reports, and pay library dues.</p>
          </div>
          {isLibrarian && (
            <button
              onClick={() => setShowCreateModal(true)}
              className="btn-search"
              style={{ backgroundColor: "#2e7d32", margin: 0 }}
            >
              ➕ Issue Fine
            </button>
          )}
        </div>

        {error && <div className="login-error" style={{ marginBottom: "20px" }}>⚠️ {error}</div>}

        <div className="search-container" style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <div className="search-input-wrapper">
            <input
              type="text"
              placeholder="Search by book title, username, or reason..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              onClick={() => setFilter("ALL")}
              className={`btn-search ${filter === "ALL" ? "" : "inactive-btn"}`}
              style={{ padding: "8px 16px", margin: 0, backgroundColor: filter === "ALL" ? "#1976d2" : "#e0e0e0", color: filter === "ALL" ? "#fff" : "#333" }}
            >
              All Fines ({fines.length})
            </button>
            <button
              onClick={() => setFilter("UNPAID")}
              className={`btn-search ${filter === "UNPAID" ? "" : "inactive-btn"}`}
              style={{ padding: "8px 16px", margin: 0, backgroundColor: filter === "UNPAID" ? "#d32f2f" : "#e0e0e0", color: filter === "UNPAID" ? "#fff" : "#333" }}
            >
              Unpaid Fines ({fines.filter(f => f.status === "UNPAID").length})
            </button>
            <button
              onClick={() => setFilter("PAID")}
              className={`btn-search ${filter === "PAID" ? "" : "inactive-btn"}`}
              style={{ padding: "8px 16px", margin: 0, backgroundColor: filter === "PAID" ? "#2e7d32" : "#e0e0e0", color: filter === "PAID" ? "#fff" : "#333" }}
            >
              Paid Fines ({fines.filter(f => f.status === "PAID").length})
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading-spinner">Loading fine records...</div>
        ) : filteredFines.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">💸</div>
            <p className="empty-state-text">No fine records found matching the criteria</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto", backgroundColor: "#fff", borderRadius: "8px", border: "1px solid #eee", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "800px" }}>
              <thead>
                <tr style={{ backgroundColor: "#f5f7fa", borderBottom: "2px solid #eee", textAlign: "left" }}>
                  <th style={{ padding: "12px 15px", color: "#555" }}>ID</th>
                  <th style={{ padding: "12px 15px", color: "#555" }}>User</th>
                  <th style={{ padding: "12px 15px", color: "#555" }}>Book</th>
                  <th style={{ padding: "12px 15px", color: "#555" }}>Amount</th>
                  <th style={{ padding: "12px 15px", color: "#555" }}>Reason</th>
                  <th style={{ padding: "12px 15px", color: "#555" }}>Status</th>
                  <th style={{ padding: "12px 15px", color: "#555" }}>Issued Date</th>
                  <th style={{ padding: "12px 15px", color: "#555", textAlign: "center" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredFines.map((fine) => (
                  <tr key={fine.id} style={{ borderBottom: "1px solid #f0f0f0" }}>
                    <td style={{ padding: "12px 15px", fontWeight: "bold", color: "#666" }}>#{fine.id}</td>
                    <td style={{ padding: "12px 15px" }}>
                      <strong style={{ display: "block" }}>{fine.user_username}</strong>
                      <span style={{ fontSize: "0.8rem", color: "#888" }}>User ID: #{fine.user_id}</span>
                    </td>
                    <td style={{ padding: "12px 15px" }}>
                      <strong style={{ display: "block" }}>{fine.book_title}</strong>
                      <span style={{ fontSize: "0.8rem", color: "#888" }}>Book ID: #{fine.book_id}</span>
                    </td>
                    <td style={{ padding: "12px 15px", fontWeight: "bold", color: "#d32f2f" }}>
                      ${parseFloat(fine.amount).toFixed(2)}
                    </td>
                    <td style={{ padding: "12px 15px", fontSize: "0.9rem" }}>
                      {fine.reason.length > 30 ? `${fine.reason.substring(0, 30)}...` : fine.reason}
                    </td>
                    <td style={{ padding: "12px 15px" }}>
                      <span style={{
                        backgroundColor: fine.status === "PAID" ? "#e8f5e9" : "#ffebee",
                        color: fine.status === "PAID" ? "#2e7d32" : "#c62828",
                        padding: "3px 8px",
                        borderRadius: "10px",
                        fontSize: "0.8rem",
                        fontWeight: "bold"
                      }}>
                        {fine.status}
                      </span>
                    </td>
                    <td style={{ padding: "12px 15px", color: "#777", fontSize: "0.85rem" }}>
                      {new Date(fine.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: "12px 15px", display: "flex", gap: "8px", justifyContent: "center" }}>
                      <button
                        onClick={() => setSelectedFine(fine)}
                        className="btn-borrow"
                        style={{ padding: "5px 10px", fontSize: "0.8rem", margin: 0, backgroundColor: "#2196f3" }}
                      >
                        Details
                      </button>
                      {fine.status === "UNPAID" && (
                        <button
                          onClick={() => handlePayFine(fine.id)}
                          className="btn-borrow"
                          style={{ padding: "5px 10px", fontSize: "0.8rem", margin: 0, backgroundColor: "#2e7d32" }}
                        >
                          Pay
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* FINE DETAILS MODAL */}
        {selectedFine && (
          <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
          }}>
            <div className="login-card animate-fade-in-scale" style={{ maxWidth: "480px", width: "90%", padding: "30px", position: "relative" }}>
              <button
                onClick={() => setSelectedFine(null)}
                style={{
                  position: "absolute",
                  top: "15px",
                  right: "15px",
                  background: "none",
                  border: "none",
                  fontSize: "1.5rem",
                  cursor: "pointer",
                  color: "#999"
                }}
              >
                ×
              </button>
              <div style={{ textAlign: "center", marginBottom: "20px" }}>
                <span style={{ fontSize: "3rem" }}>💸</span>
                <h2>Fine Details</h2>
                <p style={{ color: "#777" }}>Fine ID: #{selectedFine.id}</p>
              </div>

              <div style={{ display: "grid", gap: "12px", borderTop: "1px solid #eee", paddingTop: "15px", fontSize: "0.95rem" }}>
                <div><strong>User (Borrower):</strong> {selectedFine.user_username} (ID: #{selectedFine.user_id})</div>
                <div><strong>Book Details:</strong> {selectedFine.book_title} (ID: #{selectedFine.book_id})</div>
                <div><strong>Amount Dues:</strong> <span style={{ color: "#d32f2f", fontWeight: "bold", fontSize: "1.2rem" }}>${parseFloat(selectedFine.amount).toFixed(2)}</span></div>
                <div><strong>Status:</strong>{" "}
                  <span style={{
                    backgroundColor: selectedFine.status === "PAID" ? "#e8f5e9" : "#ffebee",
                    color: selectedFine.status === "PAID" ? "#2e7d32" : "#c62828",
                    padding: "3px 8px",
                    borderRadius: "10px",
                    fontSize: "0.85rem",
                    fontWeight: "bold"
                  }}>
                    {selectedFine.status}
                  </span>
                </div>
                <div><strong>Issued Date:</strong> {new Date(selectedFine.createdAt).toLocaleString()}</div>
                <div><strong>Last Payment Action:</strong> {new Date(selectedFine.updatedAt).toLocaleString()}</div>
                <div style={{ borderTop: "1px solid #eee", paddingTop: "10px" }}>
                  <strong>Reason:</strong>
                  <p style={{ margin: "5px 0 0 0", color: "#555", fontStyle: "italic", whiteSpace: "pre-line", lineHeight: "1.4" }}>
                    {selectedFine.reason}
                  </p>
                </div>
              </div>

              <div style={{ marginTop: "20px", display: "flex", gap: "10px" }}>
                {selectedFine.status === "UNPAID" && (
                  <button
                    className="btn-login"
                    style={{ margin: 0, flex: 1, backgroundColor: "#2e7d32" }}
                    onClick={() => handlePayFine(selectedFine.id)}
                  >
                    Pay Dues
                  </button>
                )}
                <button
                  className="btn-login"
                  style={{ margin: 0, flex: 1, backgroundColor: "#757575" }}
                  onClick={() => setSelectedFine(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}

        {/* ISSUE NEW FINE MODAL */}
        {showCreateModal && (
          <div style={{
            position: "fixed",
            top: 0,
            left: 0,
            width: "100%",
            height: "100%",
            backgroundColor: "rgba(0,0,0,0.5)",
            display: "flex",
            justifyContent: "center",
            alignItems: "center",
            zIndex: 9999,
          }}>
            <div className="login-card animate-fade-in-scale" style={{ maxWidth: "500px", width: "90%", padding: "30px", position: "relative" }}>
              <button
                onClick={() => setShowCreateModal(false)}
                style={{
                  position: "absolute",
                  top: "15px",
                  right: "15px",
                  background: "none",
                  border: "none",
                  fontSize: "1.5rem",
                  cursor: "pointer",
                  color: "#999"
                }}
              >
                ×
              </button>
              <h2 style={{ marginBottom: "5px" }}>Issue Library Penalty Fine</h2>
              <p style={{ color: "#777", fontSize: "0.9rem", marginBottom: "15px" }}>Charge a penalty fine to a member account.</p>

              {formError && <div className="login-error" style={{ marginBottom: "15px" }}>⚠️ {formError}</div>}

              <form onSubmit={handleCreateFineSubmit} className="login-form">
                <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
                  <div className="form-group">
                    <label>Borrower User ID *</label>
                    <input
                      type="number"
                      placeholder="e.g. 1"
                      value={createUserId}
                      onChange={(e) => setCreateUserId(e.target.value)}
                      required
                    />
                  </div>
                  <div className="form-group">
                    <label>Book ID *</label>
                    <input
                      type="number"
                      placeholder="e.g. 1"
                      value={createBookId}
                      onChange={(e) => setCreateBookId(e.target.value)}
                      required
                    />
                  </div>
                </div>

                <div className="form-group">
                  <label>Penalty Amount ($) *</label>
                  <input
                    type="number"
                    step="0.01"
                    placeholder="e.g. 5.00"
                    value={createAmount}
                    onChange={(e) => setCreateAmount(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Reason / Penalty Details *</label>
                  <textarea
                    placeholder="Provide details (e.g. Overdue return by 10 days, physical damages...)"
                    value={createReason}
                    onChange={(e) => setCreateReason(e.target.value)}
                    required
                    style={{
                      width: "100%",
                      minHeight: "80px",
                      padding: "10px",
                      border: "1px solid #ddd",
                      borderRadius: "6px",
                      fontSize: "0.95rem",
                      fontFamily: "inherit"
                    }}
                  />
                </div>

                <div style={{ display: "flex", gap: "10px", marginTop: "20px" }}>
                  <button
                    type="button"
                    className="btn-search"
                    style={{ backgroundColor: "#757575", flex: 1 }}
                    onClick={() => setShowCreateModal(false)}
                    disabled={formLoading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="btn-login"
                    style={{ margin: 0, flex: 2 }}
                    disabled={formLoading}
                  >
                    {formLoading ? "Processing..." : "Issue Fine"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default Fines;
