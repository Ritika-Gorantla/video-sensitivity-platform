import fs from "node:fs";

import { AppError } from "../utils/AppError.js";
import { User } from "../models/User.js";
import {
  assignVideoUsers,
  createVideoRecord,
  deleteVideoRecord,
  findVideoForUser,
  listOrganizationVideos,
  processVideo,
  updateVideoDetails
} from "../services/videoService.js";

export const buildVideoController = ({ io, env }) => ({
  uploadVideo: async (req, res) => {
    if (!req.file) {
      throw new AppError("Video file is required", 400);
    }

    const video = await createVideoRecord({
      file: req.file,
      body: req.body,
      user: req.user,
      env
    });

    void processVideo({ videoId: video._id.toString(), io, env });

    return res.status(201).json({
      message: "Video uploaded successfully",
      video
    });
  },

  listVideos: async (req, res) => {
    const videos = await listOrganizationVideos({ user: req.user, query: req.query });
    return res.json({ videos });
  },

  getVideo: async (req, res) => {
    const video = await findVideoForUser({ videoId: req.params.videoId, user: req.user });

    if (!video) {
      throw new AppError("Video not found", 404);
    }

    return res.json({ video });
  },

  assignUsers: async (req, res) => {
    const assignedUserIds = Array.isArray(req.body.assignedUserIds) ? req.body.assignedUserIds : [];

    const organizationUsers = await User.find({
      organizationId: req.user.organizationId,
      _id: { $in: assignedUserIds }
    })
      .select("_id")
      .lean();

    if (organizationUsers.length !== assignedUserIds.length) {
      throw new AppError("One or more selected users do not belong to this organisation", 400);
    }

    const video = await assignVideoUsers({
      videoId: req.params.videoId,
      organizationId: req.user.organizationId,
      assignedUserIds
    });

    if (!video) {
      throw new AppError("Video not found", 404);
    }

    return res.json({
      message: "Video access updated",
      video
    });
  },

  updateVideo: async (req, res) => {
    const video = await updateVideoDetails({
      videoId: req.params.videoId,
      user: req.user,
      payload: req.body
    });

    if (!video) {
      throw new AppError("Video not found or not editable by this user", 404);
    }

    return res.json({
      message: "Video details updated",
      video
    });
  },

  deleteVideo: async (req, res) => {
    const video = await deleteVideoRecord({
      videoId: req.params.videoId,
      user: req.user
    });

    if (!video) {
      throw new AppError("Video not found or not deletable by this user", 404);
    }

    return res.json({
      message: "Video deleted",
      videoId: req.params.videoId
    });
  },

  streamVideo: async (req, res) => {
    const video = await findVideoForUser({ videoId: req.params.videoId, user: req.user });

    if (!video) {
      throw new AppError("Video not found", 404);
    }

    if (video.processingState !== "ready") {
      throw new AppError("Video is not ready for streaming yet", 409);
    }

    const streamPath = video.optimizedStoragePath || video.storagePath;
    const streamMimeType = video.optimizedStoragePath ? "video/mp4" : video.mimeType;
    const stat = fs.statSync(streamPath);
    const fileSize = stat.size;
    const range = req.headers.range;

    if (!range) {
      res.writeHead(200, {
        "Content-Length": fileSize,
        "Content-Type": streamMimeType,
        "Accept-Ranges": "bytes"
      });

      fs.createReadStream(streamPath).pipe(res);
      return;
    }

    const [startValue, endValue] = range.replace(/bytes=/, "").split("-");
    const start = Number.parseInt(startValue, 10);
    const end = endValue ? Number.parseInt(endValue, 10) : fileSize - 1;

    if (Number.isNaN(start) || Number.isNaN(end) || start >= fileSize || end >= fileSize) {
      throw new AppError("Invalid range request", 416);
    }

    res.writeHead(206, {
      "Content-Range": `bytes ${start}-${end}/${fileSize}`,
      "Accept-Ranges": "bytes",
      "Content-Length": end - start + 1,
      "Content-Type": streamMimeType
    });

    fs.createReadStream(streamPath, { start, end }).pipe(res);
  }
});
