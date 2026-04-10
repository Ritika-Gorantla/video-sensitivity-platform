import { Navigate } from "react-router-dom";

import { useAuth } from "../context/AuthContext";

export const ProtectedRoute = ({ children }) => {
  const { token, user, loading, logout } = useAuth();

  if (loading) {
    return <div className="page-shell">Loading session...</div>;
  }

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (!user) {
    logout();
    return <Navigate to="/login" replace />;
  }

  return children;
};
