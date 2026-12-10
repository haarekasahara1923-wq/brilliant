"use client";

import React, { useState } from "react";
import { KeyRound, Save } from "lucide-react";
import { changeAdminPassword } from "@/app/admin/actions/settings";
import { useToast } from "@/components/ToastProvider";

export default function AdminAccountPage() {
  const { showToast } = useToast();
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const res = await changeAdminPassword({
        currentPassword,
        newPassword,
        confirmPassword,
      });
      if (res.ok) {
        showToast("Administrator password updated successfully.", "success");
        setCurrentPassword("");
        setNewPassword("");
        setConfirmPassword("");
      } else {
        showToast(res.error || "Failed to update password.", "error");
      }
    } catch {
      showToast("An unexpected error occurred.", "error");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-xl space-y-6">
      <div>
        <h1 className="font-serif text-2xl font-bold text-offwhite">
          Account Security
        </h1>
        <p className="mt-1 text-sm text-offwhite/65">
          Update your administrator login password.
        </p>
      </div>

      <form
        onSubmit={handleSubmit}
        className="space-y-4 rounded-xl border border-gold/20 bg-charcoal p-6"
      >
        <div className="flex items-center gap-2.5 text-gold mb-2">
          <KeyRound className="h-5 w-5" />
          <h2 className="font-serif text-lg font-semibold text-offwhite">
            Change Password
          </h2>
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
            Current Password
          </label>
          <input
            type="password"
            required
            value={currentPassword}
            onChange={(e) => setCurrentPassword(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
            New Password (min 8 characters)
          </label>
          <input
            type="password"
            required
            minLength={8}
            value={newPassword}
            onChange={(e) => setNewPassword(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
          />
        </div>

        <div>
          <label className="block text-xs font-medium uppercase tracking-wider text-offwhite/75">
            Confirm New Password
          </label>
          <input
            type="password"
            required
            minLength={8}
            value={confirmPassword}
            onChange={(e) => setConfirmPassword(e.target.value)}
            className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
          />
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 rounded-lg bg-gold px-5 py-2.5 text-sm font-semibold text-obsidian hover:bg-gold-light disabled:opacity-60"
        >
          <Save className="h-4 w-4" />
          {saving ? "Updating..." : "Update Password"}
        </button>
      </form>
    </div>
  );
}
