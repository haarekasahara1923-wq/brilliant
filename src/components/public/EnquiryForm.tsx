"use client";

import React, { useState } from "react";
import { Send, CheckCircle2, MessageCircle } from "lucide-react";
import { useToast } from "@/components/ToastProvider";

export function EnquiryForm({
  courses,
  defaultCourse = "",
  heading,
  subheading,
  whatsappNumber = "917880164004",
  onSuccess,
}: {
  courses: Array<{ id: number; title: string }>;
  defaultCourse?: string;
  heading: string;
  subheading: string;
  whatsappNumber?: string;
  onSuccess?: () => void;
}) {
  const { showToast } = useToast();
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [course, setCourse] = useState(defaultCourse);
  const [message, setMessage] = useState("");
  const [website, setWebsite] = useState(""); // Honeypot
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [lastWhatsappUrl, setLastWhatsappUrl] = useState("");

  function buildWhatsAppUrl(payload: {
    name: string;
    phone: string;
    email: string;
    course: string;
    message: string;
  }) {
    const cleanNumber = (whatsappNumber || "917880164004").replace(
      /[^\d]/g,
      ""
    );
    const lines = [
      "Hello Brilliant Institute of Professional Studies, I would like to submit an admission enquiry:",
      `Name: ${payload.name.trim()}`,
      `Phone: ${payload.phone.trim()}`,
      `Email: ${payload.email.trim()}`,
      `Program: ${payload.course.trim() || "Not specified"}`,
      `Message: ${payload.message.trim()}`,
    ];
    return `https://wa.me/${cleanNumber}?text=${encodeURIComponent(
      lines.join("\n")
    )}`;
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setSubmitting(true);

    try {
      const res = await fetch("/api/enquiries", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          phone,
          email,
          course,
          message,
          website,
        }),
      });

      const data = await res.json().catch(() => ({}));
      if (!res.ok) {
        showToast(
          data.error || "Unable to submit enquiry. Please check your input.",
          "error"
        );
        return;
      }

      const waUrl = buildWhatsAppUrl({ name, phone, email, course, message });
      setLastWhatsappUrl(waUrl);
      setSubmitted(true);
      setName("");
      setPhone("");
      setEmail("");
      setCourse("");
      setMessage("");

      showToast(
        "Enquiry saved! Opening WhatsApp to send your enquiry...",
        "success"
      );

      if (typeof window !== "undefined") {
        window.open(waUrl, "_blank", "noopener,noreferrer");
      }
      if (onSuccess) {
        onSuccess();
      }
    } catch {
      showToast("Network error. Please try again.", "error");
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div
      id="enquiry"
      className="rounded-xl border border-gold/30 bg-charcoal p-6 sm:p-8 shadow-2xl"
    >
      <h2 className="font-serif text-2xl font-bold text-offwhite">{heading}</h2>
      <p className="mt-1.5 text-sm text-offwhite/70">{subheading}</p>

      {submitted ? (
        <div className="mt-6 rounded-xl border border-emerald-500/30 bg-emerald-500/10 p-6 text-center space-y-3">
          <CheckCircle2 className="mx-auto h-10 w-10 text-emerald-400" />
          <h3 className="font-serif text-lg font-semibold text-offwhite">
            Enquiry Received
          </h3>
          <p className="text-sm text-offwhite/80">
            Your enquiry has been recorded. If WhatsApp did not open
            automatically, click below to send it directly on WhatsApp.
          </p>
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            {lastWhatsappUrl && (
              <a
                href={lastWhatsappUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-4 py-2 text-xs font-semibold text-white hover:bg-emerald-500"
              >
                <MessageCircle className="h-4 w-4" />
                Send on WhatsApp
              </a>
            )}
            <button
              type="button"
              onClick={() => setSubmitted(false)}
              className="rounded-lg border border-gold/40 px-4 py-2 text-xs font-semibold text-gold hover:bg-gold/10"
            >
              Submit Another Enquiry
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          {/* Honeypot field — hidden from human users */}
          <div className="hidden" aria-hidden="true">
            <label htmlFor="website">Website</label>
            <input
              id="website"
              type="text"
              tabIndex={-1}
              autoComplete="off"
              value={website}
              onChange={(e) => setWebsite(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="enquiry-name"
                className="block text-xs font-medium uppercase tracking-wider text-offwhite/75"
              >
                Full Name *
              </label>
              <input
                id="enquiry-name"
                type="text"
                required
                minLength={2}
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Enter your full name"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite placeholder:text-white/30 focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="enquiry-phone"
                className="block text-xs font-medium uppercase tracking-wider text-offwhite/75"
              >
                Phone Number *
              </label>
              <input
                id="enquiry-phone"
                type="tel"
                required
                minLength={7}
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                placeholder="e.g. 9876543210"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite placeholder:text-white/30 focus:border-gold focus:outline-none"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label
                htmlFor="enquiry-email"
                className="block text-xs font-medium uppercase tracking-wider text-offwhite/75"
              >
                Email Address *
              </label>
              <input
                id="enquiry-email"
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite placeholder:text-white/30 focus:border-gold focus:outline-none"
              />
            </div>

            <div>
              <label
                htmlFor="enquiry-course"
                className="block text-xs font-medium uppercase tracking-wider text-offwhite/75"
              >
                Program of Interest
              </label>
              <select
                id="enquiry-course"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite focus:border-gold focus:outline-none"
              >
                <option value="">Select a program (optional)</option>
                {courses.map((c) => (
                  <option key={c.id} value={c.title}>
                    {c.title}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label
              htmlFor="enquiry-message"
              className="block text-xs font-medium uppercase tracking-wider text-offwhite/75"
            >
              Message *
            </label>
            <textarea
              id="enquiry-message"
              rows={4}
              required
              minLength={5}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Write your admission or academic question here..."
              className="mt-1.5 w-full rounded-lg border border-white/15 bg-obsidian px-3.5 py-2.5 text-sm text-offwhite placeholder:text-white/30 focus:border-gold focus:outline-none"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-lg bg-gold px-6 py-3 text-sm font-semibold text-obsidian shadow-lg transition hover:bg-gold-light disabled:opacity-60"
          >
            <Send className="h-4 w-4" />
            {submitting ? "Submitting..." : "Send Enquiry on WhatsApp"}
          </button>
        </form>
      )}
    </div>
  );
}
