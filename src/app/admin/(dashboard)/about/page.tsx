"use client";

import React, { useEffect, useState } from "react";
import { Save } from "lucide-react";
import {
  getAboutAdminData,
  updateAboutContent,
  saveLeadershipMessage,
} from "@/app/admin/actions/about";
import { MediaUploader } from "@/components/admin/MediaUploader";
import { useToast } from "@/components/ToastProvider";

type Leader = {
  id: number;
  roleKey: string;
  name: string;
  designation: string;
  message: string;
  photoUrl: string;
  photoPublicId: string;
  sortOrder: number;
  isPublished: boolean;
};

export default function AdminAboutPage() {
  const { showToast } = useToast();
  const [loading, setLoading] = useState(true);
  const [savingAbout, setSavingAbout] = useState(false);
  const [savingLeaderId, setSavingLeaderId] = useState<number | null>(null);

  const [about, setAbout] = useState({
    pageTitle: "",
    pageSubtitle: "",
    introHeading: "",
    introBody: "",
    introImageUrl: "",
    introImagePublicId: "",
    visionHeading: "",
    visionBody: "",
    missionHeading: "",
    missionBody: "",
    seoTitle: "",
    seoDescription: "",
  });

  const [leaders, setLeaders] = useState<Leader[]>([]);

  useEffect(() => {
    let active = true;
    getAboutAdminData()
      .then((data) => {
        if (!active) return;
        if (data.about) {
          setAbout({
            pageTitle: data.about.pageTitle,
            pageSubtitle: data.about.pageSubtitle,
            introHeading: data.about.introHeading,
            introBody: data.about.introBody,
            introImageUrl: data.about.introImageUrl,
            introImagePublicId: data.about.introImagePublicId,
            visionHeading: data.about.visionHeading,
            visionBody: data.about.visionBody,
            missionHeading: data.about.missionHeading,
            missionBody: data.about.missionBody,
            seoTitle: data.about.seoTitle,
            seoDescription: data.about.seoDescription,
          });
        }
        setLeaders(data.leaders);
      })
      .catch(() => showToast("Failed to load About page content.", "error"))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  async function handleSaveAbout(e: React.FormEvent) {
    e.preventDefault();
    setSavingAbout(true);
    try {
      const res = await updateAboutContent(about);
      if (res.ok) {
        showToast("About page content saved.", "success");
      } else {
        showToast(res.error || "Failed to save About content.", "error");
      }
    } finally {
      setSavingAbout(false);
    }
  }

  async function handleSaveLeader(leader: Leader) {
    setSavingLeaderId(leader.id);
    try {
      const res = await saveLeadershipMessage(leader);
      if (res.ok) {
        showToast(`${leader.designation} message saved.`, "success");
      } else {
        showToast(res.error || "Failed to save message.", "error");
      }
    } finally {
      setSavingLeaderId(null);
    }
  }

  if (loading) {
    return <p className="text-sm text-offwhite/60">Loading About content...</p>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h1 className="font-serif text-2xl font-bold text-offwhite">
          About Us & Leadership
        </h1>
        <p className="mt-1 text-sm text-offwhite/65">
          Edit college introduction, vision, mission, and Director & Principal
          messages.
        </p>
      </div>

      <form
        onSubmit={handleSaveAbout}
        className="space-y-5 rounded-xl border border-gold/20 bg-charcoal p-6"
      >
        <h2 className="font-serif text-lg font-semibold text-gold-light">
          Introduction, Vision & Mission
        </h2>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Page Title
            </label>
            <input
              type="text"
              required
              value={about.pageTitle}
              onChange={(e) =>
                setAbout((a) => ({ ...a, pageTitle: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              Page Subtitle
            </label>
            <input
              type="text"
              required
              value={about.pageSubtitle}
              onChange={(e) =>
                setAbout((a) => ({ ...a, pageSubtitle: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <MediaUploader
          label="Introduction Campus Image"
          accept="image"
          subfolder="about"
          value={about.introImageUrl}
          publicId={about.introImagePublicId}
          onChange={(m) =>
            setAbout((a) => ({
              ...a,
              introImageUrl: m.url,
              introImagePublicId: m.publicId,
            }))
          }
        />

        <div>
          <label className="block text-xs uppercase tracking-wider text-offwhite/75">
            Introduction Heading
          </label>
          <input
            type="text"
            required
            value={about.introHeading}
            onChange={(e) =>
              setAbout((a) => ({ ...a, introHeading: e.target.value }))
            }
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs uppercase tracking-wider text-offwhite/75">
            Introduction Body (HTML supported)
          </label>
          <textarea
            rows={4}
            required
            value={about.introBody}
            onChange={(e) =>
              setAbout((a) => ({ ...a, introBody: e.target.value }))
            }
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
          />
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div className="space-y-3">
            <div>
              <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                Vision Heading
              </label>
              <input
                type="text"
                required
                value={about.visionHeading}
                onChange={(e) =>
                  setAbout((a) => ({ ...a, visionHeading: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                Vision Statement
              </label>
              <textarea
                rows={3}
                required
                value={about.visionBody}
                onChange={(e) =>
                  setAbout((a) => ({ ...a, visionBody: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                Mission Heading
              </label>
              <input
                type="text"
                required
                value={about.missionHeading}
                onChange={(e) =>
                  setAbout((a) => ({ ...a, missionHeading: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                Mission Statement
              </label>
              <textarea
                rows={3}
                required
                value={about.missionBody}
                onChange={(e) =>
                  setAbout((a) => ({ ...a, missionBody: e.target.value }))
                }
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              />
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-xs uppercase tracking-wider text-offwhite/75">
              SEO Title
            </label>
            <input
              type="text"
              value={about.seoTitle}
              onChange={(e) =>
                setAbout((a) => ({ ...a, seoTitle: e.target.value }))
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
              value={about.seoDescription}
              onChange={(e) =>
                setAbout((a) => ({ ...a, seoDescription: e.target.value }))
              }
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
            />
          </div>
        </div>

        <div className="flex justify-end">
          <button
            type="submit"
            disabled={savingAbout}
            className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-obsidian hover:bg-gold-light disabled:opacity-60"
          >
            <Save className="h-4 w-4" />
            {savingAbout ? "Saving..." : "Save About Content"}
          </button>
        </div>
      </form>

      {/* Director & Principal Messages */}
      <div className="space-y-6">
        {leaders.map((leader, idx) => (
          <div
            key={leader.id}
            className="space-y-4 rounded-xl border border-gold/20 bg-charcoal p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="font-serif text-lg font-semibold text-gold-light capitalize">
                {leader.roleKey} Message
              </h2>
              <label className="inline-flex items-center gap-2 text-sm text-offwhite/85">
                <input
                  type="checkbox"
                  checked={leader.isPublished}
                  onChange={(e) => {
                    const next = [...leaders];
                    next[idx] = { ...leader, isPublished: e.target.checked };
                    setLeaders(next);
                  }}
                  className="accent-gold h-4 w-4"
                />
                Published
              </label>
            </div>

            <MediaUploader
              label="Portrait Photo"
              accept="image"
              subfolder="leadership"
              value={leader.photoUrl}
              publicId={leader.photoPublicId}
              onChange={(m) => {
                const next = [...leaders];
                next[idx] = {
                  ...leader,
                  photoUrl: m.url,
                  photoPublicId: m.publicId,
                };
                setLeaders(next);
              }}
            />

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <div>
                <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                  Name
                </label>
                <input
                  type="text"
                  value={leader.name}
                  onChange={(e) => {
                    const next = [...leaders];
                    next[idx] = { ...leader, name: e.target.value };
                    setLeaders(next);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
                />
              </div>
              <div>
                <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                  Designation
                </label>
                <input
                  type="text"
                  value={leader.designation}
                  onChange={(e) => {
                    const next = [...leaders];
                    next[idx] = { ...leader, designation: e.target.value };
                    setLeaders(next);
                  }}
                  className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-offwhite/75">
                Message (HTML supported)
              </label>
              <textarea
                rows={4}
                value={leader.message}
                onChange={(e) => {
                  const next = [...leaders];
                  next[idx] = { ...leader, message: e.target.value };
                  setLeaders(next);
                }}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2 text-sm text-offwhite focus:border-gold focus:outline-none"
              />
            </div>

            <div className="flex justify-end">
              <button
                type="button"
                onClick={() => handleSaveLeader(leader)}
                disabled={savingLeaderId === leader.id}
                className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2 text-sm font-semibold text-obsidian hover:bg-gold-light disabled:opacity-60"
              >
                <Save className="h-4 w-4" />
                {savingLeaderId === leader.id
                  ? "Saving..."
                  : `Save ${leader.roleKey} Message`}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
