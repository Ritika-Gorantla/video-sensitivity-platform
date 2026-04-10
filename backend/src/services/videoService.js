import fs from "node:fs/promises";
import path from "node:path";

import { Video } from "../models/Video.js";
import { classifyVideoSensitivity } from "./sensitivityService.js";
import { ensureDirectory, sanitizeFileName } from "../utils/file.js";
import { binaryExists, optimizeVideoForStreaming, probeVideo } from "../utils/media.js";

const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export const createVideoRecord = async ({ file, body, user, env }) => {
  const safeOriginalName = sanitizeFileName(file.originalname);
  const tenantDirectory = path.join(env.storageRoot, user.organizationId);
  await ensureDirectory(tenantDirectory);

  const storedName = `${Date.now()}-${safeOriginalName}`;
  const finalPath = path.join(tenantDirectory, storedName);
  try {
    await fs.rename(file.path, finalPath);
  } catch (error) {
    if (error?.code !== "EXDEV") {
      throw error;
    }

    await fs.copyFile(file.path, finalPath);
    await fs.unlink(file.path);
  }

  const video = await Video.create({
    organizationId: user.organizationId,
    uploadedBy: user.id,
    assignedUsers: [user.id],
    title: body.title?.trim() || file.originalname,
    description: body.description?.trim() || "",
    category: body.category?.trim() || "general",
    originalName: file.originalname,
    storedName,
    mimeType: file.mimetype,
    sizeBytes: file.size,
    storagePath: finalPath
  });

  return video;
};

export const listOrganizationVideos = async ({ user, query }) => {
  const filters = { organizationId: user.organizationId };

  if (user.role !== "admin") {
    filters.$or = [{ uploadedBy: user.id }, { assignedUsers: user.id }];
  }

  if (query.processingState) {
    filters.processingState = query.processingState;
  }

  if (query.sensitivityStatus) {
    filters.sensitivityStatus = query.sensitivityStatus;
  }

  if (query.category) {
    filters.category = query.category;
  }

  if (query.search) {
    filters.title = { $regex: query.search, $options: "i" };
  }

  const videos = await Video.find(filters)
    .sort({ createdAt: -1 })
    .populate("uploadedBy", "fullName email role")
    .populate("assignedUsers", "fullName email role");
  return videos;
};

export const findVideoForUser = ({ videoId, user }) =>
  Video.findOne({
    _id: videoId,
    organizationId: user.organizationId,
    ...(user.role === "admin"
      ? {}
      : {
          $or: [{ uploadedBy: user.id }, { assignedUsers: user.id }]
        })
  })
    .populate("uploadedBy", "fullName email role")
    .populate("assignedUsers", "fullName email role");

export const findManagedVideo = ({ videoId, user }) =>
  Video.findOne({
    _id: videoId,
    organizationId: user.organizationId,
    ...(user.role === "admin" ? {} : { uploadedBy: user.id })
  })
    .populate("uploadedBy", "fullName email role")
    .populate("assignedUsers", "fullName email role");

export const assignVideoUsers = async ({ videoId, organizationId, assignedUserIds }) => {
  const video = await Video.findOne({
    _id: videoId,
    organizationId
  });

  if (!video) {
    return null;
  }

  video.assignedUsers = Array.from(new Set(assignedUserIds));
  await video.save();

  return Video.findById(video._id)
    .populate("uploadedBy", "fullName email role")
    .populate("assignedUsers", "fullName email role");
};

export const updateVideoDetails = async ({ videoId, user, payload }) => {
  const video = await findManagedVideo({ videoId, user });

  if (!video) {
    return null;
  }

  if (typeof payload.title === "string" && payload.title.trim()) {
    video.title = payload.title.trim();
  }

  if (typeof payload.description === "string") {
    video.description = payload.description.trim();
  }

  if (typeof payload.category === "string" && payload.category.trim()) {
    video.category = payload.category.trim();
  }

  await video.save();
  return findManagedVideo({ videoId, user });
};

