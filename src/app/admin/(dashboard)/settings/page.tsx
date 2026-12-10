"use client";

import React, { useEffect, useState } from "react";
import { Save, Plus, Trash2 } from "lucide-react";
import {
  getSiteSettingsAdmin,
  updateSiteSettings,
} from "@/app/admin/actions/settings";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { useToast } from "@/components/ToastProvider";

export default function AdminSettingsPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    collegeName: "",
    tagline: "",
    logoUrl: "",
    logoPublicId: "",
    faviconUrl: "",
    faviconPublicId: "",
    address: "",
    phones: [""],
    whatsappNumber: "",
    email: "",
    domain: "",
    mapEmbedUrl: "",
    mapLinkUrl: "",
    footerText: "",
    copyrightText: "",
    headerCtaLabel: "",
    headerCtaLink: "",
    seoTitle: "",
    seoDescription: "",
  });

  useEffect(() => {
    getSiteSettingsAdmin()
      .then((data) => {
        if (data) {
          setForm({
            collegeName: data.collegeName,
            tagline: data.tagline,
            logoUrl: data.logoUrl,
            logoPublicId: data.logoPublicId,
            faviconUrl: data.faviconUrl,
            faviconPublicId: data.faviconPublicId,
            address: data.address,
            phones: data.phones?.length ? data.phones : [""],
            whatsappNumber: data.whatsappNumber,
            email: data.email,
            domain: data.domain,
            mapEmbedUrl: data.mapEmbedUrl,
            mapLinkUrl: data.mapLinkUrl,
            footerText: data.footerText,
            copyrightText: data.copyrightText,
            headerCtaLabel: data.headerCtaLabel,
            headerCtaLink: data.headerCtaLink,
            seoTitle: data.seoTitle,
            seoDescription: data.seoDescription,
          });
        }
      })
      .catch(() => showToast("Failed to load site settings.", "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const cleanedPhones = form.phones.map((p) => p.trim()).filter(Boolean);
      const res = await updateSiteSettings({
        ...form,
        phones: cleanedPhones,
      });
      if (res.ok) {
        showToast("Site settings saved and published.", "success");
      } else {
        showToast(res.error || "Failed to save settings.", "error");
      }
    } catch {
      showToast("An unexpected error occurred.", "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return <p className="text-sm text-offwhite/60">Loading site settings...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-offwhite">
          Site Settings & Branding
        </h1>
        <p className="mt-1 text-sm text-offwhite/65">
          Configure college identity, contact details, header CTA, and footer
          content.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-6 rounded-xl border border-gold/20 bg-charcoal p-6"
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
          <MediaUploader
            label="College Logo"
            accept="image"
            subfolder="branding"
            value={form.logoUrl}
            publicId={form.logoPublicId}
            onChange={(m) =>
              setForm((f) => ({
                ...f,
                logoUrl: m.url,
                logoPublicId: m.publicId,
              }))
            }
            helperText="PNG, WebP, or SVG recommended (max 10 MB)"
          />
          <MediaUploader
            label="Favicon"
            accept="image"
            subfolder="branding"
            value={form.faviconUrl}
            publicId={form.faviconPublicId}
            onChange={(m) =>
              setForm((f) => ({
                ...f,
                faviconUrl: m.url,
                faviconPublicId: m.publicId,
              }))
            }
            helperText="Square PNG or ICO (max 10 MB)"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
              College Name
            </label>
            <input
              type="text"
              required
              value={form.collegeName}
              onChange={(e) =>
                setForm((f) => ({ ...f, collegeName: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
              Tagline
            </label>
            <input
              type="text"
              required
              value={form.tagline}
              onChange={(e) =>
                setForm((f) => ({ ...f, tagline: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
            Campus Address
          </label>
          <input
            type="text"
            required
            value={form.address}
            onChange={(e) =>
              setForm((f) => ({ ...f, address: e.target.value }))
            }
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
          />
        </div>

        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
              Phone Numbers
            </label>
            <button
              type="button"
              onClick={() =>
                setForm((f) => ({ ...f, phones: [...f.phones, ""] }))
              }
              className="inline-flex items-center gap-1 text-xs font-medium text-gold hover:text-gold-light"
            >
              <Plus className="h-3.5 w-3.5" /> Add Phone
            </button>
          </div>
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
            {form.phones.map((phone, idx) => (
              <div key={idx} className="flex items-center gap-2">
                <input
                  type="text"
                  value={phone}
                  onChange={(e) => {
                    const next = [...form.phones];
                    next[idx] = e.target.value;
                    setForm((f) => ({ ...f, phones: next }));
                  }}
                  placeholder="7880164001"
                  className="w-full rounded-lg border border-white/15 bg-obsidian px-3 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
                />
                {form.phones.length > 1 && (
                  <button
                    type="button"
                    onClick={() =>
                      setForm((f) => ({
                        ...f,
                        phones: f.phones.filter((_, i) => i !== idx),
                      }))
                    }
                    aria-label="Remove phone number"
                    className="rounded-lg border border-red-500/30 p-2 text-red-300 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                )}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-3">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
              WhatsApp Number (with country code)
            </label>
            <input
              type="text"
              required
              value={form.whatsappNumber}
              onChange={(e) =>
                setForm((f) => ({ ...f, whatsappNumber: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
              Official Email
            </label>
            <input
              type="email"
              required
              value={form.email}
              onChange={(e) =>
                setForm((f) => ({ ...f, email: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
              Domain
            </label>
            <input
              type="text"
              required
              value={form.domain}
              onChange={(e) =>
                setForm((f) => ({ ...f, domain: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
              Google Map Embed URL (iframe src)
            </label>
            <input
              type="url"
              value={form.mapEmbedUrl}
              onChange={(e) =>
                setForm((f) => ({ ...f, mapEmbedUrl: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
              Google Map External Link
            </label>
            <input
              type="url"
              value={form.mapLinkUrl}
              onChange={(e) =>
                setForm((f) => ({ ...f, mapLinkUrl: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
              Header CTA Label
            </label>
            <input
              type="text"
              required
              value={form.headerCtaLabel}
              onChange={(e) =>
                setForm((f) => ({ ...f, headerCtaLabel: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
              Header CTA Link
            </label>
            <input
              type="text"
              required
              value={form.headerCtaLink}
              onChange={(e) =>
                setForm((f) => ({ ...f, headerCtaLink: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
            Footer Description Text
          </label>
          <textarea
            rows={3}
            required
            value={form.footerText}
            onChange={(e) =>
              setForm((f) => ({ ...f, footerText: e.target.value }))
            }
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
              Copyright Text
            </label>
            <input
              type="text"
              required
              value={form.copyrightText}
              onChange={(e) =>
                setForm((f) => ({ ...f, copyrightText: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
              Default SEO Title
            </label>
            <input
              type="text"
              value={form.seoTitle}
              onChange={(e) =>
                setForm((f) => ({ ...f, seoTitle: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
            Default SEO Description
          </label>
          <textarea
            rows={2}
            value={form.seoDescription}
            onChange={(e) =>
              setForm((f) => ({ ...f, seoDescription: e.target.value }))
            }
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
          />
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-obsidian hover:bg-gold-light disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Site Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
