"use client";

import React, { useRef, useState } from "react";
import { Upload, Trash2, FileText, Film, ImageIcon, RefreshCw } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

export type UploadedMedia = {
  url: string;
  publicId: string;
  resourceType: "image" | "video" | "raw";
  format?: string;
  bytes?: number;
};

interface MediaUploaderProps {
  label: string;
  accept?: "image" | "video" | "pdf" | "all";
  subfolder?: string;
  value: string;
  publicId?: string;
  resourceType?: "image" | "video" | "raw";
  onChange: (media: UploadedMedia) => void;
  onRemove?: () => void;
  helperText?: string;
}

const MIME_MAP = {
  image: [
    "image/jpeg",
    "image/png",
    "image/webp",
    "image/avif",
    "image/x-icon",
    "image/vnd.microsoft.icon",
    "image/svg+xml",
  ],
  video: ["video/mp4", "video/webm", "video/quicktime"],
  pdf: ["application/pdf"],
};

const MAX_BYTES = {
  image: 10 * 1024 * 1024, // 10 MB
  video: 100 * 1024 * 1024, // 100 MB
  pdf: 20 * 1024 * 1024, // 20 MB
};

export async function uploadFileDirectToCloudinary(
  file: File,
  accept: "image" | "video" | "pdf" | "all",
  subfolder: string,
  onProgress?: (percent: number) => void
): Promise<UploadedMedia> {
  const isImage = MIME_MAP.image.includes(file.type);
  const isVideo = MIME_MAP.video.includes(file.type);
  const isPdf = MIME_MAP.pdf.includes(file.type);

  if (accept === "image" && !isImage) {
    throw new Error("Please select a valid image file (JPEG, PNG, WebP, AVIF, SVG, or ICO).");
  }
  if (accept === "video" && !isVideo) {
    throw new Error("Please select a valid video file (MP4, WebM, or MOV).");
  }
  if (accept === "pdf" && !isPdf) {
    throw new Error("Please select a valid PDF document.");
  }
  if (accept === "all" && !isImage && !isVideo && !isPdf) {
    throw new Error("Unsupported file type. Allowed: images, videos, and PDFs.");
  }

  const maxLimit = isVideo
    ? MAX_BYTES.video
    : isPdf
      ? MAX_BYTES.pdf
      : MAX_BYTES.image;

  if (file.size > maxLimit) {
    const limitMb = Math.round(maxLimit / (1024 * 1024));
    throw new Error(`File exceeds maximum allowed size of ${limitMb} MB.`);
  }

  const signRes = await fetch("/api/admin/cloudinary-sign", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ subfolder }),
  });

  if (!signRes.ok) {
    const err = await signRes.json().catch(() => ({}));
    throw new Error(err.error || "Failed to obtain Cloudinary upload signature.");
  }

  const { signature, timestamp, folder, cloudName, apiKey } =
    await signRes.json();

  const targetResourceType: "image" | "video" | "raw" = isVideo
    ? "video"
    : isPdf
      ? "raw"
      : "image";

  const uploadUrl = `https://api.cloudinary.com/v1_1/${cloudName}/${targetResourceType}/upload`;
  const formData = new FormData();
  formData.append("file", file);
  formData.append("api_key", apiKey);
  formData.append("timestamp", String(timestamp));
  formData.append("signature", signature);
  formData.append("folder", folder);

  return new Promise<UploadedMedia>((resolve, reject) => {
    const xhr = new XMLHttpRequest();
    xhr.open("POST", uploadUrl);

    xhr.upload.onprogress = (event) => {
      if (event.lengthComputable && onProgress) {
        onProgress(Math.round((event.loaded / event.total) * 100));
      }
    };

    xhr.onload = () => {
      if (xhr.status >= 200 && xhr.status < 300) {
        const data = JSON.parse(xhr.responseText);
        resolve({
          url: data.secure_url,
          publicId: data.public_id,
          resourceType: targetResourceType,
          format: data.format || "",
          bytes: data.bytes || file.size,
        });
      } else {
        let message = "Cloudinary upload failed.";
        try {
          const parsed = JSON.parse(xhr.responseText);
          if (parsed?.error?.message) message = parsed.error.message;
        } catch {
          // ignore
        }
        reject(new Error(message));
      }
    };

    xhr.onerror = () => reject(new Error("Network error during upload."));
    xhr.send(formData);
  });
}