export const deleteVideoRecord = async ({ videoId, user }) => {
  const video = await findManagedVideo({ videoId, user });

  if (!video) {
    return null;
  }

  try {
    await fs.unlink(video.storagePath);
  } catch {
    // If the file is already gone, continue deleting the metadata record.
  }

  await Video.deleteOne({ _id: video._id });
  return video;
};

export const processVideo = async ({ videoId, io, env }) => {
  const video = await Video.findById(videoId);
  if (!video) {
    return;
  }

  video.processingState = "processing";
  video.processingProgress = 5;
  await video.save();

  io.to(video.organizationId).emit("video:updated", { videoId, progress: 5, processingState: "processing" });
  try {
    await wait(400);
    video.processingProgress = 15;
    await video.save();
    io.to(video.organizationId).emit("video:updated", {
      videoId,
      progress: 15,
      processingState: "processing",
      message: "Validating uploaded video"
    });

    const ffmpegAvailable = await binaryExists(env.ffmpegPath);
    const ffprobeAvailable = await binaryExists(env.ffprobePath);

    let metadata = {
      durationSeconds: null,
      width: null,
      height: null,
      codec: null
    };

    if (ffprobeAvailable) {
      metadata = await probeVideo({
        ffprobePath: env.ffprobePath,
        inputPath: video.storagePath
      });

      video.metadata = {
        ...video.metadata,
        ...metadata,
        processedWithFfmpeg: ffmpegAvailable
      };
      video.durationSeconds = metadata.durationSeconds;
    }

    video.processingProgress = 35;
    await video.save();
    io.to(video.organizationId).emit("video:updated", {
      videoId,
      progress: 35,
      processingState: "processing",
      message: ffprobeAvailable ? "Extracting stream metadata with FFprobe" : "Skipping FFprobe metadata extraction"
    });

    if (ffmpegAvailable) {
      const extension = path.extname(video.storedName) || ".mp4";
      const optimizedPath = video.storagePath.replace(extension, `-optimized.mp4`);
      const duration = metadata.durationSeconds || 1;

      await optimizeVideoForStreaming({
        ffmpegPath: env.ffmpegPath,
        inputPath: video.storagePath,
        outputPath: optimizedPath,
        onProgress: (secondsProcessed) => {
          const percent = Math.min(85, Math.max(40, Math.round((secondsProcessed / duration) * 50 + 35)));
          if (percent > video.processingProgress) {
            video.processingProgress = percent;
            void video.save();
            io.to(video.organizationId).emit("video:updated", {
              videoId,
              progress: percent,
              processingState: "processing",
              message: "Optimizing video for streaming with FFmpeg"
            });
          }
        }
      });

      video.optimizedStoragePath = optimizedPath;
      video.metadata = {
        ...video.metadata,
        processedWithFfmpeg: true
      };
    } else {
      await wait(900);
    }

    video.processingProgress = 90;
    await video.save();
    io.to(video.organizationId).emit("video:updated", {
      videoId,
      progress: 90,
      processingState: "processing",
      message: ffmpegAvailable ? "Running sensitivity analysis after optimization" : "Running fallback sensitivity analysis"
    });

    const classification = classifyVideoSensitivity({
      originalName: video.originalName,
      sizeBytes: video.sizeBytes,
      durationSeconds: video.metadata?.durationSeconds
    });

    video.processingState = "ready";
    video.processingProgress = 100;
    video.sensitivityStatus = classification.status;
    video.sensitivityScore = classification.score;
    video.sensitivityReasons = classification.reasons;
    await video.save();

    io.to(video.organizationId).emit("video:updated", {
      videoId,
      progress: 100,
      processingState: "ready",
      sensitivityStatus: video.sensitivityStatus,
      sensitivityScore: video.sensitivityScore,
      sensitivityReasons: video.sensitivityReasons,
      metadata: video.metadata
    });
  } catch (error) {
    video.processingState = "failed";
    video.processingProgress = 100;
    await video.save();
    io.to(video.organizationId).emit("video:updated", {
      videoId,
      progress: 100,
      processingState: "failed",
      message: error.message || "Video processing failed"
    });
  }
};
