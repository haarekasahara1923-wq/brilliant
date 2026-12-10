import { v2 as cloudinary } from "cloudinary";

export const CLOUDINARY_FOLDER = "prathvi-law-college";

export const MAX_IMAGE_BYTES = 10 * 1024 * 1024; // 10 MB
export const MAX_VIDEO_BYTES = 100 * 1024 * 1024; // 100 MB
export const MAX_PDF_BYTES = 20 * 1024 * 1024; // 20 MB

export const ALLOWED_IMAGE_MIME = [
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/avif",
  "image/x-icon",
  "image/vnd.microsoft.icon",
  "image/svg+xml",
];

export const ALLOWED_VIDEO_MIME = [
  "video/mp4",
  "video/webm",
  "video/quicktime",
];

export const ALLOWED_PDF_MIME = ["application/pdf"];

function configureCloudinary() {
  const cloudName = process.env.CLOUDINARY_CLOUD_NAME;
  const apiKey = process.env.CLOUDINARY_API_KEY;
  const apiSecret = process.env.CLOUDINARY_API_SECRET;

  if (!cloudName || !apiKey || !apiSecret) {
    throw new Error("Cloudinary environment variables are not configured.");
  }

  cloudinary.config({
    cloud_name: cloudName,
    api_key: apiKey,
    api_secret: apiSecret,
    secure: true,
  });

  return { cloudName, apiKey, apiSecret };
}

export function createCloudinaryUploadSignature(subfolder = "general") {
  const { cloudName, apiKey, apiSecret } = configureCloudinary();
  const timestamp = Math.round(Date.now() / 1000);
  const cleanSubfolder = subfolder.replace(/[^a-zA-Z0-9_-]/g, "");
  const folder = cleanSubfolder
    ? `${CLOUDINARY_FOLDER}/${cleanSubfolder}`
    : CLOUDINARY_FOLDER;

  const paramsToSign = {
    folder,
    timestamp,
  };

  const signature = cloudinary.utils.api_sign_request(paramsToSign, apiSecret);

  return {
    signature,
    timestamp,
    folder,
    cloudName,
    apiKey,
  };
}

export async function deleteCloudinaryAsset(
  publicId: string,
  resourceType: "image" | "video" | "raw" = "image"
): Promise<void> {
  if (!publicId || !publicId.trim()) return;
  try {
    configureCloudinary();
    await cloudinary.uploader.destroy(publicId, {
      resource_type: resourceType,
      invalidate: true,
    });
  } catch (error) {
    console.error("Failed to delete Cloudinary asset:", publicId, error);
  }
}

/**
 * Injects f_auto,q_auto into Cloudinary image URLs for optimal delivery.
 */
export function getOptimizedImageUrl(url: string): string {
  if (!url) return "";
  if (!url.includes("res.cloudinary.com") || !url.includes("/upload/")) {
    return url;
  }
  if (url.includes("/upload/f_auto,q_auto")) {
    return url;
  }
  return url.replace("/upload/", "/upload/f_auto,q_auto/");
}

/**
 * Generates an optimized JPG thumbnail URL from a Cloudinary video URL.
 */
export function getVideoThumbnailUrl(videoUrl: string): string {
  if (!videoUrl) return "";
  if (!videoUrl.includes("res.cloudinary.com") || !videoUrl.includes("/video/upload/")) {
    return "";
  }
  const withTransform = videoUrl.replace(
    "/video/upload/",
    "/video/upload/so_1,f_auto,q_auto/"
  );
  return withTransform.replace(/\.(mp4|webm|mov|mkv)(\?.*)?$/i, ".jpg");
}