export function MediaUploader({
  label,
  accept = "image",
  subfolder = "general",
  value,
  publicId,
  resourceType = "image",
  onChange,
  onRemove,
  helperText,
}: MediaUploaderProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const { showToast } = useToast();
  const [uploading, setUploading] = useState(false);
  const [progress, setProgress] = useState(0);

  const acceptAttr =
    accept === "image"
      ? "image/jpeg,image/png,image/webp,image/avif,image/svg+xml,image/x-icon"
      : accept === "video"
        ? "video/mp4,video/webm,video/quicktime"
        : accept === "pdf"
          ? "application/pdf"
          : "image/*,video/mp4,video/webm,video/quicktime,application/pdf";

  async function handleFileChange(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading(true);
    setProgress(0);

    try {
      const oldPublicId = publicId;
      const oldResourceType = resourceType;

      const uploaded = await uploadFileDirectToCloudinary(
        file,
        accept,
        subfolder,
        (pct) => setProgress(pct)
      );

      if (oldPublicId) {
        await fetch("/api/admin/cloudinary-delete", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            publicId: oldPublicId,
            resourceType: oldResourceType,
          }),
        }).catch(() => {});
      }

      onChange(uploaded);
      showToast("File uploaded successfully.", "success");
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Upload failed.",
        "error"
      );
    } finally {
      setUploading(false);
      setProgress(0);
      if (inputRef.current) inputRef.current.value = "";
    }
  }

  async function handleRemove() {
    if (publicId) {
      await fetch("/api/admin/cloudinary-delete", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ publicId, resourceType }),
      }).catch(() => {});
    }
    if (onRemove) {
      onRemove();
    } else {
      onChange({ url: "", publicId: "", resourceType });
    }
  }

  const isPdfUrl =
    resourceType === "raw" || value.toLowerCase().endsWith(".pdf");
  const isVideoUrl =
    resourceType === "video" ||
    /\.(mp4|webm|mov)(\?.*)?$/i.test(value);

  return (
    <div className="space-y-2">
      <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
        {label}
      </label>

      {value ? (
        <div className="rounded-lg border border-gold/25 bg-obsidian p-3 flex flex-col sm:flex-row items-start sm:items-center gap-4">
          <div className="h-20 w-28 shrink-0 overflow-hidden rounded-md border border-white/10 bg-charcoal flex items-center justify-center">
            {isPdfUrl ? (
              <FileText className="h-8 w-8 text-gold" />
            ) : isVideoUrl ? (
              <Film className="h-8 w-8 text-gold" />
            ) : (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={value}
                alt={label}
                className="h-full w-full object-cover"
              />
            )}
          </div>
          <div className="flex-1 min-w-0 space-y-2">
            <p className="truncate text-xs text-offwhite/70">{value}</p>
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={() => inputRef.current?.click()}
                disabled={uploading}
                className="inline-flex items-center gap-1.5 rounded-md border border-gold/40 px-3 py-1.5 text-xs font-medium text-gold hover:bg-gold/10 disabled:opacity-50"
              >
                <RefreshCw className="h-3.5 w-3.5" />
                Replace
              </button>
              <button
                type="button"
                onClick={handleRemove}
                disabled={uploading}
                className="inline-flex items-center gap-1.5 rounded-md border border-red-500/30 px-3 py-1.5 text-xs font-medium text-red-300 hover:bg-red-500/10 disabled:opacity-50"
              >
                <Trash2 className="h-3.5 w-3.5" />
                Remove
              </button>
            </div>
          </div>
        </div>
      ) : (
        <button
          type="button"
          onClick={() => inputRef.current?.click()}
          disabled={uploading}
          className="flex w-full flex-col items-center justify-center rounded-lg border border-dashed border-gold/35 bg-obsidian/60 px-4 py-6 text-center hover:border-gold/70 hover:bg-obsidian transition disabled:opacity-50"
        >
          {accept === "pdf" ? (
            <FileText className="h-7 w-7 text-gold/80 mb-2" />
          ) : accept === "video" ? (
            <Film className="h-7 w-7 text-gold/80 mb-2" />
          ) : (
            <ImageIcon className="h-7 w-7 text-gold/80 mb-2" />
          )}
          <span className="inline-flex items-center gap-1.5 text-sm font-medium text-offwhite">
            <Upload className="h-4 w-4 text-gold" />
            {uploading ? `Uploading... ${progress}%` : "Click to upload"}
          </span>
          {helperText && (
            <span className="mt-1 text-xs text-offwhite/50">{helperText}</span>
          )}
        </button>
      )}

      {uploading && (
        <div className="w-full overflow-hidden rounded-full bg-white/10 h-2">
          <div
            className="h-full bg-gold transition-all duration-150"
            style={{ width: `${progress}%` }}
          />
        </div>
      )}

      <input
        ref={inputRef}
        type="file"
        accept={acceptAttr}
        onChange={handleFileChange}
        className="hidden"
      />
    </div>
  );
}
