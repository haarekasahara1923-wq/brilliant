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
  Pin,
  Save,
  X,
} from "lucide-react";
import {
  getNoticesAdmin,
  saveNotice,
  deleteNotice,
  toggleNoticePublish,
  reorderNotices,
} from "@/app/admin/actions/courses-notices";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";

type Notice = {
  id: number;
  title: string;
  category: string;
  summary: string;
  content: string;
  attachmentUrl: string;
  attachmentPublicId: string;
  publishedDate: string;
  isPinned: boolean;
  sortOrder: number;
  isPublished: boolean;
};

export default function AdminNoticesPage() {
  const { showToast } = useToast();
  const [items, setItems] = useState<Notice[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Partial<Notice> | null>(null);
  const [saving, setSaving] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      setItems(await getNoticesAdmin());
    } catch {
      showToast("Failed to load notices.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    getNoticesAdmin()
      .then((data) => {
        if (active) setItems(data);
      })
      .catch(() => showToast("Failed to load notices.", "error"))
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
      const res = await saveNotice({
        id: editing.id,
        title: editing.title || "",
        category: editing.category || "General",
        summary: editing.summary || "",
        content: editing.content || "",
        attachmentUrl: editing.attachmentUrl || "",
        attachmentPublicId: editing.attachmentPublicId || "",
        publishedDate:
          editing.publishedDate || new Date().toISOString().slice(0, 10),
        isPinned: editing.isPinned ?? false,
        sortOrder: editing.sortOrder ?? items.length + 1,
        isPublished: editing.isPublished ?? true,
      });
      if (res.ok) {
        showToast("Notice saved.", "success");
        setEditing(null);
        await load();
      } else {
        showToast(res.error || "Failed to save notice.", "error");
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
    await reorderNotices(next.map((n) => n.id));
    showToast("Notice order updated.", "success");
  }

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteNotice(deleteId);
      showToast("Notice deleted.", "success");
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
            Notices & Circulars
          </h1>
          <p className="mt-1 text-sm text-offwhite/65">
            Publish academic notices, admission announcements, and PDF
            circulars.
          </p>
        </div>
        <button
          type="button"
          onClick={() =>
            setEditing({
              title: "",
              category: "General",
              summary: "",
              content: "",
              attachmentUrl: "",
              attachmentPublicId: "",
              publishedDate: new Date().toISOString().slice(0, 10),
              isPinned: false,
              sortOrder: items.length + 1,
              isPublished: true,
            })
          }
          className="inline-flex items-center gap-2 rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-obsidian hover:bg-gold-light"
        >
          <Plus className="h-4 w-4" />
          Add Notice
        </button>
      </div>

      {editing && (
        <form
          onSubmit={handleSave}
          className="space-y-4 rounded-xl border border-gold/40 bg-charcoal p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-gold-light">
              {editing.id ? "Edit Notice" : "New Notice"}
            </h2>
            <button
              type="button"
              onClick={() => setEditing(null)}
              className="text-offwhite/60 hover:text-offwhite"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
            <div className="sm:col-span-2">
              <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                Notice Title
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
                Category
              </label>
              <select
                value={editing.category || "General"}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, category: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              >
                <option value="Admission">Admission</option>
                <option value="Examination">Examination</option>
                <option value="Academic">Academic</option>
                <option value="General">General</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                Published Date
              </label>
              <input
                type="date"
                required
                value={editing.publishedDate || ""}
                onChange={(e) =>
                  setEditing((p) => ({ ...p, publishedDate: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              />
            </div>
            <div className="flex items-end gap-6 pb-2">
              <label className="inline-flex items-center gap-2 text-sm text-offwhite/85">
                <input
                  type="checkbox"
                  checked={editing.isPinned ?? false}
                  onChange={(e) =>
                    setEditing((p) => ({ ...p, isPinned: e.target.checked }))
                  }
                  className="accent-gold h-4 w-4"
                />
                Pin to top
              </label>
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
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Summary
            </label>
            <textarea
              rows={2}
              required
              value={editing.summary || ""}
              onChange={(e) =>
                setEditing((p) => ({ ...p, summary: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Detailed Content (HTML supported, optional)
            </label>
            <textarea
              rows={3}
              value={editing.content || ""}
              onChange={(e) =>
                setEditing((p) => ({ ...p, content: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>

          <MediaUploader
            label="PDF Attachment (optional)"
            accept="pdf"
            subfolder="notices"
            resourceType="raw"
            value={editing.attachmentUrl || ""}
            publicId={editing.attachmentPublicId || ""}
            onChange={(m) =>
              setEditing((p) => ({
                ...p,
                attachmentUrl: m.url,
                attachmentPublicId: m.publicId,
              }))
            }
          />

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
              {saving ? "Saving..." : "Save Notice"}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <p className="text-sm text-offwhite/60">Loading notices...</p>
      ) : (
        <div className="space-y-3">
          {items.map((notice, idx) => (
            <div
              key={notice.id}
              className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 rounded-xl border border-white/10 bg-charcoal p-4"
            >
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  {notice.isPinned && (
                    <Pin className="h-3.5 w-3.5 text-gold shrink-0" />
                  )}
                  <h3 className="font-serif text-base font-semibold text-offwhite">
                    {notice.title}
                  </h3>
                  <span className="rounded bg-gold/15 px-2 py-0.5 text-[11px] text-gold-light">
                    {notice.category}
                  </span>
                  <span className="text-xs text-offwhite/50">
                    {notice.publishedDate}
                  </span>
                  <span
                    className={`rounded-full px-2 py-0.5 text-[11px] ${
                      notice.isPublished
                        ? "bg-emerald-500/15 text-emerald-300"
                        : "bg-white/10 text-offwhite/60"
                    }`}
                  >
                    {notice.isPublished ? "Published" : "Draft"}
                  </span>
                </div>
                <p className="mt-1 text-xs text-offwhite/65 line-clamp-1">
                  {notice.summary}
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
                    await toggleNoticePublish(notice.id, !notice.isPublished);
                    await load();
                  }}
                  className="rounded-lg border border-white/10 p-2 text-offwhite/70 hover:text-gold"
                >
                  {notice.isPublished ? (
                    <Eye className="h-4 w-4" />
                  ) : (
                    <EyeOff className="h-4 w-4" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={() => setEditing(notice)}
                  className="rounded-lg border border-white/10 p-2 text-gold hover:bg-gold/10"
                >
                  <Edit2 className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setDeleteId(notice.id)}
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
        message="Are you sure you want to delete this notice?"
        isLoading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
