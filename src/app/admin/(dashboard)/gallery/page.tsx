"use client";

import React, { useCallback, useEffect, useRef, useState } from "react";
import {
  Edit2,
  Trash2,
  Eye,
  EyeOff,
  Upload,
  FileText,
  Film,
  Save,
  X,
  FolderPlus,
} from "lucide-react";
import {
  getGalleryAdminData,
  saveGalleryAlbum,
  deleteGalleryAlbum,
  toggleAlbumPublish,
  saveGalleryItem,
  bulkCreateGalleryItems,
  deleteGalleryItem,
  toggleGalleryItemPublish,
} from "@/app/admin/actions/gallery";
import {
  MediaUploader,
  uploadFileDirectToCloudinary,
} from "@/components/admin/MediaUploader";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";

type Album = {
  id: number;
  title: string;
  slug: string;
  description: string;
  coverUrl: string;
  coverPublicId: string;
  sortOrder: number;
  isPublished: boolean;
};

type GalleryItem = {
  id: number;
  albumId: number | null;
  mediaType: string;
  title: string;
  caption: string;
  category: string;
  url: string;
  publicId: string;
  resourceType: string;
  format: string;
  bytes: number;
  sortOrder: number;
  isPublished: boolean;
};

export default function AdminGalleryPage() {
  const { showToast } = useToast();
  const multiInputRef = useRef<HTMLInputElement>(null);

  const [albums, setAlbums] = useState<Album[]>([]);
  const [items, setItems] = useState<GalleryItem[]>([]);
  const [loading, setLoading] = useState(true);

  const [editingAlbum, setEditingAlbum] = useState<Partial<Album> | null>(null);
  const [savingAlbum, setSavingAlbum] = useState(false);

  const [editingItem, setEditingItem] = useState<Partial<GalleryItem> | null>(
    null
  );
  const [savingItem, setSavingItem] = useState(false);

  const [bulkAlbumId, setBulkAlbumId] = useState<string>("");
  const [bulkCategory, setBulkCategory] = useState<string>("Campus");
  const [bulkUploading, setBulkUploading] = useState(false);
  const [bulkProgress, setBulkProgress] = useState<{
    current: number;
    total: number;
    percent: number;
  } | null>(null);

  const [deleteTarget, setDeleteTarget] = useState<{
    kind: "album" | "item";
    id: number;
  } | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getGalleryAdminData();
      setAlbums(data.albums);
      setItems(data.items);
    } catch {
      showToast("Failed to load gallery.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    getGalleryAdminData()
      .then((data) => {
        if (!active) return;
        setAlbums(data.albums);
        setItems(data.items);
      })
      .catch(() => showToast("Failed to load gallery.", "error"))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  async function handleSaveAlbum(e: React.FormEvent) {
    e.preventDefault();
    if (!editingAlbum) return;
    setSavingAlbum(true);
    try {
      const slug =
        editingAlbum.slug?.trim() ||
        (editingAlbum.title || "album")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-");
      const res = await saveGalleryAlbum({
        id: editingAlbum.id,
        title: editingAlbum.title || "",
        slug,
        description: editingAlbum.description || "",
        coverUrl: editingAlbum.coverUrl || "",
        coverPublicId: editingAlbum.coverPublicId || "",
        sortOrder: editingAlbum.sortOrder ?? albums.length + 1,
        isPublished: editingAlbum.isPublished ?? true,
      });
      if (res.ok) {
        showToast("Album saved.", "success");
        setEditingAlbum(null);
        await load();
      } else {
        showToast(res.error || "Failed to save album.", "error");
      }
    } finally {
      setSavingAlbum(false);
    }
  }

  async function handleBulkUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    setBulkUploading(true);
    const uploadedItems: Array<{
      albumId: number | null;
      mediaType: "image" | "video" | "pdf";
      title: string;
      caption: string;
      category: string;
      url: string;
      publicId: string;
      resourceType: "image" | "video" | "raw";
      format: string;
      bytes: number;
      sortOrder: number;
      isPublished: boolean;
    }> = [];

    try {
      for (let i = 0; i < files.length; i++) {
        const file = files[i];
        setBulkProgress({ current: i + 1, total: files.length, percent: 0 });
        const uploaded = await uploadFileDirectToCloudinary(
          file,
          "all",
          "gallery",
          (pct) =>
            setBulkProgress({
              current: i + 1,
              total: files.length,
              percent: pct,
            })
        );
        const mediaType: "image" | "video" | "pdf" =
          uploaded.resourceType === "video"
            ? "video"
            : uploaded.resourceType === "raw"
              ? "pdf"
              : "image";
        const cleanTitle = file.name.replace(/\.[^.]+$/, "");
        uploadedItems.push({
          albumId: bulkAlbumId ? Number(bulkAlbumId) : null,
          mediaType,
          title: cleanTitle,
          caption: "",
          category: bulkCategory.trim() || "Campus",
          url: uploaded.url,
          publicId: uploaded.publicId,
          resourceType: uploaded.resourceType,
          format: uploaded.format || "",
          bytes: uploaded.bytes || file.size,
          sortOrder: items.length + i + 1,
          isPublished: true,
        });
      }

      if (uploadedItems.length > 0) {
        const res = await bulkCreateGalleryItems(uploadedItems);
        if (res.ok) {
          showToast(
            `${uploadedItems.length} file(s) uploaded and added to gallery.`,
            "success"
          );
          await load();
        } else {
          showToast(res.error || "Failed to save gallery items.", "error");
        }
      }
    } catch (error) {
      showToast(
        error instanceof Error ? error.message : "Bulk upload failed.",
        "error"
      );
    } finally {
      setBulkUploading(false);
      setBulkProgress(null);
      if (multiInputRef.current) multiInputRef.current.value = "";
    }
  }

  async function handleSaveItem(e: React.FormEvent) {
    e.preventDefault();
    if (!editingItem || !editingItem.url) {
      showToast("Media file is required.", "error");
      return;
    }
    setSavingItem(true);
    try {
      const res = await saveGalleryItem({
        id: editingItem.id,
        albumId: editingItem.albumId ?? null,
        mediaType: (editingItem.mediaType as "image" | "video" | "pdf") || "image",
        title: editingItem.title || "",
        caption: editingItem.caption || "",
        category: editingItem.category || "Campus",
        url: editingItem.url,
        publicId: editingItem.publicId || "",
        resourceType:
          (editingItem.resourceType as "image" | "video" | "raw") || "image",
        format: editingItem.format || "",
        bytes: editingItem.bytes || 0,
        sortOrder: editingItem.sortOrder ?? 0,
        isPublished: editingItem.isPublished ?? true,
      });
      if (res.ok) {
        showToast("Gallery item updated.", "success");
        setEditingItem(null);
        await load();
      } else {
        showToast(res.error || "Failed to update item.", "error");
      }
    } finally {
      setSavingItem(false);
    }
  }

  async function handleDelete() {
    if (!deleteTarget) return;
    setDeleting(true);
    try {
      if (deleteTarget.kind === "album") {
        await deleteGalleryAlbum(deleteTarget.id);
        showToast("Album deleted.", "success");
      } else {
        await deleteGalleryItem(deleteTarget.id);
        showToast("Media item deleted from gallery and Cloudinary.", "success");
      }
      setDeleteTarget(null);
      await load();
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-offwhite/60">Loading gallery...</p>;
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-offwhite">
            Gallery & Media Manager
          </h1>
          <p className="mt-1 text-sm text-offwhite/65">
            Organize albums and upload multiple images, videos, and PDF
            documents directly to Cloudinary.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditingAlbum({
              title: "",
              slug: "",
              description: "",
              coverUrl: "",
              coverPublicId: "",
              sortOrder: albums.length + 1,
              isPublished: true,
            })
          }
          className="inline-flex items-center gap-2 rounded-lg border border-gold/40 px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/10"
        >
          <FolderPlus className="h-4 w-4" />
          New Album
        </button>
      </div>

      {/* Album Form */}
      {editingAlbum && (
        <form
          onSubmit={handleSaveAlbum}
          className="space-y-4 rounded-xl border border-gold/40 bg-charcoal p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-gold-light">
              {editingAlbum.id ? "Edit Album" : "New Album"}
            </h2>
            <button
              type="button"
              onClick={() => setEditingAlbum(null)}
              className="text-offwhite/60 hover:text-offwhite"
            >
              <X className="h-5 w-5" />
            </button>
          </div>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                Album Title
              </label>
              <input
                type="text"
                required
                value={editingAlbum.title || ""}
                onChange={(e) =>
                  setEditingAlbum((p) => ({ ...p, title: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                Slug
              </label>
              <input
                type="text"
                value={editingAlbum.slug || ""}
                onChange={(e) =>
                  setEditingAlbum((p) => ({ ...p, slug: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              />
            </div>
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Description
            </label>
            <input
              type="text"
              value={editingAlbum.description || ""}
              onChange={(e) =>
                setEditingAlbum((p) => ({ ...p, description: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <MediaUploader
            label="Album Cover Image"
            accept="image"
            subfolder="gallery/covers"
            value={editingAlbum.coverUrl || ""}
            publicId={editingAlbum.coverPublicId || ""}
            onChange={(m) =>
              setEditingAlbum((p) => ({
                ...p,
                coverUrl: m.url,
                coverPublicId: m.publicId,
              }))
            }
          />
          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditingAlbum(null)}
              className="rounded-lg border border-white/15 px-4 py-2 text-sm text-offwhite/80"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingAlbum}
              className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2 text-sm font-semibold text-obsidian hover:bg-gold-light"
            >
              <Save className="h-4 w-4" />
              {savingAlbum ? "Saving..." : "Save Album"}
            </button>
          </div>
        </form>
      )}

      {/* Albums List */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {albums.map((album) => (
          <div
            key={album.id}
            className="rounded-xl border border-white/10 bg-charcoal p-4 flex items-center justify-between gap-3"
          >
            <div className="min-w-0">
              <h3 className="font-serif text-base font-semibold text-offwhite truncate">
                {album.title}
              </h3>
              <p className="text-xs text-offwhite/60 truncate">
                {album.description || album.slug}
              </p>
            </div>
            <div className="flex items-center gap-1 shrink-0">
              <button
                type="button"
                onClick={async () => {
                  await toggleAlbumPublish(album.id, !album.isPublished);
                  await load();
                }}
                className="rounded p-1.5 text-offwhite/70 hover:text-gold"
              >
                {album.isPublished ? (
                  <Eye className="h-4 w-4" />
                ) : (
                  <EyeOff className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={() => setEditingAlbum(album)}
                className="rounded p-1.5 text-gold hover:bg-gold/10"
              >
                <Edit2 className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setDeleteTarget({ kind: "album", id: album.id })}
                className="rounded p-1.5 text-red-400 hover:bg-red-500/10"
              >
                <Trash2 className="h-4 w-4" />
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Multi-File Upload Box */}
      <div className="rounded-xl border border-gold/25 bg-charcoal p-6 space-y-4">
        <h2 className="font-serif text-lg font-semibold text-gold-light">
          Upload Multiple Photos, Videos & PDFs
        </h2>
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Assign to Album
            </label>
            <select
              value={bulkAlbumId}
              onChange={(e) => setBulkAlbumId(e.target.value)}
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            >
              <option value="">No specific album</option>
              {albums.map((a) => (
                <option key={a.id} value={a.id}>
                  {a.title}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Default Category
            </label>
            <input
              type="text"
              value={bulkCategory}
              onChange={(e) => setBulkCategory(e.target.value)}
              placeholder="Campus, Workshops, Seminars..."
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <button
          type="button"
          disabled={bulkUploading}
          onClick={() => multiInputRef.current?.click()}
          className="flex w-full flex-col items-center justify-center rounded-xl border-2 border-dashed border-gold/40 bg-obsidian/70 px-6 py-8 text-center hover:border-gold transition disabled:opacity-60"
        >
          <Upload className="h-8 w-8 text-gold mb-2" />
          <span className="text-sm font-semibold text-offwhite">
            {bulkUploading && bulkProgress
              ? `Uploading file ${bulkProgress.current} of ${bulkProgress.total} (${bulkProgress.percent}%)...`
              : "Click to select multiple images, videos, or PDFs"}
          </span>
          <span className="mt-1 text-xs text-offwhite/55">
            Direct signed upload to Cloudinary (Images max 10 MB, PDFs max 20
            MB, Videos max 100 MB)
          </span>
        </button>

        {bulkUploading && bulkProgress && (
          <div className="w-full overflow-hidden rounded-full bg-white/10 h-2.5">
            <div
              className="h-full bg-gold transition-all duration-150"
              style={{ width: `${bulkProgress.percent}%` }}
            />
          </div>
        )}

        <input
          ref={multiInputRef}
          type="file"
          multiple
          accept="image/*,video/mp4,video/webm,video/quicktime,application/pdf"
          onChange={handleBulkUpload}
          className="hidden"
        />
      </div>

      {/* Edit Single Item Form */}
      {editingItem && (
        <form
          onSubmit={handleSaveItem}
          className="space-y-4 rounded-xl border border-gold/40 bg-charcoal p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-gold-light">
              Edit Media Item
            </h2>
            <button
              type="button"
              onClick={() => setEditingItem(null)}
              className="text-offwhite/60 hover:text-offwhite"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div>
              <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                Title
              </label>
              <input
                type="text"
                required
                value={editingItem.title || ""}
                onChange={(e) =>
                  setEditingItem((p) => ({ ...p, title: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                Category
              </label>
              <input
                type="text"
                required
                value={editingItem.category || ""}
                onChange={(e) =>
                  setEditingItem((p) => ({ ...p, category: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                Album
              </label>
              <select
                value={editingItem.albumId ?? ""}
                onChange={(e) =>
                  setEditingItem((p) => ({
                    ...p,
                    albumId: e.target.value ? Number(e.target.value) : null,
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              >
                <option value="">No album</option>
                {albums.map((a) => (
                  <option key={a.id} value={a.id}>
                    {a.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Caption
            </label>
            <input
              type="text"
              value={editingItem.caption || ""}
              onChange={(e) =>
                setEditingItem((p) => ({ ...p, caption: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>

          <MediaUploader
            label="Replace Media File"
            accept="all"
            subfolder="gallery"
            value={editingItem.url || ""}
            publicId={editingItem.publicId || ""}
            resourceType={
              (editingItem.resourceType as "image" | "video" | "raw") || "image"
            }
            onChange={(m) =>
              setEditingItem((p) => ({
                ...p,
                url: m.url,
                publicId: m.publicId,
                resourceType: m.resourceType,
                mediaType:
                  m.resourceType === "video"
                    ? "video"
                    : m.resourceType === "raw"
                      ? "pdf"
                      : "image",
                format: m.format || "",
                bytes: m.bytes || 0,
              }))
            }
          />

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditingItem(null)}
              className="rounded-lg border border-white/15 px-4 py-2 text-sm text-offwhite/80"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingItem}
              className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2 text-sm font-semibold text-obsidian hover:bg-gold-light"
            >
              <Save className="h-4 w-4" />
              {savingItem ? "Saving..." : "Save Changes"}
            </button>
          </div>
        </form>
      )}

      {/* Gallery Items Grid */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {items.map((item) => (
          <div
            key={item.id}
            className="overflow-hidden rounded-xl border border-white/10 bg-charcoal flex flex-col"
          >
            <div className="h-44 bg-obsidian flex items-center justify-center overflow-hidden relative">
              {item.mediaType === "pdf" ? (
                <div className="flex flex-col items-center gap-2 text-gold">
                  <FileText className="h-10 w-10" />
                  <span className="text-xs uppercase tracking-wider">
                    PDF Document
                  </span>
                </div>
              ) : item.mediaType === "video" ? (
                <div className="flex flex-col items-center gap-2 text-gold">
                  <Film className="h-10 w-10" />
                  <span className="text-xs uppercase tracking-wider">
                    Video File
                  </span>
                </div>
              ) : (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={item.url}
                  alt={item.title}
                  className="h-full w-full object-cover"
                />
              )}
              <span className="absolute top-2 left-2 rounded bg-black/75 px-2 py-0.5 text-[10px] uppercase tracking-wider text-gold-light">
                {item.category}
              </span>
            </div>
            <div className="p-4 flex-1 flex flex-col justify-between gap-3">
              <div>
                <h3 className="font-medium text-offwhite truncate">
                  {item.title}
                </h3>
                {item.caption && (
                  <p className="mt-0.5 text-xs text-offwhite/60 line-clamp-2">
                    {item.caption}
                  </p>
                )}
              </div>
              <div className="flex items-center justify-between pt-2 border-t border-white/10">
                <span
                  className={`rounded-full px-2 py-0.5 text-[10px] ${
                    item.isPublished
                      ? "bg-emerald-500/15 text-emerald-300"
                      : "bg-white/10 text-offwhite/60"
                  }`}
                >
                  {item.isPublished ? "Published" : "Draft"}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={async () => {
                      await toggleGalleryItemPublish(
                        item.id,
                        !item.isPublished
                      );
                      await load();
                    }}
                    className="rounded p-1.5 text-offwhite/70 hover:text-gold"
                  >
                    {item.isPublished ? (
                      <Eye className="h-4 w-4" />
                    ) : (
                      <EyeOff className="h-4 w-4" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingItem(item)}
                    className="rounded p-1.5 text-gold hover:bg-gold/10"
                  >
                    <Edit2 className="h-4 w-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() =>
                      setDeleteTarget({ kind: "item", id: item.id })
                    }
                    className="rounded p-1.5 text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      <ConfirmDialog
        open={deleteTarget !== null}
        message="Are you sure you want to delete this item? Its media file will also be removed from Cloudinary."
        isLoading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
