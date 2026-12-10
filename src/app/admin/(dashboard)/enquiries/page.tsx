"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Download, Trash2, Phone, Mail } from "lucide-react";
import {
  getEnquiriesAdmin,
  updateEnquiryStatus,
  deleteEnquiry,
  exportEnquiriesCsv,
} from "@/app/admin/actions/contact-social";
import { ConfirmDialog } from "@/components/ConfirmDialog";
import { useToast } from "@/components/ToastProvider";

type Enquiry = {
  id: number;
  name: string;
  phone: string;
  email: string;
  course: string;
  message: string;
  status: string;
  createdAt: Date | string;
};

export default function AdminEnquiriesPage() {
  const { showToast } = useToast();
  const [enquiries, setEnquiries] = useState<Enquiry[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>("all");
  const [deleteId, setDeleteId] = useState<number | null>(null);
  const [deleting, setDeleting] = useState(false);

  const load = useCallback(async () => {
    try {
      setEnquiries(await getEnquiriesAdmin());
    } catch {
      showToast("Failed to load enquiries.", "error");
    } finally {
      setLoading(false);
    }
  }, [showToast]);

  useEffect(() => {
    let active = true;
    getEnquiriesAdmin()
      .then((data) => {
        if (active) setEnquiries(data);
      })
      .catch(() => showToast("Failed to load enquiries.", "error"))
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [showToast]);

  async function handleStatusChange(
    id: number,
    status: "new" | "contacted" | "resolved" | "archived"
  ) {
    await updateEnquiryStatus(id, status);
    showToast("Enquiry status updated.", "success");
    await load();
  }

  async function handleDelete() {
    if (!deleteId) return;
    setDeleting(true);
    try {
      await deleteEnquiry(deleteId);
      showToast("Enquiry deleted.", "success");
      setDeleteId(null);
      await load();
    } finally {
      setDeleting(false);
    }
  }

  async function handleExportCsv() {
    try {
      const csv = await exportEnquiriesCsv();
      const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = `brilliant-enquiries-${new Date().toISOString().slice(0, 10)}.csv`;
      a.click();
      URL.revokeObjectURL(url);
      showToast("Enquiries exported to CSV.", "success");
    } catch {
      showToast("Failed to export CSV.", "error");
    }
  }

  const filtered =
    filterStatus === "all"
      ? enquiries
      : enquiries.filter((e) => e.status === filterStatus);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl font-bold text-offwhite">
            Admission Enquiries
          </h1>
          <p className="mt-1 text-sm text-offwhite/65">
            Review student enquiries, update follow-up status, and export CSV
            records.
          </p>
        </div>
        <button
          type="button"
          onClick={handleExportCsv}
          className="inline-flex items-center gap-2 rounded-lg border border-gold/40 bg-charcoal px-4 py-2 text-sm font-semibold text-gold hover:bg-gold/10"
        >
          <Download className="h-4 w-4" />
          Export CSV
        </button>
      </div>

      <div className="flex flex-wrap gap-2">
        {["all", "new", "contacted", "resolved", "archived"].map((status) => (
          <button
            key={status}
            type="button"
            onClick={() => setFilterStatus(status)}
            className={`rounded-lg px-3.5 py-1.5 text-xs font-medium capitalize transition ${
              filterStatus === status
                ? "bg-gold text-obsidian"
                : "border border-white/10 bg-charcoal text-offwhite/75 hover:border-gold/30"
            }`}
          >
            {status}
          </button>
        ))}
      </div>

      {loading ? (
        <p className="text-sm text-offwhite/60">Loading enquiries...</p>
      ) : filtered.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-charcoal p-8 text-center text-sm text-offwhite/60">
          No enquiries found for this filter.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((item) => (
            <div
              key={item.id}
              className="rounded-xl border border-white/10 bg-charcoal p-5 space-y-3"
            >
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div>
                  <h3 className="font-serif text-lg font-semibold text-offwhite">
                    {item.name}
                  </h3>
                  <div className="mt-1 flex flex-wrap items-center gap-4 text-xs text-offwhite/70">
                    <a
                      href={`tel:${item.phone}`}
                      className="inline-flex items-center gap-1 hover:text-gold"
                    >
                      <Phone className="h-3.5 w-3.5 text-gold" />
                      {item.phone}
                    </a>
                    <a
                      href={`mailto:${item.email}`}
                      className="inline-flex items-center gap-1 hover:text-gold"
                    >
                      <Mail className="h-3.5 w-3.5 text-gold" />
                      {item.email}
                    </a>
                    {item.course && (
                      <span className="rounded bg-gold/15 px-2 py-0.5 text-gold-light">
                        {item.course}
                      </span>
                    )}
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <select
                    value={item.status}
                    onChange={(e) =>
                      handleStatusChange(
                        item.id,
                        e.target.value as
                          | "new"
                          | "contacted"
                          | "resolved"
                          | "archived"
                      )
                    }
                    className="rounded-lg border border-white/15 bg-obsidian px-2.5 py-1.5 text-xs text-offwhite focus:border-gold focus:outline-none"
                  >
                    <option value="new">New</option>
                    <option value="contacted">Contacted</option>
                    <option value="resolved">Resolved</option>
                    <option value="archived">Archived</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => setDeleteId(item.id)}
                    aria-label="Delete enquiry"
                    className="rounded-lg border border-red-500/20 p-1.5 text-red-400 hover:bg-red-500/10"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>

              <p className="text-sm text-offwhite/85 leading-relaxed bg-obsidian/60 rounded-lg p-3 border border-white/5">
                {item.message}
              </p>

              <p className="text-[11px] text-offwhite/45">
                Submitted: {new Date(item.createdAt).toLocaleString("en-IN")}
              </p>
            </div>
          ))}
        </div>
      )}

      <ConfirmDialog
        open={deleteId !== null}
        message="Are you sure you want to permanently delete this enquiry?"
        isLoading={deleting}
        onConfirm={handleDelete}
        onCancel={() => setDeleteId(null)}
      />
    </div>
  );
}
