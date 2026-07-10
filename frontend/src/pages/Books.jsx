import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { getBooks, deleteBook } from "../api/books";
import { borrowBook } from "../api/borrow";
import Navbar from "../components/Navbar";
import SearchBar from "../components/SearchBar";
import BookCard from "../components/BookCard";

function Books() {
  const navigate = useNavigate();
  const [books, setBooks] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Retrieve user details from token
  const token = localStorage.getItem("token");
  let userId = null;
  let userRole = null;
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      userId = payload.id;
      userRole = payload.role;
    } catch {
      // ignore
    }
  }

  useEffect(() => {
    loadBooks();
  }, []);

  const loadBooks = async () => {
    setLoading(true);
    setError("");
    try {
      const response = await getBooks();
      setBooks(response.data);
    } catch (err) {
      console.error(err);
      setError("Failed to fetch books catalogue.");
    } finally {
      setLoading(false);
    }
  };

  const handleBorrowBook = async (bookId) => {
    if (!userId) {
      alert("Unable to borrow: User ID not found. Please re-login.");
      return;
    }
    try {
      await borrowBook(userId, bookId);
      alert("Book borrowed successfully! 📚");
      loadBooks();
    } catch (err) {
      const detail = err?.response?.data?.detail;
      alert(detail || "Failed to borrow this book.");
    }
  };

  const handleEditBook = (bookId) => {
    navigate(`/books/edit/${bookId}`);
  };

  const handleDeleteBook = async (bookId) => {
    if (window.confirm("Are you sure you want to delete this book?")) {
      try {
        await deleteBook(bookId);
        alert("Book deleted successfully! 🗑️");
        loadBooks();
      } catch (err) {
        const detail = err?.response?.data?.detail;
        alert(detail || "Failed to delete this book.");
      }
    }
  };

  // Improved search filter matching: Title, ISBN, Language, Publication Year
  const filteredBooks = books.filter((book) => {
    if (!search.trim()) return true;
    const term = search.toLowerCase().trim();

    const titleMatch = book.title?.toLowerCase().includes(term);
    const isbnMatch = book.isbn?.toLowerCase().includes(term);
    const langMatch = book.language?.toLowerCase().includes(term);
    const yearMatch = book.publicationYear?.toString().includes(term);

    return titleMatch || isbnMatch || langMatch || yearMatch;
  });

  return (
    <>
      <Navbar />

      <div className="page-container animate-fade-in">
        <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center", flexWrap: "wrap", gap: "15px" }}>
          <div>
            <h1>Books Collection</h1>
            <p>Browse, borrow, and search from our library catalog.</p>
          </div>
          {userRole === "LIBRARIAN" && (
            <button
              className="btn-search"
              onClick={() => navigate("/books/add")}
              style={{ backgroundColor: "#2e7d32", margin: 0 }}
            >
              ➕ Add Book
            </button>
          )}
        </div>

        {error && (
          <div className="login-error" style={{ marginBottom: "20px" }}>
            ⚠️ {error}
          </div>
        )}

        <SearchBar
          value={search}
          onChange={setSearch}
          onSearch={() => {}} // Local live search, button click is redundant but kept for layout compatibility
        />
        <div style={{ fontSize: "0.85rem", color: "#666", marginTop: "-10px", marginBottom: "20px", display: "flex", gap: "10px" }}>
          <span>🔍 Filters active: Search by <strong>Title</strong>, <strong>ISBN</strong>, <strong>Language</strong>, or <strong>Year</strong></span>
        </div>

        {loading ? (
          <div className="loading-spinner">Loading books...</div>
        ) : filteredBooks.length === 0 ? (
          <div className="empty-state">
            <div className="empty-state-icon">📭</div>
            <p className="empty-state-text">No books found matching search terms</p>
          </div>
        ) : (
          <div className="books-grid stagger-children">
            {filteredBooks.map((book) => (
              <BookCard
                key={book.id}
                book={book}
                onBorrow={handleBorrowBook}
                onEdit={handleEditBook}
                onDelete={handleDeleteBook}
              />
            ))}
          </div>
        )}
      </div>
    </>
  );
}

export default Books;