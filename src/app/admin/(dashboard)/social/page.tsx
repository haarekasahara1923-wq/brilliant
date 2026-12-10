"use client";

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import {
  getSocialLinksAdmin,
  saveSocialLink,
} from "@/app/admin/actions/contact-social";
import { useToast } from "@/components/ToastProvider";

type SocialLink = {
  id: number;
  platform: string;
  label: string;
  url: string;
  prefilledMessage: string;
  isVisible: boolean;
  sortOrder: number;
};

export default function AdminSocialPage() {
  const { showToast } = useToast();
  const [links, setLinks] = useState<SocialLink[]>([]);
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState<number | null>(null);

  useEffect(() => {
    let active = true;
    getSocialLinksAdmin()
      .then((data) => {
        if (active) setLinks(data);
      })
      .catch(() => showToast("Failed to load social links.", "error"))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  async function handleSave(link: SocialLink) {
    setSavingId(link.id);
    try {
      const res = await saveSocialLink(link);
      if (res.ok) {
        showToast(`${link.label} settings saved.`, "success");
      } else {
        showToast(res.error || "Failed to save.", "error");
      }
    } finally {
      setSavingId(null);
    }
  }

  if (loading) {
    return <p className="text-sm text-offwhite/60">Loading social links...</p>;
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-offwhite">
          Social Links & Floating CTAs
        </h1>
        <p className="mt-1 text-sm text-offwhite/65">
          Configure bottom-right floating buttons (WhatsApp, Facebook,
          Instagram). Icons with empty links are automatically hidden on public
          pages.
        </p>
      </div>

      <div className="space-y-4">
        {links.map((link, idx) => (
          <div
            key={link.id}
            className="space-y-4 rounded-xl border border-gold/20 bg-charcoal p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-lg font-semibold text-gold-light capitalize">
                {link.platform}
              </h2>
              <label className="inline-flex items-center gap-2 text-sm text-offwhite/85">
                <input
                  type="checkbox"
                  checked={link.isVisible}
                  onChange={(e) => {
                    const next = [...links];
                    next[idx] = { ...link, isVisible: e.target.checked };
                    setLinks(next);
                  }}
                  className="accent-gold h-4 w-4"
                />
                Show floating icon
              </label>
            </div>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                  Accessible Label
                </label>
                <input
                  type="text"
                  value={link.label}
                  onChange={(e) => {
                    const next = [...links];
                    next[idx] = { ...link, label: e.target.value };
                    setLinks(next);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                  Link URL
                </label>
                <input
                  type="url"
                  value={link.url}
                  onChange={(e) => {
                    const next = [...links];
                    next[idx] = { ...link, url: e.target.value };
                    setLinks(next);
                  }}
                  placeholder={
                    link.platform === "whatsapp"
                      ? "https://wa.me/917880164004"
                      : `https://${link.platform}.com/...`
                  }
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            {link.platform === "whatsapp" && (
              <div>
                <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                  Pre-filled WhatsApp Message (English)
                </label>
                <input
                  type="text"
                  value={link.prefilledMessage}
                  onChange={(e) => {
                    const next = [...links];
                    next[idx] = { ...link, prefilledMessage: e.target.value };
                    setLinks(next);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
                />
              </div>
            )}

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => handleSave(link)}
                disabled={savingId === link.id}
                className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2 text-sm font-semibold text-obsidian hover:bg-gold-light disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {savingId === link.id ? "Saving..." : "Save"}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
