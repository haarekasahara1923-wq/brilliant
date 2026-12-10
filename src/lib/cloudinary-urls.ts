/**
 * Client-safe Cloudinary delivery URL helpers (f_auto, q_auto).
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

export function getVideoThumbnailUrl(videoUrl: string): string {
  if (!videoUrl) return "";
  if (
    !videoUrl.includes("res.cloudinary.com") ||
    !videoUrl.includes("/video/upload/")
  ) {
    return "";
  }
  const withTransform = videoUrl.replace(
    "/video/upload/",
    "/video/upload/so_1,f_auto,q_auto/"
  );
  return withTransform.replace(/\.(mp4|webm|mov|mkv)(\?.*)?$/i, ".jpg");
}
