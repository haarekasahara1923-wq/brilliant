import React, { Suspense } from "react";
import type { Metadata } from "next";
import {
  MapPin,
  Phone,
  Mail,
  Clock,
  MessageCircle,
  GraduationCap,
  ExternalLink,
} from "lucide-react";
import {
  getPublicContactData,
  getPublicSiteSettings,
} from "@/lib/public-data";
import { EnquiryForm } from "@/components/public/EnquiryForm";

export async function generateMetadata(): Promise<Metadata> {
  const [{ contact }, settings] = await Promise.all([
    getPublicContactData(),
    getPublicSiteSettings(),
  ]);

  const title =
    contact?.seoTitle ||
    `Contact Us | ${settings?.collegeName || "Brilliant Institute of Professional Studies"}`;
  const description =
    contact?.seoDescription || contact?.pageSubtitle || "";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "en_IN",
    },
  };
}

async function EnquirySection({
  searchParams,
  courses,
  heading,
  subheading,
  whatsappNumber,
}: {
  searchParams: Promise<{ course?: string }>;
  courses: Array<{ id: number; title: string }>;
  heading: string;
  subheading: string;
  whatsappNumber: string;
}) {
  const resolvedParams = await searchParams;
  return (
    <EnquiryForm
      courses={courses}
      defaultCourse={resolvedParams?.course || ""}
      heading={heading}
      subheading={subheading}
      whatsappNumber={whatsappNumber}
    />
  );
}

export default async function ContactPage({
  searchParams,
}: {
  searchParams: Promise<{ course?: string }>;
}) {
  const [settings, { contact, courses }] = await Promise.all([
    getPublicSiteSettings(),
    getPublicContactData(),
  ]);

  const phones = settings?.phones || [];
  const whatsappNumber = settings?.whatsappNumber || "";
  const whatsappHref = whatsappNumber
    ? `https://wa.me/${whatsappNumber.replace(/[^\d]/g, "")}?text=${encodeURIComponent(
        "Hello Brilliant Institute of Professional Studies, I would like to enquire about B.Ed., D.Ed., or M.Ed. admissions."
      )}`
    : "";

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-12">
      <div className="border-b border-gold/25 pb-8 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-gold">
          <GraduationCap className="h-4 w-4" />
          <span>Get in Touch</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-offwhite">
          {contact?.pageTitle || "Contact Us"}
        </h1>
        <p className="max-w-2xl text-base text-offwhite/75">
          {contact?.pageSubtitle}
        </p>
      </div>

      <div className="grid grid-cols-1 gap-10 lg:grid-cols-5">
        {/* Contact Details */}
        <div className="lg:col-span-2 space-y-6">
          <div className="rounded-xl border border-gold/25 bg-charcoal p-6 space-y-5">
            <div className="flex items-start gap-3">
              <MapPin className="h-5 w-5 text-gold shrink-0 mt-0.5" />
              <div>
                <h2 className="font-serif text-sm font-semibold uppercase tracking-wider text-gold-light">
                  Campus Address
                </h2>
                <p className="mt-1 text-sm text-offwhite/85 leading-relaxed">
                  {settings?.address}
                </p>
              </div>
            </div>

            <div className="flex items-start gap-3">
              <Phone className="h-5 w-5 text-gold shrink-0 mt-0.5" />
              <div>
                <h2 className="font-serif text-sm font-semibold uppercase tracking-wider text-gold-light">
                  Telephone (Tap to Call)
                </h2>
                <div className="mt-1.5 flex flex-col gap-1">
                  {phones.map((phone) => (
                    <a
                      key={phone}
                      href={`tel:${phone.replace(/[^+\d]/g, "")}`}
                      className="text-sm font-medium text-offwhite hover:text-gold transition"
                    >
                      {phone}
                    </a>
                  ))}
                </div>
              </div>
            </div>

            {whatsappHref && (
              <div className="flex items-start gap-3">
                <MessageCircle className="h-5 w-5 text-emerald-400 shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-serif text-sm font-semibold uppercase tracking-wider text-gold-light">
                    WhatsApp Admissions Desk
                  </h2>
                  <a
                    href={whatsappHref}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="mt-1 inline-block text-sm font-medium text-emerald-300 hover:underline"
                  >
                    Chat on WhatsApp ({whatsappNumber})
                  </a>
                </div>
              </div>
            )}

            <div className="flex items-start gap-3">
              <Mail className="h-5 w-5 text-gold shrink-0 mt-0.5" />
              <div>
                <h2 className="font-serif text-sm font-semibold uppercase tracking-wider text-gold-light">
                  Official Email
                </h2>
                <a
                  href={`mailto:${settings?.email}`}
                  className="mt-1 block text-sm font-medium text-offwhite hover:text-gold break-all transition"
                >
                  {settings?.email}
                </a>
              </div>
            </div>

            {contact?.officeHours && (
              <div className="flex items-start gap-3">
                <Clock className="h-5 w-5 text-gold shrink-0 mt-0.5" />
                <div>
                  <h2 className="font-serif text-sm font-semibold uppercase tracking-wider text-gold-light">
                    Office Hours
                  </h2>
                  <p className="mt-1 text-sm text-offwhite/80">
                    {contact.officeHours}
                  </p>
                </div>
              </div>
            )}
          </div>

          {/* Google Map */}
          {settings?.mapEmbedUrl && (
            <div className="overflow-hidden rounded-xl border border-gold/25 bg-charcoal">
              <iframe
                title="Brilliant Institute of Professional Studies Map"
                src={settings.mapEmbedUrl}
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                className="h-64 w-full border-0"
              />
              {settings.mapLinkUrl && (
                <div className="p-3 border-t border-white/10 text-right">
                  <a
                    href={settings.mapLinkUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold hover:text-gold-light"
                  >
                    Get Directions on Google Maps
                    <ExternalLink className="h-3.5 w-3.5" />
                  </a>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Enquiry Form */}
        <div className="lg:col-span-3">
          <Suspense
            fallback={
              <div className="rounded-xl border border-gold/30 bg-charcoal p-8 text-sm text-offwhite/60">
                Loading enquiry form...
              </div>
            }
          >
            <EnquirySection
              searchParams={searchParams}
              courses={courses}
              heading={contact?.formHeading || "Send an Admission Enquiry"}
              subheading={
                contact?.formSubheading ||
                "Complete the form below and our team will contact you."
              }
              whatsappNumber={whatsappNumber || "917880164004"}
            />
          </Suspense>
        </div>
      </div>
    </div>
  );
}
