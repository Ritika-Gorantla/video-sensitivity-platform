const formatBytes = (bytes) => {
  if (!bytes) {
    return "0 MB";
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
};

export const VideoGrid = ({ videos, selectedVideoId, onSelect }) => (
  <section className="panel">
    <div className="section-heading">
      <div>
        <p className="eyebrow">Library</p>
        <h2>Uploaded videos</h2>
      </div>
      <span className="pill neutral">{videos.length} items</span>
    </div>
    <div className="video-grid">
      {videos.map((video) => (
        <button
          type="button"
          key={video._id}
          className={`video-card ${selectedVideoId === video._id ? "selected" : ""}`}
          onClick={() => onSelect(video)}
        >
          <div className="video-card-top">
            <span className={`pill ${video.sensitivityStatus}`}>{video.sensitivityStatus}</span>
            <span className={`pill ${video.processingState === "ready" ? "success" : "warning"}`}>
              {video.processingState}
            </span>
          </div>
          <h3>{video.title}</h3>
          <p>{video.description || "No description provided."}</p>
          <div className="video-meta">
            <span>{video.category}</span>
            <span>{formatBytes(video.sizeBytes)}</span>
          </div>
          <div className="progress-track compact">
            <div className="progress-fill" style={{ width: `${video.processingProgress ?? 0}%` }} />
          </div>
        </button>
      ))}
      {videos.length === 0 ? <div className="empty-state">No videos match the current filters.</div> : null}
    </div>
  </section>
);

