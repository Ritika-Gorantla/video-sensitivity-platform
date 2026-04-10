import { spawn } from "node:child_process";

const runCommand = (command, args) =>
  new Promise((resolve, reject) => {
    const child = spawn(command, args, { stdio: ["ignore", "pipe", "pipe"] });
    let stdout = "";
    let stderr = "";

    child.stdout.on("data", (chunk) => {
      stdout += chunk.toString();
    });

    child.stderr.on("data", (chunk) => {
      stderr += chunk.toString();
    });

    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve({ stdout, stderr });
        return;
      }

      reject(new Error(stderr || `${command} exited with code ${code}`));
    });
  });

export const binaryExists = async (command) => {
  try {
    await runCommand(command, ["-version"]);
    return true;
  } catch {
    return false;
  }
};

export const probeVideo = async ({ ffprobePath, inputPath }) => {
  const { stdout } = await runCommand(ffprobePath, [
    "-v",
    "error",
    "-print_format",
    "json",
    "-show_streams",
    "-show_format",
    inputPath
  ]);

  const metadata = JSON.parse(stdout);
  const videoStream = metadata.streams?.find((stream) => stream.codec_type === "video");

  return {
    durationSeconds: metadata.format?.duration ? Number(metadata.format.duration) : null,
    width: videoStream?.width ?? null,
    height: videoStream?.height ?? null,
    codec: videoStream?.codec_name ?? null
  };
};

export const optimizeVideoForStreaming = async ({
  ffmpegPath,
  inputPath,
  outputPath,
  onProgress
}) =>
  new Promise((resolve, reject) => {
    const args = [
      "-y",
      "-i",
      inputPath,
      "-movflags",
      "+faststart",
      "-preset",
      "veryfast",
      "-crf",
      "28",
      "-c:v",
      "libx264",
      "-c:a",
      "aac",
      outputPath
    ];

    const child = spawn(ffmpegPath, args, { stdio: ["ignore", "ignore", "pipe"] });
    let lastRatio = 0;
    let stderr = "";

    child.stderr.on("data", (chunk) => {
      const text = chunk.toString();
      stderr += text;

      const match = text.match(/time=(\d{2}):(\d{2}):(\d{2}\.\d+)/);
      if (match && onProgress) {
        const [, hh, mm, ss] = match;
        const seconds = Number(hh) * 3600 + Number(mm) * 60 + Number(ss);
        if (Number.isFinite(seconds) && seconds > lastRatio) {
          lastRatio = seconds;
          onProgress(seconds);
        }
      }
    });

    child.on("error", reject);
    child.on("close", (code) => {
      if (code === 0) {
        resolve();
        return;
      }

      reject(new Error(stderr || `ffmpeg exited with code ${code}`));
    });
  });
