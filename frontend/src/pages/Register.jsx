import { useState, useEffect } from "react";
import { useNavigate, Link } from "react-router-dom";
import { register, checkLibrarianExists } from "../api/auth";

function Register() {
  const navigate = useNavigate();

  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [role, setRole] = useState("MEMBER"); // Defaults to MEMBER
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);
  const [librarianExists, setLibrarianExists] = useState(false);

  // Redirect logged-in standard members from accessing register page, and check if librarian exists
  useEffect(() => {
    const token = localStorage.getItem("token");
    if (token) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        if (payload.role !== "LIBRARIAN") {
          navigate("/dashboard");
          return;
        }
      } catch {
        // ignore
      }
    }

    const checkAdminStatus = async () => {
      try {
        const response = await checkLibrarianExists();
        setLibrarianExists(response.data.exists);
      } catch (err) {
        console.error("Failed to check if librarian exists", err);
      }
    };

    checkAdminStatus();
  }, [navigate]);

  const handleRegister = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    // Front-end validations
    if (username.trim().length < 3) {
      setError("Username must be at least 3 characters long");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters long");
      return;
    }
    if (password !== confirmPassword) {
      setError("Passwords do not match");
      return;
    }

    setLoading(true);

    try {
      await register(username.trim(), email.trim(), password, role);

      setSuccess("Account registered successfully! Redirecting to login...");
      setTimeout(() => {
        navigate("/");
      }, 2000);
    } catch (err) {
      const detail = err?.response?.data?.detail;
      setError(detail || "Registration failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-page">
      <div className="login-card animate-fade-in-scale">
        <div className="login-icon">📚</div>

        <h1>Library Hub</h1>
        <p className="login-subtitle">Create a new account</p>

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

        <form className="login-form" onSubmit={handleRegister}>
          <div className="form-group">
            <label htmlFor="username">Username *</label>
            <input
              id="username"
              type="text"
              placeholder="Min 3 characters"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              required
              autoFocus
            />
          </div>

          <div className="form-group">
            <label htmlFor="email">Email Address *</label>
            <input
              id="email"
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="password">Password *</label>
            <input
              id="password"
              type="password"
              placeholder="Min 6 characters"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="confirmPassword">Confirm Password *</label>
            <input
              id="confirmPassword"
              type="password"
              placeholder="Retype password"
              value={confirmPassword}
              onChange={(e) => setConfirmPassword(e.target.value)}
              required
            />
          </div>

          <div className="form-group">
            <label htmlFor="role">Account Role *</label>
            <select
              id="role"
              value={role}
              onChange={(e) => setRole(e.target.value)}
              style={{
                width: "100%",
                padding: "10px",
                border: "1px solid #ddd",
                borderRadius: "6px",
                backgroundColor: "#fff",
                fontSize: "1rem",
              }}
            >
              <option value="MEMBER">Member (Borrow books)</option>
              {!librarianExists && (
                <option value="LIBRARIAN">Librarian (Manage library)</option>
              )}
            </select>
          </div>

          <button
            type="submit"
            className="btn-login"
            disabled={loading}
          >
            {loading ? "Registering..." : "Register"}
          </button>
        </form>

        <div style={{ marginTop: "20px", textAlign: "center", fontSize: "0.9rem" }}>
          <span>Already have an account? </span>
          <Link to="/" style={{ color: "#0056b3", textDecoration: "none", fontWeight: "bold" }}>Sign In</Link>
        </div>
      </div>
    </div>
  );
}

export default Register;
