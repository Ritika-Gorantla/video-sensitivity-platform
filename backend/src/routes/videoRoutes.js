import express from "express";
import multer from "multer";
import path from "node:path";

import { asyncHandler } from "../utils/asyncHandler.js";
import { AppError } from "../utils/AppError.js";
import { ensureDirectory, getFileExtension } from "../utils/file.js";

const allowedExtensions = new Set([".mp4", ".webm", ".mov", ".mkv"]);

export const createVideoRouter = async ({ videoController, authenticate, authorize, env }) => {
  await ensureDirectory(env.tempRoot);

  const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, env.tempRoot),
    filename: (req, file, cb) => cb(null, `${Date.now()}-${file.originalname.replace(/\s+/g, "-")}`)
  });

  const upload = multer({
    storage,
    limits: { fileSize: env.maxFileSizeMb * 1024 * 1024 },
    fileFilter: (req, file, cb) => {
      const extension = getFileExtension(file.originalname);
      if (!allowedExtensions.has(extension)) {
        cb(new AppError("Unsupported video file type", 400));
        return;
      }

      cb(null, true);
    }
  });

  const router = express.Router();

  router.use(authenticate);

  router.get("/", asyncHandler(videoController.listVideos));
  router.get("/:videoId", asyncHandler(videoController.getVideo));
  router.get("/:videoId/stream", asyncHandler(videoController.streamVideo));
  router.patch("/:videoId/assign", authorize("admin"), asyncHandler(videoController.assignUsers));
  router.patch("/:videoId", authorize("editor", "admin"), asyncHandler(videoController.updateVideo));
  router.delete("/:videoId", authorize("editor", "admin"), asyncHandler(videoController.deleteVideo));
  router.post(
    "/upload",
    authorize("editor", "admin"),
    upload.single("video"),
    asyncHandler(videoController.uploadVideo)
  );

  return router;
};
