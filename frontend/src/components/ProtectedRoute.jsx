import { Navigate } from "react-router-dom";

function ProtectedRoute({ children, allowedRoles }) {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/" replace />;
  }

  if (allowedRoles) {
    try {
      const payload = JSON.parse(atob(token.split(".")[1]));
      const userRole = payload.role;
      if (!allowedRoles.includes(userRole)) {
        return <Navigate to="/dashboard" replace />;
      }
    } catch {
      return <Navigate to="/" replace />;
    }
  }

  return children;
}

export default ProtectedRoute;