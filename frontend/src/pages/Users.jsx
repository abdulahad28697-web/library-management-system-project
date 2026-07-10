import { useEffect, useState } from "react";
import { getUsers, updateUserStatus, deleteUser } from "../api/users";
import Navbar from "../components/Navbar";

function Users() {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedUser, setSelectedUser] = useState(null); // profile modal

  useEffect(() => {
    loadUsers();
  }, []);

  const loadUsers = async (searchQuery = "") => {
    setLoading(true);
    setError("");
    try {
      const response = await getUsers(searchQuery);
      setUsers(response.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load users list. Check your role authorization.");
    } finally {
      setLoading(false);
    }
  };

  const handleSearch = (e) => {
    e.preventDefault();
    loadUsers(search);
  };

  const toggleStatus = async (user) => {
    const newStatus = !user.isActive;
    const confirmMsg = `Are you sure you want to ${newStatus ? "enable" : "disable"} user: "${user.username}"?`;
    if (window.confirm(confirmMsg)) {
      try {
        await updateUserStatus(user.id, newStatus);
        alert(`User status updated to ${newStatus ? "ACTIVE" : "DISABLED"}!`);
        // Refresh local state
        setUsers((prev) =>
          prev.map((u) => (u.id === user.id ? { ...u, isActive: newStatus } : u))
        );
        if (selectedUser && selectedUser.id === user.id) {
          setSelectedUser((prev) => ({ ...prev, isActive: newStatus }));
        }
      } catch (err) {
        console.error(err);
        alert("Failed to update user status.");
      }
    }
  };

  const handleDelete = async (user) => {
    const confirmMsg = `WARNING: Are you sure you want to permanently delete user "${user.username}"? This cannot be undone.`;
    if (window.confirm(confirmMsg)) {
      try {
        await deleteUser(user.id);
        alert(`User "${user.username}" deleted successfully!`);
        setUsers((prev) => prev.filter((u) => u.id !== user.id));
        if (selectedUser && selectedUser.id === user.id) {
          setSelectedUser(null);
        }
      } catch (err) {
        console.error(err);
        alert("Failed to delete user account.");
      }
    }
  };

  return (
    <>
      <Navbar />

      <div className="page-container animate-fade-in">
        <div className="page-header">
          <h1>User Management</h1>
          <p>Search, toggle active status, and manage registered system accounts.</p>
        </div>

        {error && <div className="login-error" style={{ marginBottom: "20px" }}>⚠️ {error}</div>}

        <div className="search-container">
          <form onSubmit={handleSearch} style={{ display: "flex", gap: "10px", width: "100%" }}>
            <div className="search-input-wrapper" style={{ flex: 1 }}>
              <input
                type="text"
                placeholder="Search by username or email..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
            <button type="submit" className="btn-search">Search</button>
            <button
              type="button"
              className="btn-search"
              style={{ backgroundColor: "#757575" }}
              onClick={() => {
                setSearch("");
                loadUsers("");
              }}
            >
              Reset
            </button>
          </form>
        </div>

        {loading ? (
          <div className="loading-spinner">Loading users list...</div>
        ) : users.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">👥</div>
            <p className="empty-state-text">No users found</p>
          </div>
        ) : (
          <div style={{ overflowX: "auto", backgroundColor: "#fff", borderRadius: "8px", border: "1px solid #eee", boxShadow: "0 2px 8px rgba(0,0,0,0.05)" }}>
            <table style={{ width: "100%", borderCollapse: "collapse", minWidth: "800px" }}>
              <thead>
                <tr style={{ backgroundColor: "#f5f7fa", borderBottom: "2px solid #eee", textAlign: "left" }}>
                  <th style={{ padding: "12px 15px", color: "#555" }}>ID</th>
                  <th style={{ padding: "12px 15px", color: "#555" }}>Username</th>
                  <th style={{ padding: "12px 15px", color: "#555" }}>Email</th>
                  <th style={{ padding: "12px 15px", color: "#555" }}>Role</th>
                  <th style={{ padding: "12px 15px", color: "#555" }}>Status</th>
                  <th style={{ padding: "12px 15px", color: "#555" }}>Created</th>
                  <th style={{ padding: "12px 15px", color: "#555", textAlign: "center" }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {users.map((user) => (
                  <tr key={user.id} style={{ borderBottom: "1px solid #f0f0f0", transition: "background-color 0.15s" }}>
                    <td style={{ padding: "12px 15px", fontWeight: "bold", color: "#666" }}>#{user.id}</td>
                    <td style={{ padding: "12px 15px", fontWeight: "600" }}>{user.username}</td>
                    <td style={{ padding: "12px 15px" }}>{user.email}</td>
                    <td style={{ padding: "12px 15px" }}>
                      <span style={{
                        backgroundColor: user.role === "LIBRARIAN" ? "#e3f2fd" : "#f1f8e9",
                        color: user.role === "LIBRARIAN" ? "#0d47a1" : "#33691e",
                        padding: "3px 8px",
                        borderRadius: "10px",
                        fontSize: "0.8rem",
                        fontWeight: "bold"
                      }}>
                        {user.role}
                      </span>
                    </td>
                    <td style={{ padding: "12px 15px" }}>
                      <span style={{
                        backgroundColor: user.isActive ? "#e8f5e9" : "#ffebee",
                        color: user.isActive ? "#2e7d32" : "#c62828",
                        padding: "3px 8px",
                        borderRadius: "10px",
                        fontSize: "0.8rem",
                        fontWeight: "bold"
                      }}>
                        {user.isActive ? "ACTIVE" : "DISABLED"}
                      </span>
                    </td>
                    <td style={{ padding: "12px 15px", color: "#777", fontSize: "0.85rem" }}>
                      {new Date(user.createdAt).toLocaleDateString()}
                    </td>
                    <td style={{ padding: "12px 15px", display: "flex", gap: "8px", justifyContent: "center" }}>
                      <button
                        onClick={() => setSelectedUser(user)}
                        className="btn-borrow"
                        style={{ padding: "5px 10px", fontSize: "0.8rem", margin: 0, backgroundColor: "#2196f3" }}
                      >
                        Profile
                      </button>
                      <button
                        onClick={() => toggleStatus(user)}
                        className="btn-borrow"
                        style={{
                          padding: "5px 10px",
                          fontSize: "0.8rem",
                          margin: 0,
                          backgroundColor: user.isActive ? "#ff9800" : "#4caf50"
                        }}
                      >
                        {user.isActive ? "Disable" : "Enable"}
                      </button>
                      <button
                        onClick={() => handleDelete(user)}
                        className="btn-borrow"
                        style={{ padding: "5px 10px", fontSize: "0.8rem", margin: 0, backgroundColor: "#f44336" }}
                      >
                        Delete
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* PROFILE MODAL */}
        {selectedUser && (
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
            <div className="login-card animate-fade-in-scale" style={{ maxWidth: "450px", width: "90%", padding: "30px", position: "relative" }}>
              <button
                onClick={() => setSelectedUser(null)}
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
                <span style={{ fontSize: "3rem" }}>👤</span>
                <h2>{selectedUser.username}</h2>
                <p style={{ color: "#777" }}>User ID: #{selectedUser.id}</p>
              </div>

              <div style={{ display: "grid", gap: "10px", borderTop: "1px solid #eee", paddingTop: "15px", fontSize: "0.95rem" }}>
                <div><strong>Email:</strong> {selectedUser.email}</div>
                <div><strong>Role:</strong> {selectedUser.role}</div>
                <div>
                  <strong>Status:</strong>{" "}
                  <span style={{ color: selectedUser.isActive ? "#2e7d32" : "#c62828", fontWeight: "bold" }}>
                    {selectedUser.isActive ? "ACTIVE" : "DISABLED"}
                  </span>
                </div>
                <div><strong>Account Created:</strong> {new Date(selectedUser.createdAt).toLocaleString()}</div>
                <div><strong>Last Updated:</strong> {new Date(selectedUser.updatedAt).toLocaleString()}</div>
              </div>

              <div style={{ marginTop: "20px", display: "flex", gap: "10px" }}>
                <button
                  className="btn-login"
                  style={{ margin: 0, flex: 1, backgroundColor: selectedUser.isActive ? "#ff9800" : "#4caf50" }}
                  onClick={() => toggleStatus(selectedUser)}
                >
                  {selectedUser.isActive ? "Disable Account" : "Enable Account"}
                </button>
                <button
                  className="btn-login"
                  style={{ margin: 0, flex: 1, backgroundColor: "#757575" }}
                  onClick={() => setSelectedUser(null)}
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </>
  );
}

export default Users;
