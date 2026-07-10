import { useEffect, useState } from "react";
import { getBorrowRecords, returnBook } from "../api/borrow";
import Navbar from "../components/Navbar";

function Borrow() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [filter, setFilter] = useState("ALL"); // ALL, BORROWED, RETURNED, OVERDUE

  useEffect(() => {
    loadRecords();
  }, []);

  const loadRecords = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getBorrowRecords();
      setRecords(response.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load borrow records.");
    } finally {
      setLoading(false);
    }
  };

  const handleReturnBook = async (id) => {
    try {
      await returnBook(id);
      alert("Book returned successfully! ✅");
      loadRecords();
    } catch (err) {
      console.error(err);
      alert("Failed to return the book.");
    }
  };

  // Helper to determine if a record is overdue
  const isOverdue = (record) => {
    if (record.status !== "BORROWED" || record.returnDate) return false;
    return new Date(record.dueDate) < new Date();
  };

  // Filter and Search logic (client-side for instant updates)
  const filteredRecords = records.filter((record) => {
    // 1. Status Filter
    if (filter === "BORROWED" && record.status !== "BORROWED") return false;
    if (filter === "RETURNED" && record.status !== "RETURNED") return false;
    if (filter === "OVERDUE" && !isOverdue(record)) return false;

    // 2. Search Box Filter: match book title, username, book ID, user ID
    if (search.trim()) {
      const q = search.toLowerCase();
      const bookMatch = record.book_title?.toLowerCase().includes(q) || record.book_id?.toString() === q;
      const userMatch = record.user_username?.toLowerCase().includes(q) || record.user_id?.toString() === q;
      return bookMatch || userMatch;
    }

    return true;
  });

  return (
    <>
      <Navbar />

      <div className="page-container animate-fade-in">
        <div className="page-header">
          <h1>Borrow records & Loans</h1>
          <p>Track student borrow transactions, return dates, and overdue penalties.</p>
        </div>

        {error && (
          <div className="login-error" style={{ marginBottom: "20px" }}>
            ⚠️ {error}
          </div>
        )}

        <div className="search-container" style={{ display: "flex", flexDirection: "column", gap: "15px" }}>
          <div className="search-input-wrapper">
            <input
              type="text"
              placeholder="Search loans by book title, username, book ID or user ID..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>

          <div style={{ display: "flex", gap: "10px", flexWrap: "wrap" }}>
            <button
              onClick={() => setFilter("ALL")}
              style={{
                padding: "8px 16px",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold",
                backgroundColor: filter === "ALL" ? "#1976d2" : "#e0e0e0",
                color: filter === "ALL" ? "#fff" : "#333",
              }}
            >
              All Loans ({records.length})
            </button>
            <button
              onClick={() => setFilter("BORROWED")}
              style={{
                padding: "8px 16px",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold",
                backgroundColor: filter === "BORROWED" ? "#ff9800" : "#e0e0e0",
                color: filter === "BORROWED" ? "#fff" : "#333",
              }}
            >
              Active Loans ({records.filter((r) => r.status === "BORROWED").length})
            </button>
            <button
              onClick={() => setFilter("RETURNED")}
              style={{
                padding: "8px 16px",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold",
                backgroundColor: filter === "RETURNED" ? "#2e7d32" : "#e0e0e0",
                color: filter === "RETURNED" ? "#fff" : "#333",
              }}
            >
              Returned ({records.filter((r) => r.status === "RETURNED").length})
            </button>
            <button
              onClick={() => setFilter("OVERDUE")}
              style={{
                padding: "8px 16px",
                border: "none",
                borderRadius: "6px",
                cursor: "pointer",
                fontWeight: "bold",
                backgroundColor: filter === "OVERDUE" ? "#d32f2f" : "#e0e0e0",
                color: filter === "OVERDUE" ? "#fff" : "#333",
              }}
            >
              ⚠️ Overdue ({records.filter(isOverdue).length})
            </button>
          </div>
        </div>

        {loading ? (
          <div className="loading-spinner">Loading records...</div>
        ) : filteredRecords.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📋</div>
            <p className="empty-state-text">No borrow records found matching search filters</p>
          </div>
        ) : (
          <div className="borrow-list stagger-children">
            {filteredRecords.map((record) => {
              const recordOverdue = isOverdue(record);

              return (
                <div
                  key={record.id}
                  className="borrow-record animate-fade-in"
                  style={{
                    display: "flex",
                    flexDirection: "column",
                    padding: "20px",
                    border: recordOverdue ? "2px solid #d32f2f" : "1px solid #eee",
                    borderRadius: "10px",
                    backgroundColor: recordOverdue ? "#fff8f8" : "#fff",
                    boxShadow: recordOverdue ? "0 4px 10px rgba(211, 47, 47, 0.15)" : "0 2px 5px rgba(0,0,0,0.05)",
                    marginBottom: "15px",
                    position: "relative",
                  }}
                >
                  {recordOverdue && (
                    <div
                      style={{
                        position: "absolute",
                        top: "15px",
                        right: "15px",
                        backgroundColor: "#d32f2f",
                        color: "#fff",
                        padding: "4px 10px",
                        borderRadius: "12px",
                        fontSize: "0.75rem",
                        fontWeight: "bold",
                        textTransform: "uppercase",
                      }}
                    >
                      ⚠️ Overdue
                    </div>
                  )}

                  <div
                    style={{
                      display: "grid",
                      gridTemplateColumns: "repeat(auto-fit, minmax(220px, 1fr))",
                      gap: "15px",
                      marginBottom: "15px",
                    }}
                  >
                    <div>
                      <strong style={{ display: "block", color: "#1976d2", fontSize: "1.1rem", marginBottom: "5px" }}>
                        📋 Borrow ID: #{record.id}
                      </strong>
                      <span style={{ display: "block", color: "#333", fontSize: "0.95rem", fontWeight: "600" }}>
                        👤 Borrower: {record.user_username || "Unknown"} (User ID: #{record.user_id})
                      </span>
                      <span style={{ display: "block", color: "#333", fontSize: "0.95rem", fontWeight: "600" }}>
                        📖 Book: {record.book_title || "Unknown"} (Book ID: #{record.book_id})
                      </span>
                    </div>

                    <div>
                      <span style={{ display: "block", color: "#666", fontSize: "0.9rem" }}>
                        📅 Borrow Date: {record.borrowDate ? new Date(record.borrowDate).toLocaleString() : "N/A"}
                      </span>
                      <span style={{ display: "block", color: recordOverdue ? "#d32f2f" : "#666", fontSize: "0.9rem", fontWeight: recordOverdue ? "bold" : "normal" }}>
                        ⏰ Due Date: {record.dueDate ? new Date(record.dueDate).toLocaleString() : "N/A"}
                      </span>
                      {record.returnDate && (
                        <span style={{ display: "block", color: "#2e7d32", fontSize: "0.9rem" }}>
                          ✅ Return Date: {new Date(record.returnDate).toLocaleString()}
                        </span>
                      )}
                    </div>
                  </div>

                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", borderTop: "1px solid #f5f5f5", paddingTop: "15px" }}>
                    <span
                      style={{
                        padding: "5px 12px",
                        borderRadius: "15px",
                        fontSize: "0.85rem",
                        fontWeight: "bold",
                        textTransform: "uppercase",
                        backgroundColor: record.status === "RETURNED" ? "#e8f5e9" : recordOverdue ? "#ffebee" : "#fff3e0",
                        color: record.status === "RETURNED" ? "#2e7d32" : recordOverdue ? "#c62828" : "#ef6c00",
                      }}
                    >
                      {record.status}
                    </span>

                    {record.status === "BORROWED" && !record.returnDate && (
                      <button
                        onClick={() => handleReturnBook(record.id)}
                        style={{
                          padding: "8px 16px",
                          backgroundColor: "#2e7d32",
                          color: "#fff",
                          border: "none",
                          borderRadius: "6px",
                          cursor: "pointer",
                          fontWeight: "bold",
                          transition: "background-color 0.2s",
                        }}
                        onMouseOver={(e) => (e.target.style.backgroundColor = "#1b5e20")}
                        onMouseOut={(e) => (e.target.style.backgroundColor = "#2e7d32")}
                      >
                        Return Book
                      </button>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </>
  );
}

export default Borrow;