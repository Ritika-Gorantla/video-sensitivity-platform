import mongoose from "mongoose";

const videoSchema = new mongoose.Schema(
  {
    organizationId: {
      type: String,
      required: true,
      index: true
    },
    uploadedBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    assignedUsers: {
      type: [{ type: mongoose.Schema.Types.ObjectId, ref: "User" }],
      default: []
    },
    title: {
      type: String,
      required: true,
      trim: true
    },
    description: {
      type: String,
      default: ""
    },
    category: {
      type: String,
      default: "general"
    },
    originalName: {
      type: String,
      required: true
    },
    storedName: {
      type: String,
      required: true
    },
    mimeType: {
      type: String,
      required: true
    },
    sizeBytes: {
      type: Number,
      required: true
    },
    durationSeconds: {
      type: Number,
      default: null
    },
    storagePath: {
      type: String,
      required: true
    },
    optimizedStoragePath: {
      type: String,
      default: null
    },
    processingState: {
      type: String,
      enum: ["uploaded", "processing", "ready", "failed"],
      default: "uploaded",
      index: true
    },
    processingProgress: {
      type: Number,
      default: 0
    },
    sensitivityStatus: {
      type: String,
      enum: ["pending", "safe", "flagged"],
      default: "pending",
      index: true
    },
    sensitivityScore: {
      type: Number,
      default: null
    },
    sensitivityReasons: {
      type: [String],
      default: []
    },
    metadata: {
      durationSeconds: {
        type: Number,
        default: null
      },
      width: {
        type: Number,
        default: null
      },
      height: {
        type: Number,
        default: null
      },
      codec: {
        type: String,
        default: null
      },
      processedWithFfmpeg: {
        type: Boolean,
        default: false
      }
    }
  },
  { timestamps: true }
);

videoSchema.index({ organizationId: 1, createdAt: -1 });
videoSchema.index({ organizationId: 1, sensitivityStatus: 1 });
videoSchema.index({ organizationId: 1, category: 1 });
videoSchema.index({ organizationId: 1, assignedUsers: 1 });

export const Video = mongoose.model("Video", videoSchema);
