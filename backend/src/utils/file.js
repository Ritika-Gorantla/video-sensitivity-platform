import fs from "node:fs/promises";
import path from "node:path";

export const ensureDirectory = async (directoryPath) => {
  await fs.mkdir(directoryPath, { recursive: true });
};

export const sanitizeFileName = (name) =>
  name.replace(/[^a-zA-Z0-9._-]/g, "-").toLowerCase();

export const getFileExtension = (filename) => path.extname(filename).toLowerCase();

