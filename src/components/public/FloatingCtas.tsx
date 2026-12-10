"use client";

import React, { useState } from "react";
import { MessageCircle, X } from "lucide-react";
import { EnquiryForm } from "@/components/public/EnquiryForm";

type SocialItem = {
  id: number;
  platform: string;
  label: string;
  url: string;
  prefilledMessage: string;
  isVisible: boolean;
};

function FacebookIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="currentColor"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <path d="M13.5 22v-8h2.7l.4-3h-3.1V9.1c0-.9.3-1.5 1.6-1.5H16.7V4.9c-.3 0-1.3-.1-2.4-.1-2.4 0-4 1.4-4 4.1V11H7.6v3h2.7v8h3.2Z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-5 w-5"
      aria-hidden="true"
    >
      <rect width="20" height="20" x="2" y="2" rx="5" ry="5" />
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z" />
      <line x1="17.5" x2="17.51" y1="6.5" y2="6.5" />
    </svg>
  );
}

export function FloatingCtas({
  links,
  courses = [],
  whatsappNumber = "917880164004",
}: {
  links: SocialItem[];
  courses?: Array<{ id: number; title: string }>;
  whatsappNumber?: string;
}) {
  const [enquiryModalOpen, setEnquiryModalOpen] = useState(false);

  const visibleLinks = links.filter(
    (item) => item.isVisible && item.url && item.url.trim().length > 0
  );

  if (visibleLinks.length === 0) return null;

  return (
    <>
      <div
        aria-label="Quick social and enquiry links"
        className="fixed bottom-20 right-3 md:bottom-6 md:right-6 z-30 flex flex-col gap-2.5"
      >
        {visibleLinks.map((item) => {
          const isWhatsApp = item.platform === "whatsapp";
          const isFacebook = item.platform === "facebook";

          if (isWhatsApp) {
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setEnquiryModalOpen(true)}
                aria-label="Open Admission Enquiry Form"
                title="Admission Enquiry via WhatsApp"
                className="flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border border-emerald-400/50 bg-emerald-600 text-white shadow-xl transition-transform hover:scale-110"
              >
                <MessageCircle className="h-5 w-5 sm:h-6 sm:w-6" />
              </button>
            );
          }

          return (
            <a
              key={item.id}
              href={item.url.trim()}
              target="_blank"
              rel="noopener noreferrer"
              aria-label={item.label}
              title={item.label}
              className={`flex h-11 w-11 sm:h-12 sm:w-12 items-center justify-center rounded-full border shadow-xl transition-transform hover:scale-110 ${
                isFacebook
                  ? "border-blue-400/50 bg-blue-600 text-white"
                  : "border-gold/50 bg-charcoal text-gold"
              }`}
            >
              {isFacebook ? <FacebookIcon /> : <InstagramIcon />}
            </a>
          );
        })}
      </div>

      {/* Enquiry Modal triggered by Floating WhatsApp Button */}
      {enquiryModalOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 backdrop-blur-sm overflow-y-auto"
          role="dialog"
          aria-modal="true"
          aria-label="Admission Enquiry Form"
        >
          <div className="relative w-full max-w-xl my-8">
            <button
              type="button"
              onClick={() => setEnquiryModalOpen(false)}
              aria-label="Close enquiry form"
              className="absolute right-3 top-3 z-10 rounded-full bg-obsidian/80 p-2 text-offwhite/75 hover:text-gold border border-white/10"
            >
              <X className="h-5 w-5" />
            </button>
            <EnquiryForm
              courses={courses}
              heading="Admission Enquiry"
              subheading="Fill in your details below to save your enquiry and send it directly to our WhatsApp desk."
              whatsappNumber={whatsappNumber}
            />
          </div>
        </div>
      )}
    </>
  );
}
