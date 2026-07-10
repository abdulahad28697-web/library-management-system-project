import { useEffect, useState } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { getBook, updateBook } from "../api/books";
import Navbar from "../components/Navbar";

function EditBook() {
  const navigate = useNavigate();
  const { id } = useParams();

  const [title, setTitle] = useState("");
  const [isbn, setIsbn] = useState("");
  const [availableCopies, setAvailableCopies] = useState(0);
  const [publicationYear, setPublicationYear] = useState(2000);
  const [description, setDescription] = useState("");
  const [edition, setEdition] = useState("");
  const [language, setLanguage] = useState("");
  const [totalCopies, setTotalCopies] = useState(1);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(true);
  const [updating, setUpdating] = useState(false);

  useEffect(() => {
    loadBook();
  }, [id]);

  const loadBook = async () => {
    setLoading(true);
    try {
      const response = await getBook(id);
      const book = response.data;
      setTitle(book.title || "");
      setIsbn(book.isbn || "");
      setAvailableCopies(book.availableCopies ?? 0);
      setPublicationYear(book.publicationYear ?? 2000);
      setDescription(book.description || "");
      setEdition(book.edition || "");
      setLanguage(book.language || "");
      setTotalCopies(book.totalCopies ?? 1);
    } catch (err) {
      setError("Failed to load book details. It might have been deleted.");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Validations
    if (title.trim().length === 0 || title.trim().length > 300) {
      setError("Title must be between 1 and 300 characters long");
      return;
    }
    if (isbn.trim().length === 0 || isbn.trim().length > 20) {
      setError("ISBN must be between 1 and 20 characters long");
      return;
    }
    if (availableCopies < 0) {
      setError("Available copies cannot be negative");
      return;
    }
    if (totalCopies < 1) {
      setError("Total copies must be at least 1");
      return;
    }
    if (availableCopies > totalCopies) {
      setError("Available copies cannot exceed total copies");
      return;
    }
    if (publicationYear < 1000 || publicationYear > 2100) {
      setError("Publication year must be between 1000 and 2100");
      return;
    }

    setUpdating(true);

    try {
      await updateBook(id, {
        title: title.trim(),
        isbn: isbn.trim(),
        availableCopies: parseInt(availableCopies, 10),
        publicationYear: parseInt(publicationYear, 10),
        description: description.trim() || null,
        edition: edition.trim() || null,
        language: language.trim() || null,
        totalCopies: parseInt(totalCopies, 10),
      });

      setSuccess("Book updated successfully! Redirecting...");
      setTimeout(() => {
        navigate("/books");
      }, 2000);
    } catch (err) {
      const detail = err?.response?.data?.detail;
      setError(detail || "Failed to update book. Please verify your inputs.");
    } finally {
      setUpdating(false);
    }
  };

  return (
    <>
      <Navbar />

      <div className="page-container animate-fade-in">
        <div className="page-header" style={{ maxWidth: "600px", margin: "0 auto 20px" }}>
          <h1>Edit Book</h1>
          <p>Update the book details in the library catalog.</p>
        </div>

        <div className="login-card" style={{ maxWidth: "600px", margin: "0 auto", padding: "30px" }}>
          {error && <div className="login-error">⚠️ {error}</div>}
          {success && (
            <div
              className="login-success"
              style={{
                color: "#2e7d32",
                backgroundColor: "#e8f5e9",
                padding: "10px",
                borderRadius: "6px",
                marginBottom: "15px",
                textAlign: "center",
              }}
            >
              {success}
            </div>
          )}

          {loading ? (
            <div className="loading-spinner">Loading book details...</div>
          ) : (
            <form className="login-form" onSubmit={handleSubmit}>
              <div className="form-group">
                <label htmlFor="title">Book Title *</label>
                <input
                  id="title"
                  type="text"
                  placeholder="e.g. The Great Gatsby"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  required
                />
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
                <div className="form-group">
                  <label htmlFor="isbn">ISBN *</label>
                  <input
                    id="isbn"
                    type="text"
                    placeholder="e.g. 9780743273565"
                    value={isbn}
                    onChange={(e) => setIsbn(e.target.value)}
                    required
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="publicationYear">Publication Year *</label>
                  <input
                    id="publicationYear"
                    type="number"
                    placeholder="e.g. 1925"
                    value={publicationYear}
                    onChange={(e) => setPublicationYear(e.target.value)}
                    required
                    min="1000"
                    max="2100"
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
                <div className="form-group">
                  <label htmlFor="totalCopies">Total Copies *</label>
                  <input
                    id="totalCopies"
                    type="number"
                    value={totalCopies}
                    onChange={(e) => setTotalCopies(e.target.value)}
                    required
                    min="1"
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="availableCopies">Available Copies *</label>
                  <input
                    id="availableCopies"
                    type="number"
                    value={availableCopies}
                    onChange={(e) => setAvailableCopies(e.target.value)}
                    required
                    min="0"
                  />
                </div>
              </div>

              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "15px" }}>
                <div className="form-group">
                  <label htmlFor="edition">Edition</label>
                  <input
                    id="edition"
                    type="text"
                    placeholder="e.g. 1st Edition"
                    value={edition}
                    onChange={(e) => setEdition(e.target.value)}
                  />
                </div>

                <div className="form-group">
                  <label htmlFor="language">Language</label>
                  <input
                    id="language"
                    type="text"
                    placeholder="e.g. English"
                    value={language}
                    onChange={(e) => setLanguage(e.target.value)}
                  />
                </div>
              </div>

              <div className="form-group">
                <label htmlFor="description">Description / Synopsis</label>
                <textarea
                  id="description"
                  placeholder="Enter a brief summary of the book..."
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  style={{
                    width: "100%",
                    minHeight: "100px",
                    padding: "10px",
                    border: "1px solid #ddd",
                    borderRadius: "6px",
                    fontSize: "1rem",
                    fontFamily: "inherit",
                    resize: "vertical",
                  }}
                />
              </div>

              <div style={{ display: "flex", gap: "15px", marginTop: "20px" }}>
                <button
                  type="button"
                  className="btn-search"
                  style={{ backgroundColor: "#757575", flex: 1 }}
                  onClick={() => navigate("/books")}
                  disabled={updating}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="btn-login"
                  style={{ margin: 0, flex: 2 }}
                  disabled={updating}
                >
                  {updating ? "Saving..." : "Save Changes"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </>
  );
}

export default EditBook;
