"use client";

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import {
  getContactAdminData,
  updateContactContent,
} from "@/app/admin/actions/contact-social";
import { useToast } from "@/components/ToastProvider";

export default function AdminContactPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    pageTitle: "",
    pageSubtitle: "",
    officeHours: "",
    formHeading: "",
    formSubheading: "",
    seoTitle: "",
    seoDescription: "",
  });

  useEffect(() => {
    getContactAdminData()
      .then((data) => {
        if (data) {
          setForm({
            pageTitle: data.pageTitle,
            pageSubtitle: data.pageSubtitle,
            officeHours: data.officeHours,
            formHeading: data.formHeading,
            formSubheading: data.formSubheading,
            seoTitle: data.seoTitle,
            seoDescription: data.seoDescription,
          });
        }
      })
      .catch(() => showToast("Failed to load contact page content.", "error"))
      .finally(() => setLoading(false));
  }, [showToast]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await updateContactContent(form);
      if (res.ok) {
        showToast("Contact page content saved.", "success");
      } else {
        showToast(res.error || "Failed to save contact content.", "error");
      }
    } finally {
      setSaving(false);
    }
  }

  if (loading) {
    return (
      <p className="text-sm text-offwhite/60">Loading contact content...</p>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-offwhite">
          Contact Page Content
        </h1>
        <p className="mt-1 text-sm text-offwhite/65">
          Edit headings, office hours, and enquiry form text. Address, phones,
          and map links are managed in Site Settings.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-gold/20 bg-charcoal p-6"
      >
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Page Title
            </label>
            <input
              type="text"
              required
              value={form.pageTitle}
              onChange={(e) =>
                setForm((f) => ({ ...f, pageTitle: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Office Hours
            </label>
            <input
              type="text"
              required
              value={form.officeHours}
              onChange={(e) =>
                setForm((f) => ({ ...f, officeHours: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-offwhite/75">
            Page Subtitle
          </label>
          <input
            type="text"
            required
            value={form.pageSubtitle}
            onChange={(e) =>
              setForm((f) => ({ ...f, pageSubtitle: e.target.value }))
            }
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Enquiry Form Heading
            </label>
            <input
              type="text"
              required
              value={form.formHeading}
              onChange={(e) =>
                setForm((f) => ({ ...f, formHeading: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Enquiry Form Subheading
            </label>
            <input
              type="text"
              required
              value={form.formSubheading}
              onChange={(e) =>
                setForm((f) => ({ ...f, formSubheading: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              SEO Title
            </label>
            <input
              type="text"
              value={form.seoTitle}
              onChange={(e) =>
                setForm((f) => ({ ...f, seoTitle: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              SEO Description
            </label>
            <input
              type="text"
              value={form.seoDescription}
              onChange={(e) =>
                setForm((f) => ({ ...f, seoDescription: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={saving}
            className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-obsidian hover:bg-gold-light disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {saving ? "Saving..." : "Save Contact Content"}
          </button>
        </div>
      </form>
    </div>
  );
}
