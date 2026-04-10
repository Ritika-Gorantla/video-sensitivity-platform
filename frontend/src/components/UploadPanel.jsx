import { useState } from "react";

import { api } from "../api/client";

export const UploadPanel = ({ onUploaded, canUpload }) => {
  const [form, setForm] = useState({
    title: "",
    description: "",
    category: "general",
    video: null
  });
  const [uploadProgress, setUploadProgress] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  const onChange = (event) => {
    const { name, value, files } = event.target;
    setForm((current) => ({
      ...current,
      [name]: files ? files[0] : value
    }));
  };

  const onSubmit = async (event) => {
    event.preventDefault();
    if (!form.video) {
      setMessage("Select a video file to continue.");
      return;
    }

    const payload = new FormData();
    payload.append("title", form.title);
    payload.append("description", form.description);
    payload.append("category", form.category);
    payload.append("video", form.video);

    try {
      setSubmitting(true);
      setMessage("");
      const { data } = await api.post("/videos/upload", payload, {
        onUploadProgress: (progressEvent) => {
          if (!progressEvent.total) {
            return;
          }
          setUploadProgress(Math.round((progressEvent.loaded / progressEvent.total) * 100));
        }
      });
      setForm({ title: "", description: "", category: "general", video: null });
      setUploadProgress(0);
      setMessage("Upload successful. Processing has started.");
      onUploaded(data.video);
    } catch (error) {
      setMessage(error.response?.data?.message ?? "Upload failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Upload</p>
          <h2>Send a video into the pipeline</h2>
        </div>
        {!canUpload ? <span className="pill warning">Viewer access</span> : null}
      </div>
      <form className="upload-form" onSubmit={onSubmit}>
        <input
          name="title"
          placeholder="Video title"
          value={form.title}
          onChange={onChange}
          disabled={!canUpload || submitting}
        />
        <input
          name="category"
          placeholder="Category"
          value={form.category}
          onChange={onChange}
          disabled={!canUpload || submitting}
        />
        <textarea
          name="description"
          placeholder="Short description"
          value={form.description}
          onChange={onChange}
          disabled={!canUpload || submitting}
        />
        <input
          name="video"
          type="file"
          accept="video/*"
          onChange={onChange}
          disabled={!canUpload || submitting}
        />
        <button className="primary-button" type="submit" disabled={!canUpload || submitting}>
          {submitting ? "Uploading..." : "Upload video"}
        </button>
        {submitting ? (
          <div className="progress-track">
            <div className="progress-fill" style={{ width: `${uploadProgress}%` }} />
          </div>
        ) : null}
        {message ? <p className="muted">{message}</p> : null}
      </form>
    </section>
  );
};

