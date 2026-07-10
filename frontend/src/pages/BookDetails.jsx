import { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { getBook } from "../api/books";
import Navbar from "../components/Navbar";

function BookDetails() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [book, setBook] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    loadBookDetails();
  }, [id]);

  const loadBookDetails = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getBook(id);
      setBook(response.data);
    } catch (err) {
      console.error(err);
      setError("Failed to load book details. It might have been deleted.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <Navbar />

      <div className="page-container animate-fade-in">
        <div style={{ maxWidth: "800px", margin: "0 auto" }}>
          <button
            onClick={() => navigate("/books")}
            className="btn-search"
            style={{ backgroundColor: "#757575", marginBottom: "20px" }}
          >
            ← Back to Catalog
          </button>

          {loading ? (
            <div className="loading-spinner">Loading book details...</div>
          ) : error ? (
            <div className="login-error">⚠️ {error}</div>
          ) : (
            <div
              className="login-card"
              style={{
                maxWidth: "100%",
                padding: "30px",
                display: "grid",
                gridTemplateColumns: "1fr",
                gap: "20px",
              }}
            >
              <div style={{ borderBottom: "2px solid #eee", paddingBottom: "15px" }}>
                <span style={{ fontSize: "3rem" }}>📖</span>
                <h1 style={{ marginTop: "10px", color: "#1a1a1a" }}>{book.title}</h1>
                <p style={{ color: "#666", fontSize: "1.1rem" }}>ISBN: {book.isbn}</p>
              </div>

              <div
                style={{
                  display: "grid",
                  gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))",
                  gap: "20px",
                  backgroundColor: "#f9f9f9",
                  padding: "20px",
                  borderRadius: "8px",
                  border: "1px solid #eee",
                }}
              >
                <div>
                  <span style={{ color: "#777", display: "block", fontSize: "0.85rem", textTransform: "uppercase" }}>Language</span>
                  <strong style={{ fontSize: "1.1rem" }}>{book.language || "N/A"}</strong>
                </div>
                <div>
                  <span style={{ color: "#777", display: "block", fontSize: "0.85rem", textTransform: "uppercase" }}>Edition</span>
                  <strong style={{ fontSize: "1.1rem" }}>{book.edition || "N/A"}</strong>
                </div>
                <div>
                  <span style={{ color: "#777", display: "block", fontSize: "0.85rem", textTransform: "uppercase" }}>Publication Year</span>
                  <strong style={{ fontSize: "1.1rem" }}>{book.publicationYear || "N/A"}</strong>
                </div>
                <div>
                  <span style={{ color: "#777", display: "block", fontSize: "0.85rem", textTransform: "uppercase" }}>Copies Availability</span>
                  <strong style={{ fontSize: "1.1rem", color: book.availableCopies > 0 ? "#2e7d32" : "#c62828" }}>
                    {book.availableCopies} Available / {book.totalCopies} Total
                  </strong>
                </div>
              </div>

              <div>
                <h3 style={{ color: "#333", marginBottom: "10px" }}>Description</h3>
                <p style={{ lineHeight: "1.6", color: "#444", whiteSpace: "pre-line" }}>
                  {book.description || "No description provided for this book."}
                </p>
              </div>

              <div style={{ borderTop: "1px solid #eee", paddingTop: "20px", display: "flex", gap: "10px" }}>
                <span style={{ fontSize: "0.85rem", color: "#999" }}>
                  Added: {new Date(book.createdAt).toLocaleString()}
                </span>
                <span style={{ fontSize: "0.85rem", color: "#999" }}>•</span>
                <span style={{ fontSize: "0.85rem", color: "#999" }}>
                  Last Updated: {new Date(book.updatedAt).toLocaleString()}
                </span>
              </div>
            </div>
          )}
        </div>
      </div>
    </>
  );
}

export default BookDetails;
