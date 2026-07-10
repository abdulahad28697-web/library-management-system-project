import { Link, useNavigate, useLocation } from "react-router-dom";

function Navbar() {
  const navigate = useNavigate();
  const location = useLocation();

  const token = localStorage.getItem("token");

  // Decode user details from token if present
  let username = null;
  let userRole = null;
  if (token) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      username = payload.sub;
      userRole = payload.role;
    } catch {
      // ignore parsing error
    }
  }

  const logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const isActive = (path) => location.pathname === path;

  return (
    <nav className="navbar">
      <div className="navbar-brand" style={{ cursor: "pointer" }} onClick={() => navigate(token ? "/dashboard" : "/")}>
        <div className="navbar-brand-icon">📚</div>
        Library Hub
      </div>

      <div className="navbar-links">
        {token && (
          <>
            <Link
              to="/dashboard"
              className={`navbar-link ${isActive("/dashboard") ? "active" : ""}`}
            >
              📊 Dashboard
            </Link>

            <Link
              to="/books"
              className={`navbar-link ${isActive("/books") ? "active" : ""}`}
            >
              📖 Books
            </Link>

            <Link
              to="/borrow"
              className={`navbar-link ${isActive("/borrow") ? "active" : ""}`}
            >
              🔄 Borrow Records
            </Link>

            <Link
              to="/fines"
              className={`navbar-link ${isActive("/fines") ? "active" : ""}`}
            >
              💸 Fines
            </Link>

            {userRole === "LIBRARIAN" && (
              <>
                <Link
                  to="/users"
                  className={`navbar-link ${isActive("/users") ? "active" : ""}`}
                >
                  👥 Users
                </Link>

                <Link
                  to="/register"
                  className={`navbar-link ${isActive("/register") ? "active" : ""}`}
                >
                  📝 Register User
                </Link>

                <Link
                  to="/books/add"
                  className={`navbar-link ${isActive("/books/add") ? "active" : ""}`}
                >
                  ➕ Add Book
                </Link>
              </>
            )}
          </>
        )}

        {!token && (
          <>
            <Link
              to="/"
              className={`navbar-link ${isActive("/") ? "active" : ""}`}
            >
              🔑 Login
            </Link>
            <Link
              to="/register"
              className={`navbar-link ${isActive("/register") ? "active" : ""}`}
            >
              📝 Register
            </Link>
          </>
        )}
      </div>

      <div className="navbar-actions">
        {token ? (
          <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
            {username && (
              <span className="user-badge" style={{ fontSize: "0.9rem", color: "#666", backgroundColor: "#f5f5f5", padding: "5px 10px", borderRadius: "20px", border: "1px solid #e0e0e0" }}>
                👤 {username} ({userRole})
              </span>
            )}
            <button className="btn-logout" onClick={logout}>
              Logout →
            </button>
          </div>
        ) : (
          <span style={{ fontSize: "0.9rem", color: "#999" }}>Welcome Guest</span>
        )}
      </div>
    </nav>
  );
}

export default Navbar;