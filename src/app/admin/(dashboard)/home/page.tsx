"use client";

import React, { useCallback, useEffect, useState } from "react";
import {
  Save,
  Plus,
  Edit2,
  Trash2,
  ArrowUp,
  ArrowDown,
  Eye,
  EyeOff,
  X,
} from "lucide-react";
import {
  getHomeAdminData,
  updateHomeConfig,
  saveHomeHighlight,
  deleteHomeHighlight,
  toggleHomeHighlightPublish,
  reorderHomeHighlights,
} from "@/app/admin/actions/home";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";

type Highlight = {
  id: number;
  sectionType: string;
  title: string;
  description: string;
  iconName: string;
  imageUrl: string;
  imagePublicId: string;
  sortOrder: number;
  isPublished: boolean;
};

const ICON_OPTIONS = [
  "Scale",
  "Gavel",
  "Landmark",
  "BookOpen",
  "Library",
  "Award",
  "ShieldCheck",
  "Building2",
];

export default function AdminHomePage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [savingConfig, setSavingConfig] = useState(false);

  const [config, setConfig] = useState({
    welcomeBadge: "",
    welcomeHeading: "",
    welcomeBody: "",
    welcomeImageUrl: "",
    welcomeImagePublicId: "",
    welcomeCtaLabel: "",
    welcomeCtaLink: "",
    coursesHeading: "",
    coursesSubheading: "",
    whyChooseHeading: "",
    whyChooseSubheading: "",
    facilitiesHeading: "",
    facilitiesSubheading: "",
    noticesHeading: "",
    noticesSubheading: "",
    galleryHeading: "",
    gallerySubheading: "",
    ctaHeading: "",
    ctaSubheading: "",
    ctaButtonLabel: "",
    ctaButtonLink: "",
  });

  const [highlights, setHighlights] = useState<Highlight[]>([]);
  const [editingCard, setEditingCard] = useState<Partial<Highlight> | null>(
    null
  );
  const [savingCard, setSavingCard] = useState(false);
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      const data = await getHomeAdminData();
      if (data.config) {
        setConfig({
          welcomeBadge: data.config.welcomeBadge,
          welcomeHeading: data.config.welcomeHeading,
          welcomeBody: data.config.welcomeBody,
          welcomeImageUrl: data.config.welcomeImageUrl,
          welcomeImagePublicId: data.config.welcomeImagePublicId,
          welcomeCtaLabel: data.config.welcomeCtaLabel,
          welcomeCtaLink: data.config.welcomeCtaLink,
          coursesHeading: data.config.coursesHeading,
          coursesSubheading: data.config.coursesSubheading,
          whyChooseHeading: data.config.whyChooseHeading,
          whyChooseSubheading: data.config.whyChooseSubheading,
          facilitiesHeading: data.config.facilitiesHeading,
          facilitiesSubheading: data.config.facilitiesSubheading,
          noticesHeading: data.config.noticesHeading,
          noticesSubheading: data.config.noticesSubheading,
          galleryHeading: data.config.galleryHeading,
          gallerySubheading: data.config.gallerySubheading,
          ctaHeading: data.config.ctaHeading,
          ctaSubheading: data.config.ctaSubheading,
          ctaButtonLabel: data.config.ctaButtonLabel,
          ctaButtonLink: data.config.ctaButtonLink,
        });
      }
      setHighlights(data.highlights);
    } catch {
      showToast("Failed to load home page content.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    getHomeAdminData()
      .then((data) => {
        if (!active) return;
        if (data.config) {
          setConfig({
            welcomeBadge: data.config.welcomeBadge,
            welcomeHeading: data.config.welcomeHeading,
            welcomeBody: data.config.welcomeBody,
            welcomeImageUrl: data.config.welcomeImageUrl,
            welcomeImagePublicId: data.config.welcomeImagePublicId,
            welcomeCtaLabel: data.config.welcomeCtaLabel,
            welcomeCtaLink: data.config.welcomeCtaLink,
            coursesHeading: data.config.coursesHeading,
            coursesSubheading: data.config.coursesSubheading,
            whyChooseHeading: data.config.whyChooseHeading,
            whyChooseSubheading: data.config.whyChooseSubheading,
            facilitiesHeading: data.config.facilitiesHeading,
            facilitiesSubheading: data.config.facilitiesSubheading,
            noticesHeading: data.config.noticesHeading,
            noticesSubheading: data.config.noticesSubheading,
            galleryHeading: data.config.galleryHeading,
            gallerySubheading: data.config.gallerySubheading,
            ctaHeading: data.config.ctaHeading,
            ctaSubheading: data.config.ctaSubheading,
            ctaButtonLabel: data.config.ctaButtonLabel,
            ctaButtonLink: data.config.ctaButtonLink,
          });
        }
        setHighlights(data.highlights);
      })
      .catch(() => showToast("Failed to load home page content.", "error"))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  async function handleSaveConfig(e: React.FormEvent) {
    e.preventDefault();
    setSavingConfig(true);
    try {
      const res = await updateHomeConfig(config);
      if (res.ok) {
        showToast("Home page sections saved.", "success");
      } else {
        showToast(res.error || "Failed to save.", "error");
      }
    } finally {
      setSavingConfig(false);
    }
  }

  async function handleSaveCard(e: React.FormEvent) {
    e.preventDefault();
    if (!editingCard) return;
    setSavingCard(true);
    try {
      const res = await saveHomeHighlight({
        id: editingCard.id,
        sectionType:
          (editingCard.sectionType as "why_choose" | "facility") || "why_choose",
        title: editingCard.title || "",
        description: editingCard.description || "",
        iconName: editingCard.iconName || "Scale",
        imageUrl: editingCard.imageUrl || "",
        imagePublicId: editingCard.imagePublicId || "",
        sortOrder: editingCard.sortOrder ?? highlights.length + 1,
        isPublished: editingCard.isPublished ?? true,
      });
      if (res.ok) {
        showToast("Card saved.", "success");
        setEditingCard(null);
        await load();
      } else {
        showToast(res.error || "Failed to save card.", "error");
      }
    } finally {
      setSavingCard(false);
    }
  }

  async function handleMove(
    sectionType: "why_choose" | "facility",
    index: number,
    dir: -1 | 1
  ) {
    const group = highlights.filter((h) => h.sectionType === sectionType);
    const target = index + dir;
    if (target < 0 || target >= group.length) return;
    const reordered = [...group];
    [reordered[index], reordered[target]] = [reordered[target], reordered[index]];
    await reorderHomeHighlights(reordered.map((h) => h.id));
    showToast("Order updated.", "success");
    await load();
  }

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteHomeHighlight(deleteId);
      showToast("Card deleted.", "success");
      setDeleteId(null);
      await load();
    } finally {
      setDeleting(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-offwhite/60">Loading home content...</p>;
  }

  const whyChooseCards = highlights.filter((h) => h.sectionType === "why_choose");
  const facilityCards = highlights.filter((h) => h.sectionType === "facility");

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-bold text-offwhite">
          Home Page Content
        </h1>
        <p className="mt-1 text-sm text-offwhite/65">
          Edit the welcome section, section headings, Why Choose Us cards, and
          Facilities cards.
        </p>
      </div>

      {/* Section Headings & Welcome Form */}
      <form
        onSubmit={handleSaveConfig}
        className="space-y-5 rounded-xl border border-gold/20 bg-charcoal p-6"
      >
        <h2 className="font-serif text-lg font-semibold text-gold-light">
          Welcome Section & Headings
        </h2>

        <MediaUploader
          label="Welcome Section Image"
          accept="image"
          subfolder="home"
          value={config.welcomeImageUrl}
          publicId={config.welcomeImagePublicId}
          onChange={(m) =>
            setConfig((c) => ({
              ...c,
              welcomeImageUrl: m.url,
              welcomeImagePublicId: m.publicId,
            }))
          }
        />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Welcome Badge
            </label>
            <input
              type="text"
              required
              value={config.welcomeBadge}
              onChange={(e) =>
                setConfig((c) => ({ ...c, welcomeBadge: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Welcome Heading
            </label>
            <input
              type="text"
              required
              value={config.welcomeHeading}
              onChange={(e) =>
                setConfig((c) => ({ ...c, welcomeHeading: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-offwhite/75">
            Welcome Body (HTML supported)
          </label>
          <textarea
            rows={4}
            required
            value={config.welcomeBody}
            onChange={(e) =>
              setConfig((c) => ({ ...c, welcomeBody: e.target.value }))
            }
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Welcome Button Label
            </label>
            <input
              type="text"
              required
              value={config.welcomeCtaLabel}
              onChange={(e) =>
                setConfig((c) => ({ ...c, welcomeCtaLabel: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Welcome Button Link
            </label>
            <input
              type="text"
              required
              value={config.welcomeCtaLink}
              onChange={(e) =>
                setConfig((c) => ({ ...c, welcomeCtaLink: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <hr className="border-white/10" />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Courses Section Heading
            </label>
            <input
              type="text"
              required
              value={config.coursesHeading}
              onChange={(e) =>
                setConfig((c) => ({ ...c, coursesHeading: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Courses Section Subheading
            </label>
            <input
              type="text"
              required
              value={config.coursesSubheading}
              onChange={(e) =>
                setConfig((c) => ({ ...c, coursesSubheading: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Why Choose Us Heading
            </label>
            <input
              type="text"
              required
              value={config.whyChooseHeading}
              onChange={(e) =>
                setConfig((c) => ({ ...c, whyChooseHeading: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Why Choose Us Subheading
            </label>
            <input
              type="text"
              required
              value={config.whyChooseSubheading}
              onChange={(e) =>
                setConfig((c) => ({
                  ...c,
                  whyChooseSubheading: e.target.value,
                }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Facilities Heading
            </label>
            <input
              type="text"
              required
              value={config.facilitiesHeading}
              onChange={(e) =>
                setConfig((c) => ({ ...c, facilitiesHeading: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Facilities Subheading
            </label>
            <input
              type="text"
              required
              value={config.facilitiesSubheading}
              onChange={(e) =>
                setConfig((c) => ({
                  ...c,
                  facilitiesSubheading: e.target.value,
                }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Notices Heading
            </label>
            <input
              type="text"
              required
              value={config.noticesHeading}
              onChange={(e) =>
                setConfig((c) => ({ ...c, noticesHeading: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Notices Subheading
            </label>
            <input
              type="text"
              required
              value={config.noticesSubheading}
              onChange={(e) =>
                setConfig((c) => ({ ...c, noticesSubheading: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Gallery Preview Heading
            </label>
            <input
              type="text"
              required
              value={config.galleryHeading}
              onChange={(e) =>
                setConfig((c) => ({ ...c, galleryHeading: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Gallery Preview Subheading
            </label>
            <input
              type="text"
              required
              value={config.gallerySubheading}
              onChange={(e) =>
                setConfig((c) => ({ ...c, gallerySubheading: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <hr className="border-white/10" />

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Bottom CTA Heading
            </label>
            <input
              type="text"
              required
              value={config.ctaHeading}
              onChange={(e) =>
                setConfig((c) => ({ ...c, ctaHeading: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Bottom CTA Subheading
            </label>
            <input
              type="text"
              required
              value={config.ctaSubheading}
              onChange={(e) =>
                setConfig((c) => ({ ...c, ctaSubheading: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Bottom CTA Button Label
            </label>
            <input
              type="text"
              required
              value={config.ctaButtonLabel}
              onChange={(e) =>
                setConfig((c) => ({ ...c, ctaButtonLabel: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Bottom CTA Button Link
            </label>
            <input
              type="text"
              required
              value={config.ctaButtonLink}
              onChange={(e) =>
                setConfig((c) => ({ ...c, ctaButtonLink: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingConfig}
            className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-obsidian hover:bg-gold-light disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {savingConfig ? "Saving..." : "Save Home Sections"}
          </button>
        </div>
      </form>

      {/* Card Editor Modal / Inline Form */}
      {editingCard && (
        <form
          onSubmit={handleSaveCard}
          className="space-y-4 rounded-xl border border-gold/40 bg-charcoal p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-gold-light">
              {editingCard.id ? "Edit Card" : "New Highlight Card"}
            </h2>
            <button
              type="button"
              onClick={() => setEditingCard(null)}
              className="text-offwhite/60 hover:text-offwhite"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                Section
              </label>
              <select
                value={editingCard.sectionType || "why_choose"}
                onChange={(e) =>
                  setEditingCard((p) => ({ ...p, sectionType: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              >
                <option value="why_choose">Why Choose Us</option>
                <option value="facility">Campus Facility</option>
              </select>
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                Icon
              </label>
              <select
                value={editingCard.iconName || "Scale"}
                onChange={(e) =>
                  setEditingCard((p) => ({ ...p, iconName: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              >
                {ICON_OPTIONS.map((icon) => (
                  <option key={icon} value={icon}>
                    {icon}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Card Title
            </label>
            <input
              type="text"
              required
              value={editingCard.title || ""}
              onChange={(e) =>
                setEditingCard((p) => ({ ...p, title: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Description
            </label>
            <textarea
              rows={3}
              required
              value={editingCard.description || ""}
              onChange={(e) =>
                setEditingCard((p) => ({ ...p, description: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>

          <MediaUploader
            label="Card Image (optional, used for Facilities)"
            accept="image"
            subfolder="home"
            value={editingCard.imageUrl || ""}
            publicId={editingCard.imagePublicId || ""}
            onChange={(m) =>
              setEditingCard((p) => ({
                ...p,
                imageUrl: m.url,
                imagePublicId: m.publicId,
              }))
            }
          />

          <label className="inline-flex items-center gap-2 text-sm text-offwhite/85">
            <input
              type="checkbox"
              checked={editingCard.isPublished ?? true}
              onChange={(e) =>
                setEditingCard((p) => ({ ...p, isPublished: e.target.checked }))
              }
              className="accent-gold h-4 w-4"
            />
            Published
          </label>

          <div className="flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setEditingCard(null)}
              className="rounded-lg border border-white/15 px-4 py-2 text-sm text-offwhite/80 hover:bg-white/5"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={savingCard}
              className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2 text-sm font-semibold text-obsidian hover:bg-gold-light disabled:opacity-60"
            >
              <Save className="h-4 w-4" />
              {savingCard ? "Saving..." : "Save Card"}
            </button>
          </div>
        </form>
      )}

      {/* Why Choose Us & Facilities Lists */}
      {[
        {
          title: "Why Choose Us Cards",
          type: "why_choose" as const,
          items: whyChooseCards,
        },
        {
          title: "Campus Facilities Cards",
          type: "facility" as const,
          items: facilityCards,
        },
      ].map((group) => (
        <div
          key={group.type}
          className="space-y-3 rounded-xl border border-gold/20 bg-charcoal p-6"
        >
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-lg font-semibold text-offwhite">
              {group.title}
            </h2>
            <button
              type="button"
              onClick={() =>
                setEditingCard({
                  sectionType: group.type,
                  title: "",
                  description: "",
                  iconName: group.type === "facility" ? "Landmark" : "Scale",
                  imageUrl: "",
                  imagePublicId: "",
                  sortOrder: group.items.length + 1,
                  isPublished: true,
                })
              }
              className="inline-flex items-center gap-1.5 rounded-lg border border-gold/40 px-3 py-1.5 text-xs font-semibold text-gold hover:bg-gold/10"
            >
              <Plus className="h-3.5 w-3.5" /> Add Card
            </button>
          </div>

          <div className="space-y-2.5">
            {group.items.map((item, idx) => (
              <div
                key={item.id}
                className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 rounded-lg border border-white/10 bg-obsidian p-3.5"
              >
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2">
                    <p className="font-medium text-offwhite">{item.title}</p>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] ${
                        item.isPublished
                          ? "bg-emerald-500/15 text-emerald-300"
                          : "bg-white/10 text-offwhite/60"
                      }`}
                    >
                      {item.isPublished ? "Published" : "Draft"}
                    </span>
                  </div>
                  <p className="mt-0.5 text-xs text-offwhite/60 line-clamp-1">
                    {item.description}
                  </p>
                </div>
                <div className="flex items-center gap-1.5 shrink-0">
                  <button
                    type="button"
                    onClick={() => handleMove(group.type, idx, -1)}
                    disabled={idx === 0}
                    className="rounded border border-white/10 p-1.5 text-offwhite/70 hover:text-gold disabled:opacity-30"
                  >
                    <ArrowUp className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleMove(group.type, idx, 1)}
                    disabled={idx === group.items.length - 1}
                    className="rounded border border-white/10 p-1.5 text-offwhite/70 hover:text-gold disabled:opacity-30"
                  >
                    <ArrowDown className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={async () => {
                      await toggleHomeHighlightPublish(
                        item.id,
                        !item.isPublished
                      );
                      await load();
                    }}
                    className="rounded border border-white/10 p-1.5 text-offwhite/70 hover:text-gold"
                  >
                    {item.isPublished ? (
                      <Eye className="h-3.5 w-3.5" />
                    ) : (
                      <EyeOff className="h-3.5 w-3.5" />
                    )}
                  </button>
                  <button
                    type="button"
                    onClick={() => setEditingCard(item)}
                    className="rounded border border-white/10 p-1.5 text-gold hover:bg-gold/10"
                  >
                    <Edit2 className="h-3.5 w-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setDeleteId(item.id)}
                    className="rounded border border-red-500/20 p-1.5 text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      ))}

      <ConfirmDialog
        open={deleteId !== null}
        message="Delete this card? Any uploaded image will also be deleted from Cloudinary."
        isLoading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
