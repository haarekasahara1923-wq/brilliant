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
  getCoursesAdmin,
  saveCourse,
  deleteCourse,
  toggleCoursePublish,
  reorderCourses,
} from "@/app/admin/actions/courses-notices";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";

type Course = {
  id: number;
  title: string;
  slug: string;
  duration: string;
  eligibility: string;
  shortDescription: string;
  fullDescription: string;
  imageUrl: string;
  imagePublicId: string;
  sortOrder: number;
  isPublished: boolean;
};

export default function AdminCoursesPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Course[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Course> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      setItems(await getCoursesAdmin());
    } catch {
      showToast("Failed to load courses.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    getCoursesAdmin()
      .then((data) => {
        if (active) setItems(data);
      })
      .catch(() => showToast("Failed to load courses.", "error"))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  async function handleSave(e: React.FormEvent) {
    e.preventDefault();
    if (!editing) return;
    setSaving(true);
    try {
      const slug =
        editing.slug?.trim() ||
        (editing.title || "course")
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, "-");
      const res = await saveCourse({
        id: editing.id,
        title: editing.title || "",
        slug,
        duration: editing.duration || "",
        eligibility: editing.eligibility || "",
        shortDescription: editing.shortDescription || "",
        fullDescription: editing.fullDescription || "",
        imageUrl: editing.imageUrl || "",
        imagePublicId: editing.imagePublicId || "",
        sortOrder: editing.sortOrder ?? items.length + 1,
        isPublished: editing.isPublished ?? true,
      });
      if (res.ok) {
        showToast("Course saved.", "success");
        setEditing(null);
        await load();
      } else {
        showToast(res.error || "Failed to save course.", "error");
      }
    } finally {
      setSaving(false);
    }
  }

  async function handleMove(index: number, dir: -1 | 1) {
    const target = index + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    [next[index], next[target]] = [next[target], next[index]];
    setItems(next);
    await reorderCourses(next.map((c) => c.id));
    showToast("Course order updated.", "success");
  }

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteCourse(deleteId);
      showToast("Course deleted.", "success");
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
            Academic Courses
          </h1>
          <p className="mt-1 text-sm text-offwhite/65">
            Add, edit, reorder, or publish law degree programs.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: "",
              slug: "",
              duration: "",
              eligibility: "",
              shortDescription: "",
              fullDescription: "",
              imageUrl: "",
              imagePublicId: "",
              sortOrder: items.length + 1,
              isPublished: true,
            })
          }
          className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-obsidian hover:bg-gold-light"
        >
          <Plus className="h-4 w-4" />
          Add Course
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-xl border border-gold/40 bg-charcoal p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-gold-light">
              {editing.id ? "Edit Course" : "New Course"}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-offwhite/60 hover:text-offwhite"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                Course Title
              </label>
              <input
                type="text"
                required
                value={editing.title || ""}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, title: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                URL Slug
              </label>
              <input
                type="text"
                value={editing.slug || ""}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, slug: e.target.value }))
                }
                placeholder="llb-3-year"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                Duration
              </label>
              <input
                type="text"
                required
                value={editing.duration || ""}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, duration: e.target.value }))
                }
                placeholder="3 Years (6 Semesters)"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                Eligibility
              </label>
              <input
                type="text"
                required
                value={editing.eligibility || ""}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, eligibility: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Short Description (shown on cards)
            </label>
            <textarea
              rows={2}
              required
              value={editing.shortDescription || ""}
              onChange={(e) =>
                setEditing((p) => ({ ...p, shortDescription: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Full Overview (HTML supported)
            </label>
            <textarea
              rows={4}
              value={editing.fullDescription || ""}
              onChange={(e) =>
                setEditing((p) => ({ ...p, fullDescription: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>

          <MediaUploader
            label="Course Cover Image"
            accept="image"
            subfolder="courses"
            value={editing.imageUrl || ""}
            publicId={editing.imagePublicId || ""}
            onChange={(m) =>
              setEditing((p) => ({
                ...p,
                imageUrl: m.url,
                imagePublicId: m.publicId,
              }))
            }
          />

          <label className="inline-flex items-center gap-2 text-sm text-offwhite/85">
            <input
              type="checkbox"
              checked={editing.isPublished ?? true}
              onChange={(e) =>
                setEditing((p) => ({ ...p, isPublished: e.target.checked }))
              }
              className="accent-gold h-4 w-4"
            />
            Published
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
              {saving ? "Saving..." : "Save Course"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-offwhite/60">Loading courses...</p>
      ) : (
        <div className="space-y-3">
          {items.map((course, idx) => (
            <div
              key={course.id}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-white/10 bg-charcoal p-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h3 className="font-serif text-base font-semibold text-offwhite">
                    {course.title}
                  </h3>
                  <span className="rounded bg-gold/15 px-2 py-0.5 text-[11px] text-gold-light">
                    {course.duration}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] ${
                      course.isPublished
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-white/10 text-offwhite/60"
                    }`}
                  >
                    {course.isPublished ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-offwhite/65 line-clamp-2">
                  {course.shortDescription}
                </p>
              </div>
              <div className="flex items-center gap-1.5 shrink-0">
                <button
                  type="button"
                  onClick={() => handleMove(idx, -1)}
                  disabled={idx === 0}
                  className="rounded-lg border border-white/10 p-2 text-offwhite/70 hover:text-gold disabled:opacity-30"
                >
                  <ArrowUp className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => handleMove(idx, 1)}
                  disabled={idx === items.length - 1}
                  className="rounded-lg border border-white/10 p-2 text-offwhite/70 hover:text-gold disabled:opacity-30"
                >
                  <ArrowDown className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={async () => {
                    await toggleCoursePublish(course.id, !course.isPublished);
                    await load();
                  }}
                  className="rounded-lg border border-white/10 p-2 text-offwhite/70 hover:text-gold"
                >
                  {course.isPublished ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(course)}
                  className="rounded-lg border border-white/10 p-2 text-gold hover:bg-gold/10"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteId(course.id)}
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
        message="Are you sure you want to delete this course?"
        isLoading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
