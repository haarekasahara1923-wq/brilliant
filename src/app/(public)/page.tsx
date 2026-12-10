import type { Metadata } from "next";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  FileDown,
  Pin,
  Clock,
  GraduationCap,
} from "lucide-react";
import {
  getPublicHomeData,
  getPublicSiteSettings,
} from "@/lib/public-data";
import { getOptimizedImageUrl, getVideoThumbnailUrl } from "@/lib/cloudinary-urls";
import { HeroSlider } from "@/components/public/HeroSlider";
import { LegalIcon } from "@/components/public/LegalIcon";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSiteSettings();
  const title =
    settings?.seoTitle ||
    settings?.collegeName ||
    "Brilliant Institute of Professional Studies";
  const description =
    settings?.seoDescription || settings?.footerText || "";

  return {
    title,
    description,
    openGraph: {
      title,
      description,
      type: "website",
      locale: "en_IN",
      siteName:
        settings?.collegeName || "Brilliant Institute of Professional Studies",
    },
  };
}

export default async function HomePage() {
  const [settings, home] = await Promise.all([
    getPublicSiteSettings(),
    getPublicHomeData(),
  ]);

  const { slides, config, highlights, courses, notices, galleryPreview } = home;
  const whyChoose = highlights.filter((h) => h.sectionType === "why_choose");
  const facilities = highlights.filter((h) => h.sectionType === "facility");

  const siteUrl =
    process.env.NEXT_PUBLIC_SITE_URL || "https://brilliantinstitute.space";

  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CollegeOrUniversity",
    name: settings?.collegeName || "Brilliant Institute of Professional Studies",
    url: siteUrl,
    email: settings?.email || undefined,
    telephone: settings?.phones?.[0] || undefined,
    address: {
      "@type": "PostalAddress",
      streetAddress: settings?.address || "",
      addressLocality: "Gwalior",
      addressRegion: "MP",
      addressCountry: "IN",
    },
  };

  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      {/* 1. Hero Slider */}
      <HeroSlider slides={slides} />

      {/* 2. Welcome Section */}
      {config && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
            <div className="space-y-5">
              <span className="inline-block rounded-full border border-gold/40 bg-charcoal px-3.5 py-1 text-xs font-semibold uppercase tracking-widest text-gold">
                {config.welcomeBadge}
              </span>
              <h2 className="font-serif text-3xl sm:text-4xl font-bold text-offwhite leading-tight">
                {config.welcomeHeading}
              </h2>
              <div
                className="prose-legal text-offwhite/80 text-base"
                dangerouslySetInnerHTML={{ __html: config.welcomeBody }}
              />
              {config.welcomeCtaLabel && config.welcomeCtaLink && (
                <div className="pt-2">
                  <Link
                    href={config.welcomeCtaLink}
                    className="inline-flex items-center gap-2 rounded-lg border border-gold bg-gold/10 px-5 py-2.5 text-sm font-semibold text-gold transition hover:bg-gold hover:text-obsidian"
                  >
                    {config.welcomeCtaLabel}
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                </div>
              )}
            </div>

            {config.welcomeImageUrl && (
              <div className="relative overflow-hidden rounded-xl border border-gold/30 bg-charcoal shadow-2xl">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={getOptimizedImageUrl(config.welcomeImageUrl)}
                  alt={config.welcomeHeading}
                  className="h-80 sm:h-96 w-full object-cover"
                />
              </div>
            )}
          </div>
        </section>
      )}

      {/* 3. Academic Courses */}
      {courses.length > 0 && (
        <section
          id="courses"
          className="border-y border-gold/15 bg-charcoal/60 py-16"
        >
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="font-serif text-3xl font-bold text-offwhite">
                {config?.coursesHeading}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-offwhite/70">
                {config?.coursesSubheading}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {courses.map((course) => (
                <article
                  key={course.id}
                  className="flex flex-col overflow-hidden rounded-xl border border-gold/25 bg-obsidian transition hover:border-gold/60"
                >
                  {course.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getOptimizedImageUrl(course.imageUrl)}
                      alt={course.title}
                      className="h-52 w-full object-cover border-b border-gold/15"
                    />
                  )}
                  <div className="flex flex-1 flex-col justify-between p-6 space-y-4">
                    <div className="space-y-3">
                      <div className="flex flex-wrap items-center gap-3 text-xs text-gold-light">
                        <span className="inline-flex items-center gap-1.5 rounded-full border border-gold/30 bg-charcoal px-3 py-1">
                          <Clock className="h-3.5 w-3.5 text-gold" />
                          {course.duration}
                        </span>
                        <span className="inline-flex items-center gap-1.5 text-offwhite/70">
                          <GraduationCap className="h-3.5 w-3.5 text-gold" />
                          {course.eligibility}
                        </span>
                      </div>
                      <h3 className="font-serif text-xl font-bold text-offwhite">
                        {course.title}
                      </h3>
                      <p className="text-sm text-offwhite/75 leading-relaxed">
                        {course.shortDescription}
                      </p>
                      {course.fullDescription && (
                        <div
                          className="prose-legal text-xs text-offwhite/65 border-t border-white/10 pt-3"
                          dangerouslySetInnerHTML={{
                            __html: course.fullDescription,
                          }}
                        />
                      )}
                    </div>
                    <div className="pt-2">
                      <Link
                        href={`/contact?course=${encodeURIComponent(
                          course.title
                        )}#enquiry`}
                        className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold hover:text-gold-light"
                      >
                        Enquire About This Program
                        <ArrowRight className="h-4 w-4" />
                      </Link>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 4. Why Choose Us */}
      {whyChoose.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto">
            <h2 className="font-serif text-3xl font-bold text-offwhite">
              {config?.whyChooseHeading}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-offwhite/70">
              {config?.whyChooseSubheading}
            </p>
          </div>

          <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {whyChoose.map((item) => (
              <div
                key={item.id}
                className="rounded-xl border border-gold/20 bg-charcoal p-6 transition hover:border-gold/55"
              >
                <div className="mb-4 flex h-12 w-12 items-center justify-center rounded-lg border border-gold/35 bg-obsidian">
                  <LegalIcon name={item.iconName} />
                </div>
                <h3 className="font-serif text-lg font-semibold text-offwhite">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-offwhite/70 leading-relaxed">
                  {item.description}
                </p>
              </div>
            ))}
          </div>
        </section>
      )}

      {/* 5. Facilities */}
      {facilities.length > 0 && (
        <section className="border-y border-gold/15 bg-charcoal/60 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="max-w-2xl">
              <h2 className="font-serif text-3xl font-bold text-offwhite">
                {config?.facilitiesHeading}
              </h2>
              <p className="mt-2 text-sm sm:text-base text-offwhite/70">
                {config?.facilitiesSubheading}
              </p>
            </div>

            <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {facilities.map((facility) => (
                <div
                  key={facility.id}
                  className="overflow-hidden rounded-xl border border-gold/20 bg-obsidian flex flex-col"
                >
                  {facility.imageUrl && (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getOptimizedImageUrl(facility.imageUrl)}
                      alt={facility.title}
                      className="h-44 w-full object-cover border-b border-gold/15"
                    />
                  )}
                  <div className="p-5 flex-1">
                    <div className="flex items-center gap-2.5 mb-2">
                      <LegalIcon
                        name={facility.iconName}
                        className="h-5 w-5 text-gold shrink-0"
                      />
                      <h3 className="font-serif text-base font-semibold text-offwhite">
                        {facility.title}
                      </h3>
                    </div>
                    <p className="text-xs sm:text-sm text-offwhite/70 leading-relaxed">
                      {facility.description}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* 6. Latest Notices */}
      {notices.length > 0 && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <h2 className="font-serif text-3xl font-bold text-offwhite">
              {config?.noticesHeading}
            </h2>
            <p className="mt-2 text-sm sm:text-base text-offwhite/70">
              {config?.noticesSubheading}
            </p>
          </div>

          <div className="mt-8 grid grid-cols-1 gap-5 md:grid-cols-3">
            {notices.map((notice) => (
              <article
                key={notice.id}
                className="flex flex-col justify-between rounded-xl border border-gold/20 bg-charcoal p-6"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between gap-2 text-xs">
                    <span className="rounded bg-gold/15 px-2.5 py-0.5 font-medium text-gold-light">
                      {notice.category}
                    </span>
                    <span className="inline-flex items-center gap-1 text-offwhite/55">
                      {notice.isPinned && (
                        <Pin className="h-3.5 w-3.5 text-gold" />
                      )}
                      <Calendar className="h-3.5 w-3.5" />
                      {notice.publishedDate}
                    </span>
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-offwhite">
                    {notice.title}
                  </h3>
                  <p className="text-sm text-offwhite/75 leading-relaxed">
                    {notice.summary}
                  </p>
                </div>

                {notice.attachmentUrl && (
                  <div className="mt-4 pt-3 border-t border-white/10">
                    <a
                      href={notice.attachmentUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-gold hover:text-gold-light"
                    >
                      <FileDown className="h-4 w-4" />
                      View / Download Circular (PDF)
                    </a>
                  </div>
                )}
              </article>
            ))}
          </div>
        </section>
      )}

      {/* 7. Gallery Preview */}
      {galleryPreview.length > 0 && (
        <section className="border-t border-gold/15 bg-charcoal/50 py-16">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="font-serif text-3xl font-bold text-offwhite">
                  {config?.galleryHeading}
                </h2>
                <p className="mt-2 text-sm sm:text-base text-offwhite/70">
                  {config?.gallerySubheading}
                </p>
              </div>
              <Link
                href="/gallery"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-gold hover:text-gold-light"
              >
                Explore Full Gallery
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {galleryPreview.map((item) => {
                const thumbUrl =
                  item.mediaType === "video"
                    ? getVideoThumbnailUrl(item.url)
                    : item.mediaType === "image"
                      ? getOptimizedImageUrl(item.url)
                      : "";

                return (
                  <Link
                    key={item.id}
                    href="/gallery"
                    className="group relative h-56 overflow-hidden rounded-xl border border-gold/20 bg-obsidian"
                  >
                    {thumbUrl ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={thumbUrl}
                        alt={item.title}
                        className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="flex h-full items-center justify-center text-sm text-gold">
                        {item.title}
                      </div>
                    )}
                    <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/20 to-transparent p-4 flex flex-col justify-end">
                      <span className="text-[11px] uppercase tracking-wider text-gold-light">
                        {item.category}
                      </span>
                      <p className="font-serif text-base font-semibold text-offwhite truncate">
                        {item.title}
                      </p>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* 8. Bottom Enquiry CTA */}
      {config && (
        <section className="mx-auto max-w-7xl px-4 py-16 sm:px-6 lg:px-8">
          <div className="rounded-2xl border border-gold/35 bg-gradient-to-br from-charcoal to-obsidian p-8 sm:p-12 text-center shadow-2xl">
            <h2 className="font-serif text-2xl sm:text-4xl font-bold text-offwhite">
              {config.ctaHeading}
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm sm:text-base text-offwhite/75">
              {config.ctaSubheading}
            </p>
            {config.ctaButtonLabel && config.ctaButtonLink && (
              <div className="mt-7">
                <Link
                  href={config.ctaButtonLink}
                  className="inline-flex items-center gap-2 rounded-lg bg-gold px-7 py-3.5 text-sm font-semibold text-obsidian shadow-lg transition hover:bg-gold-light"
                >
                  {config.ctaButtonLabel}
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </div>
            )}
          </div>
        </section>
      )}
    </>
  );
}
