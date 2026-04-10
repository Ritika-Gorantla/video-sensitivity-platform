import { useEffect, useState } from "react";

import { api } from "../api/client";

export const VideoAssignmentPanel = ({ video, users, currentUserId, onUpdated }) => {
  const [selectedIds, setSelectedIds] = useState([]);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setSelectedIds(video?.assignedUsers?.map((user) => user._id) ?? []);
    setMessage("");
  }, [video?._id, video?.assignedUsers]);

  if (!video) {
    return null;
  }

  const eligibleUsers = users.filter((user) => user._id !== currentUserId);

  const toggleUser = (userId) => {
    setSelectedIds((current) =>
      current.includes(userId) ? current.filter((id) => id !== userId) : [...current, userId]
    );
  };

  const saveAssignments = async () => {
    try {
      setSaving(true);
      setMessage("");
      const { data } = await api.patch(`/videos/${video._id}/assign`, {
        assignedUserIds: selectedIds
      });
      onUpdated(data.video);
      setMessage("Video access updated.");
    } catch (error) {
      setMessage(error.response?.data?.message ?? "Unable to update access.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Sharing</p>
          <h2>Assign viewer/editor access</h2>
        </div>
      </div>
      <div className="user-table">
        {eligibleUsers.map((user) => (
          <label className="user-row checkbox-row" key={user._id}>
            <div>
              <strong>{user.fullName}</strong>
              <p className="muted">
                {user.email} · {user.role}
              </p>
            </div>
            <input
              type="checkbox"
              checked={selectedIds.includes(user._id)}
              onChange={() => toggleUser(user._id)}
            />
          </label>
        ))}
        {eligibleUsers.length === 0 ? (
          <div className="empty-state">Create more users in this organisation to assign video access.</div>
        ) : null}
      </div>
      <button className="primary-button" type="button" disabled={saving} onClick={saveAssignments}>
        {saving ? "Saving..." : "Save access"}
      </button>
      <p className="muted">
        Users assigned here will be able to see this video in their library and stream it when ready.
      </p>
      {message ? <p className={message.includes("updated") ? "success-text" : "error-text"}>{message}</p> : null}
    </section>
  );
};
