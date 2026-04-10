import { useState } from "react";

import { api } from "../api/client";

export const UserManagement = ({ users, onUpdated, currentUserId }) => {
  const [busyId, setBusyId] = useState(null);
  const [message, setMessage] = useState("");

  const updateRole = async (userId, role) => {
    try {
      setBusyId(userId);
      setMessage("");
      await api.patch(`/users/${userId}/role`, { role });
      await onUpdated();
      setMessage("Role updated successfully.");
    } catch (error) {
      setMessage(error.response?.data?.message ?? "Unable to update role.");
    } finally {
      setBusyId(null);
    }
  };

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Admin</p>
          <h2>User management</h2>
        </div>
      </div>
      <div className="user-table">
        {users.map((user) => (
          <div className="user-row" key={user._id}>
            <div>
              <strong>{user.fullName}</strong>
              <p className="muted">{user.email}</p>
            </div>
            <select
              value={user.role}
              disabled={busyId === user._id || user._id === currentUserId}
              onChange={(event) => updateRole(user._id, event.target.value)}
            >
              <option value="viewer">viewer</option>
              <option value="editor">editor</option>
              <option value="admin">admin</option>
            </select>
          </div>
        ))}
      </div>
      <p className="muted">Your own role is locked here to prevent accidentally removing admin access.</p>
      {message ? <p className={message.includes("successfully") ? "success-text" : "error-text"}>{message}</p> : null}
    </section>
  );
};
