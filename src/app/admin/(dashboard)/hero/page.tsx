"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Plus,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  Save,
  X,
} from "lucide-react";
import {
  getHeroSlidesAdmin,
  saveHeroSlide,
  deleteHeroSlide,
  toggleHeroSlidePublish,
  reorderHeroSlides,
} from "@/app/admin/actions/hero";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";

type Slide = {
  id: number;
  heading: string;
  subheading: string;
  imageUrl: string;
  imagePublicId: string;
  primaryCtaLabel: string;
  primaryCtaLink: string;
  secondaryCtaLabel: string;
  secondaryCtaLink: string;
  sortOrder: number;
  isPublished: boolean;
};

const EMPTY_SLIDE = {
  heading: "",
  subheading: "",
  imageUrl: "",
  imagePublicId: "",
  primaryCtaLabel: "Admission Enquiry",
  primaryCtaLink: "/contact#enquiry",
  secondaryCtaLabel: "Explore Programs",
  secondaryCtaLink: "/#courses",
  sortOrder: 0,
  isPublished: true,
};

export default function AdminHeroPage() {
  const { showToast } = useToast();
  const [slides, setSlides] = useState<Slide[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Slide> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getHeroSlidesAdmin();
      setSlides(data);
    } catch {
      showToast("Failed to load hero slides.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    getHeroSlidesAdmin()
      .then((data) => {
        if (active) setSlides(data);
      })
      .catch(() => showToast("Failed to load hero slides.", "error"))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing?.imageUrl) {
      showToast("Please upload a slide image.", "error");
      return;
    }
    setSaving(true);
    try {
      const res = await saveHeroSlide({
        id: editing.id,
        heading: editing.heading || "",
        subheading: editing.subheading || "",
        imageUrl: editing.imageUrl,
        imagePublicId: editing.imagePublicId || "",
        primaryCtaLabel: editing.primaryCtaLabel || "",
        primaryCtaLink: editing.primaryCtaLink || "",
        secondaryCtaLabel: editing.secondaryCtaLabel || "",
        secondaryCtaLink: editing.secondaryCtaLink || "",
        sortOrder: editing.sortOrder ?? slides.length + 1,
        isPublished: editing.isPublished ?? true,
      });
      if (res.ok) {
        showToast("Hero slide saved.", "success");
        setEditing(null);
        await load();
      } else {
        showToast(res.error || "Failed to save slide.", "error");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleMove(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= slides.length) return;
    const next = [...slides];
    [next[index], next[target]] = [next[target], next[index]];
    setSlides(next);
    await reorderHeroSlides(next.map((s) => s.id));
    showToast("Slide order updated.", "success");
  }

  async function handleToggle(slide: Slide) {
    await toggleHeroSlidePublish(slide.id, !slide.isPublished);
    showToast(
      slide.isPublished ? "Slide unpublished." : "Slide published.",
      "success"
    );
    await load();
  }

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteHeroSlide(deleteId);
      showToast("Hero slide deleted.", "success");
      setDeleteId(null);
      await load();
    } finally {
      setDeleting(false);
    }
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-offwhite">
            Hero Slider
          </h1>
          <p className="mt-1 text-sm text-offwhite/65">
            Manage homepage banner slides, headings, and call-to-action buttons.
          </p>
        </div>
        <button
          type="button"
          onClick={() => setEditing({ ...EMPTY_SLIDE, sortOrder: slides.length + 1 })}
          className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-obsidian hover:bg-gold-light"
        >
          <Plus className="h-4 w-4" />
          Add Slide
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-xl border border-gold/40 bg-charcoal p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-gold-light">
              {editing.id ? "Edit Hero Slide" : "New Hero Slide"}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-offwhite/60 hover:text-offwhite"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <MediaUploader
            label="Slide Background Image"
            accept="image"
            subfolder="hero"
            value={editing.imageUrl || ""}
            publicId={editing.imagePublicId || ""}
            onChange={(m) =>
              setEditing((prev) => ({
                ...prev,
                imageUrl: m.url,
                imagePublicId: m.publicId,
              }))
            }
            helperText="Recommended landscape image (1600×900 or wider, max 10 MB)"
          />

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
              Heading
            </label>
            <input
              type="text"
              required
              value={editing.heading || ""}
              onChange={(e) =>
                setEditing((p) => ({ ...p, heading: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
              Subheading
            </label>
            <textarea
              rows={2}
              required
              value={editing.subheading || ""}
              onChange={(e) =>
                setEditing((p) => ({ ...p, subheading: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
                Primary Button Label
              </label>
              <input
                type="text"
                value={editing.primaryCtaLabel || ""}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, primaryCtaLabel: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
                Primary Button Link
              </label>
              <input
                type="text"
                value={editing.primaryCtaLink || ""}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, primaryCtaLink: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
                Secondary Button Label
              </label>
              <input
                type="text"
                value={editing.secondaryCtaLabel || ""}
                onChange={(e) =>
                  setEditing((p) => ({
                    ...p,
                    secondaryCtaLabel: e.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
                Secondary Button Link
              </label>
              <input
                type="text"
                value={editing.secondaryCtaLink || ""}
                onChange={(e) =>
                  setEditing((p) => ({
                    ...p,
                    secondaryCtaLink: e.target.value,
                  }))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <label className="inline-flex items-center gap-2 text-sm text-offwhite/85">
            <input
              type="checkbox"
              checked={editing.isPublished ?? true}
              onChange={(e) =>
                setEditing((p) => ({ ...p, isPublished: e.target.checked }))
              }
              className="accent-gold h-4 w-4"
            />
            Published on website
          </label>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="rounded-lg border border-white/15 px-4 py-2 text-sm text-offwhite/80 hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={saving}
              className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2 text-sm font-semibold text-obsidian hover:bg-gold-light disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {saving ? "Saving..." : "Save Slide"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-offwhite/60">Loading slides...</p>
      ) : slides.length === 0 ? (
        <p className="text-sm text-offwhite/60">
          No hero slides found. Click &ldquo;Add Slide&rdquo; to create one.
        </p>
      ) : (
        <div className="space-y-3">
          {slides.map((slide, idx) => (
            <div
              key={slide.id}
              className="flex flex-col sm:flex-row items-start sm:items-center gap-4 rounded-xl border border-white/10 bg-charcoal p-4"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={slide.imageUrl}
                alt={slide.heading}
                className="h-20 w-36 rounded-lg object-cover border border-white/10 shrink-0"
              />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <h3 className="font-serif text-base font-semibold text-offwhite truncate">
                    {slide.heading}
                  </h3>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] font-medium ${
                      slide.isPublished
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-white/10 text-offwhite/60"
                    }`}
                  >
                    {slide.isPublished ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-offwhite/65 line-clamp-2">
                  {slide.subheading}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  title="Move up"
                  className="rounded-lg border border-white/10 p-2 text-offwhite/70 hover:text-gold disabled:opacity-30"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === slides.length - 1}
                  title="Move down"
                  className="rounded-lg border border-white/10 p-2 text-offwhite/70 hover:text-gold disabled:opacity-30"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleToggle(slide)}
                  title={slide.isPublished ? "Unpublish" : "Publish"}
                  className="rounded-lg border border-white/10 p-2 text-offwhite/70 hover:text-gold"
                >
                  {slide.isPublished ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(slide)}
                  title="Edit"
                  className="rounded-lg border border-white/10 p-2 text-gold hover:bg-gold/10"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteId(slide.id)}
                  title="Delete"
                  className="rounded-lg border border-red-500/20 p-2 text-red-400 hover:bg-red-500/10"
                >
                  <Trash2 className="h-4 w-4" />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        message="Are you sure you want to delete this hero slide? Its uploaded image will also be removed from Cloudinary."
        isLoading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
