import { v2 as cloudinary } from "cloudinary";

const requiredKeys = ["CLOUDINARY_CLOUD_NAME", "CLOUDINARY_API_KEY", "CLOUDINARY_API_SECRET"];

export const isCloudinaryConfigured = () => requiredKeys.every((key) => Boolean(process.env[key]));

export const getCloudinary = () => {
  if (!isCloudinaryConfigured()) {
    const error = new Error("Cloudinary is not fully configured");
    error.statusCode = 500;
    throw error;
  }

  cloudinary.config({
    cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
    api_key: process.env.CLOUDINARY_API_KEY,
    api_secret: process.env.CLOUDINARY_API_SECRET,
    secure: true
  });

  return cloudinary;
};
