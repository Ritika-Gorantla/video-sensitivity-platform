import { API_URL } from "../lib/config";
import { useAuth } from "../context/AuthContext";

export const PlayerPanel = ({ video }) => {
  const { token } = useAuth();

  if (!video) {
    return (
      <section className="panel">
        <div className="empty-state">Pick a video from the library to review its status and stream.</div>
      </section>
    );
  }

  return (
    <section className="panel">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Playback</p>
          <h2>{video.title}</h2>
        </div>
        <span className={`pill ${video.sensitivityStatus}`}>{video.sensitivityStatus}</span>
      </div>
      <div className="detail-grid">
        <div>
          <p className="muted">{video.description || "No description provided."}</p>
          <div className="info-list">
            <span>Category: {video.category}</span>
            <span>Processing: {video.processingState}</span>
            <span>Confidence score: {video.sensitivityScore ?? "Pending"}</span>
            <span>Duration: {video.metadata?.durationSeconds ? `${Math.round(video.metadata.durationSeconds)}s` : "Unknown"}</span>
            <span>
              Resolution: {video.metadata?.width && video.metadata?.height ? `${video.metadata.width}x${video.metadata.height}` : "Unknown"}
            </span>
            <span>Codec: {video.metadata?.codec ?? "Unknown"}</span>
            <span>Optimized: {video.metadata?.processedWithFfmpeg ? "FFmpeg" : "Fallback"}</span>
          </div>
          {video.sensitivityReasons?.length ? (
            <div className="notes">
              {video.sensitivityReasons.map((reason) => (
                <p key={reason}>{reason}</p>
              ))}
            </div>
          ) : null}
        </div>
        <div className="player-shell">
          {video.processingState === "ready" ? (
            <video
              key={video._id}
              controls
              preload="metadata"
              src={`${API_URL}/videos/${video._id}/stream?token=${token}`}
            />
          ) : video.processingState === "failed" ? (
            <div className="empty-state">Processing failed for this video. Try re-uploading it or check backend logs.</div>
          ) : (
            <div className="empty-state">Streaming unlocks once processing reaches 100%.</div>
          )}
        </div>
      </div>
    </section>
  );
};
