import { getCloudinary } from "../config/cloudinary.js";

const uploadToCloudinary = (fileBuffer, folder) =>
  new Promise((resolve, reject) => {
    const cloudinary = getCloudinary();
    const stream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: "image"
      },
      (error, result) => {
        if (error) {
          reject(error);
          return;
        }

        resolve(result);
      }
    );

    stream.end(fileBuffer);
  });

export const uploadIssueImage = async (req, res, next) => {
  try {
    if (!req.file) {
      const error = new Error("Image file is required");
      error.statusCode = 400;
      throw error;
    }

    const result = await uploadToCloudinary(req.file.buffer, "community-issue-reporter/issues");

    res.status(201).json({
      imageUrl: result.secure_url,
      publicId: result.public_id
    });
  } catch (error) {
    next(error);
  }
};
