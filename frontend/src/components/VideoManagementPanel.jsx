import { useEffect, useState } from "react";

import { api } from "../api/client";

export const VideoManagementPanel = ({ video, canManage, onUpdated, onDeleted }) => {
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: ""
  });
  const [saving, setSaving] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [message, setMessage] = useState("");

  useEffect(() => {
    setForm({
      title: video?.title ?? "",
      description: video?.description ?? "",
      category: video?.category ?? "general"
    });
    setMessage("");
  }, [video?._id, video?.title, video?.description, video?.category]);

  if (!video || !canManage) {
    return null;
  }

  const saveDetails = async (event) => {
    event.preventDefault();
    try {
      setSaving(true);
      setMessage("");
      const { data } = await api.patch(`/videos/${video._id}`, form);
      onUpdated(data.video);
      setMessage("Video details updated.");
    } catch (error) {
      setMessage(error.response?.data?.message ?? "Unable to update video.");
    } finally {
      setSaving(false);
    }
  };

  const deleteVideo = async () => {
    const confirmed = window.confirm(`Delete "${video.title}"? This cannot be undone.`);
    if (!confirmed) {
      return;
    }

    try {
      setDeleting(true);
      setMessage("");
      await api.delete(`/videos/${video._id}`);
      onDeleted(video._id);
    } catch (error) {
      setMessage(error.response?.data?.message ?? "Unable to delete video.");
      setDeleting(false);
    }
  };

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Manage</p>
          <h2>Edit or remove this video</h2>
        </div>
      </div>
      <form className="upload-form" onSubmit={saveDetails}>
        <input
          value={form.title}
          onChange={(event) => setForm((current) => ({ ...current, title: event.target.value }))}
          placeholder="Video title"
        />
        <input
          value={form.category}
          onChange={(event) => setForm((current) => ({ ...current, category: event.target.value }))}
          placeholder="Category"
        />
        <textarea
          value={form.description}
          onChange={(event) => setForm((current) => ({ ...current, description: event.target.value }))}
          placeholder="Short description"
        />
        <div className="action-row">
          <button className="primary-button" type="submit" disabled={saving || deleting}>
            {saving ? "Saving..." : "Save changes"}
          </button>
          <button className="danger-button" type="button" disabled={saving || deleting} onClick={deleteVideo}>
            {deleting ? "Deleting..." : "Delete video"}
          </button>
        </div>
        {message ? <p className={message.includes("updated") ? "success-text" : "error-text"}>{message}</p> : null}
      </form>
    </section>
  );
};
