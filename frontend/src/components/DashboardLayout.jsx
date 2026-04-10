import { useAuth } from "../context/AuthContext";

export const DashboardLayout = ({ children }) => {
  const { user, logout } = useAuth();

  return (
    <div className="dashboard-shell">
      <header className="topbar">
        <div>
          <p className="eyebrow">Video Upload, Processing, and Streaming</p>
          <h1>Control Center</h1>
          <p className="muted">
            {user.organizationName} · Org ID: <strong>{user.organizationId}</strong>
          </p>
        </div>
        <div className="topbar-actions">
          <div className="user-chip">
            <span>{user.fullName}</span>
            <strong>{user.role}</strong>
          </div>
          <button className="ghost-button" onClick={logout}>
            Sign out
          </button>
        </div>
      </header>
      {children}
    </div>
  );
};

