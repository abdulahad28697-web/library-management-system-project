import { memo } from "react";
import { Link } from "react-router-dom";

const BookCard = memo(function BookCard({ book, onBorrow, onEdit, onDelete }) {
  const isAvailable = book.availableCopies > 0;

  // Retrieve user role from token
  const token = localStorage.getItem("token");
  let userRole = "MEMBER"; // default fallback
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      userRole = payload.role || "MEMBER";
    } catch {
      // ignore parsing errors
    }
  }

  const isLibrarian = userRole === "LIBRARIAN";

  return (
    <div className="book-card" style={{ display: "flex", flexDirection: "column", justifyContent: "space-between", height: "100%" }}>
      <div>
        <h3 className="book-card-title">
          <Link to={`/books/${book.id}`} style={{ textDecoration: "none", color: "inherit" }}>
            📖 {book.title}
          </Link>
        </h3>

        <div className="book-card-meta">
          <span>🔖 ISBN: {book.isbn}</span>
          {book.publicationYear && (
            <span>📅 Year: {book.publicationYear}</span>
          )}
          {book.language && (
            <span>🌐 Language: {book.language}</span>
          )}
          {book.edition && (
            <span>ℹ️ Edition: {book.edition}</span>
          )}
        </div>

        {book.description && (
          <p className="book-card-description" style={{ fontSize: "0.9rem", color: "#666", margin: "10px 0" }}>
            {book.description.length > 150 ? `${book.description.substring(0, 150)}...` : book.description}
          </p>
        )}

        <div style={{ display: "flex", gap: "10px", fontSize: "0.85rem", margin: "10px 0", color: "#444" }}>
          <span>Available: <strong>{book.availableCopies}</strong></span>
          <span>|</span>
          <span>Total: <strong>{book.totalCopies}</strong></span>
        </div>

        <div
          className={`book-card-badge ${
            isAvailable ? "badge-available" : "badge-unavailable"
          }`}
          style={{ marginBottom: "15px" }}
        >
          {isAvailable
            ? `✅ ${book.availableCopies} Available`
            : "❌ Unavailable"}
        </div>
      </div>

      <div className="book-card-actions" style={{ display: "flex", gap: "10px", marginTop: "auto" }}>
        {isLibrarian ? (
          <>
            <Link
              to={`/books/${book.id}`}
              className="btn-borrow"
              style={{ backgroundColor: "#757575", flex: 1, textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center", margin: 0 }}
            >
              Details
            </Link>
            <button
              className="btn-borrow"
              style={{ backgroundColor: "#2196f3", flex: 1 }}
              onClick={() => onEdit(book.id)}
            >
              Edit
            </button>
            <button
              className="btn-borrow"
              style={{ backgroundColor: "#f44336", flex: 1 }}
              onClick={() => onDelete(book.id)}
            >
              Delete
            </button>
          </>
        ) : (
          <div style={{ display: "flex", gap: "10px", width: "100%" }}>
            <Link
              to={`/books/${book.id}`}
              className="btn-borrow"
              style={{ backgroundColor: "#757575", flex: 1, textDecoration: "none", display: "flex", alignItems: "center", justifyContent: "center", margin: 0 }}
            >
              Details
            </Link>
            <button
              className="btn-borrow"
              onClick={() => onBorrow(book.id)}
              disabled={!isAvailable}
              style={{ flex: 2, margin: 0 }}
            >
              {isAvailable ? "Borrow" : "Not Available"}
            </button>
          </div>
        )}
      </div>
    </div>
  );
});

export default BookCard;