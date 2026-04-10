import { useEffect, useMemo, useState } from "react";

import { api } from "../api/client";
import { DashboardLayout } from "../components/DashboardLayout";
import { FiltersBar } from "../components/FiltersBar";
import { VideoManagementPanel } from "../components/VideoManagementPanel";
import { PlayerPanel } from "../components/PlayerPanel";
import { UploadPanel } from "../components/UploadPanel";
import { VideoAssignmentPanel } from "../components/VideoAssignmentPanel";
import { UserManagement } from "../components/UserManagement";
import { VideoGrid } from "../components/VideoGrid";
import { useAuth } from "../context/AuthContext";
import { useSocket } from "../hooks/useSocket";

export const DashboardPage = () => {
  const { user } = useAuth();
  const socket = useSocket();
  const [videos, setVideos] = useState([]);
  const [users, setUsers] = useState([]);
  const [selectedVideoId, setSelectedVideoId] = useState(null);
  const [filters, setFilters] = useState({
    search: "",
    processingState: "",
    sensitivityStatus: "",
    category: ""
  });

  const fetchVideos = async () => {
    const { data } = await api.get("/videos", { params: filters });
    setVideos(data.videos);
  };

  const fetchUsers = async () => {
    if (user.role !== "admin") {
      return;
    }
    const { data } = await api.get("/users");
    setUsers(data.users);
  };

  const syncVideo = (updatedVideo) => {
    setVideos((current) => current.map((video) => (video._id === updatedVideo._id ? updatedVideo : video)));
    setSelectedVideoId(updatedVideo._id);
  };

  const removeVideo = (videoId) => {
    setVideos((current) => current.filter((video) => video._id !== videoId));
    setSelectedVideoId((current) => (current === videoId ? null : current));
  };

  useEffect(() => {
    void fetchVideos();
  }, [filters.search, filters.processingState, filters.sensitivityStatus, filters.category]);

  useEffect(() => {
    void fetchUsers();
  }, [user.role]);

  useEffect(() => {
    if (!socket) {
      return undefined;
    }

    const onVideoUpdated = (payload) => {
      setVideos((current) =>
        current.map((video) =>
          video._id === payload.videoId
            ? {
                ...video,
                processingProgress: payload.progress ?? video.processingProgress,
                processingState: payload.processingState ?? video.processingState,
                sensitivityStatus: payload.sensitivityStatus ?? video.sensitivityStatus,
                sensitivityScore: payload.sensitivityScore ?? video.sensitivityScore,
                sensitivityReasons: payload.sensitivityReasons ?? video.sensitivityReasons
              }
            : video
        )
      );
    };

    socket.on("video:updated", onVideoUpdated);

    return () => {
      socket.off("video:updated", onVideoUpdated);
    };
  }, [socket]);

  const selectedVideo = useMemo(
    () => videos.find((video) => video._id === selectedVideoId) ?? videos[0] ?? null,
    [videos, selectedVideoId]
  );

  const canManageSelectedVideo =
    !!selectedVideo &&
    (user.role === "admin" || selectedVideo.uploadedBy?._id === user.id || selectedVideo.uploadedBy?.id === user.id);

  if (!user) {
    return <div className="page-shell">Loading dashboard...</div>;
  }

  return (
    <DashboardLayout>
      <div className="dashboard-grid">
        <UploadPanel
          canUpload={user.role === "editor" || user.role === "admin"}
          onUploaded={(video) => {
            setVideos((current) => [video, ...current]);
            setSelectedVideoId(video._id);
          }}
        />
        <PlayerPanel video={selectedVideo} />
      </div>
      {user.role === "admin" ? (
        <VideoAssignmentPanel
          video={selectedVideo}
          users={users}
          currentUserId={user.id}
          onUpdated={syncVideo}
        />
      ) : null}
      <VideoManagementPanel
        video={selectedVideo}
        canManage={canManageSelectedVideo}
        onUpdated={syncVideo}
        onDeleted={removeVideo}
      />

      <FiltersBar
        filters={filters}
        onChange={(key, value) => setFilters((current) => ({ ...current, [key]: value }))}
      />
      <VideoGrid videos={videos} selectedVideoId={selectedVideo?._id} onSelect={(video) => setSelectedVideoId(video._id)} />
      {user.role === "admin" ? (
        <UserManagement users={users} onUpdated={fetchUsers} currentUserId={user.id} />
      ) : null}
    </DashboardLayout>
  );
};
