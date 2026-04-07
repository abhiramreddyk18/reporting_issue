import fs from "fs/promises";
import path from "path";
import { fileURLToPath } from "url";

const currentFilePath = fileURLToPath(import.meta.url);
const currentDir = path.dirname(currentFilePath);
const uploadsDir = path.resolve(currentDir, "../../uploads");

const extensionByMimeType = {
  "image/jpeg": ".jpg",
  "image/png": ".png",
  "image/webp": ".webp"
};

export const uploadIssueImage = async (req, res, next) => {
  try {
    if (!req.file) {
      const error = new Error("Image file is required");
      error.statusCode = 400;
      throw error;
    }

    await fs.mkdir(uploadsDir, { recursive: true });

    const fileExtension = extensionByMimeType[req.file.mimetype] || ".jpg";
    const fileName = `${Date.now()}-${Math.round(Math.random() * 1e9)}${fileExtension}`;
    const absoluteFilePath = path.join(uploadsDir, fileName);

    await fs.writeFile(absoluteFilePath, req.file.buffer);

    res.status(201).json({
      imageUrl: `${req.protocol}://${req.get("host")}/uploads/${fileName}`,
      fileName
    });
  } catch (error) {
    next(error);
  }
};
