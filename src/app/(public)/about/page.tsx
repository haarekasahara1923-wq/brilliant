import type { Metadata } from "next";
import { GraduationCap, Eye, Target } from "lucide-react";
import {
  getPublicAboutData,
  getPublicSiteSettings,
} from "@/lib/public-data";
import { getOptimizedImageUrl } from "@/lib/cloudinary-urls";

export async function generateMetadata(): Promise<Metadata> {
  const [{ about }, settings] = await Promise.all([
    getPublicAboutData(),
    getPublicSiteSettings(),
  ]);

  const title =
    about?.seoTitle ||
    `About Us | ${settings?.collegeName || "Brilliant Institute of Professional Studies"}`;
  const description = about?.seoDescription || about?.pageSubtitle || "";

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

export default async function AboutPage() {
  const { about, leaders } = await getPublicAboutData();

  if (!about) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-16 text-center text-offwhite/70">
        About page content is being updated.
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-16">
      {/* Header */}
      <div className="border-b border-gold/25 pb-8 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-gold">
          <GraduationCap className="h-4 w-4" />
          <span>Our Institution</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-offwhite">
          {about.pageTitle}
        </h1>
        <p className="max-w-3xl text-base text-offwhite/75">
          {about.pageSubtitle}
        </p>
      </div>

      {/* Introduction */}
      <section className="grid grid-cols-1 items-center gap-10 lg:grid-cols-2">
        <div className="space-y-4">
          <h2 className="font-serif text-2xl sm:text-3xl font-bold text-gold-light">
            {about.introHeading}
          </h2>
          <div
            className="prose-legal text-offwhite/85 text-base"
            dangerouslySetInnerHTML={{ __html: about.introBody }}
          />
        </div>
        {about.introImageUrl && (
          <div className="overflow-hidden rounded-xl border border-gold/30 bg-charcoal shadow-2xl">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getOptimizedImageUrl(about.introImageUrl)}
              alt={about.introHeading}
              className="h-80 sm:h-96 w-full object-cover"
            />
          </div>
        )}
      </section>

      {/* Vision & Mission */}
      <section className="grid grid-cols-1 gap-6 md:grid-cols-2">
        <div className="rounded-xl border border-gold/30 bg-charcoal p-7 space-y-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg border border-gold/35 bg-obsidian p-2.5 text-gold">
              <Eye className="h-5 w-5" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-offwhite">
              {about.visionHeading}
            </h2>
          </div>
          <div
            className="prose-legal text-offwhite/80 text-sm sm:text-base"
            dangerouslySetInnerHTML={{ __html: about.visionBody }}
          />
        </div>

        <div className="rounded-xl border border-gold/30 bg-charcoal p-7 space-y-4">
          <div className="flex items-center gap-3">
            <div className="rounded-lg border border-gold/35 bg-obsidian p-2.5 text-gold">
              <Target className="h-5 w-5" />
            </div>
            <h2 className="font-serif text-2xl font-bold text-offwhite">
              {about.missionHeading}
            </h2>
          </div>
          <div
            className="prose-legal text-offwhite/80 text-sm sm:text-base"
            dangerouslySetInnerHTML={{ __html: about.missionBody }}
          />
        </div>
      </section>

      {/* Leadership Messages (Director & Principal) */}
      {leaders.length > 0 && (
        <section className="space-y-8">
          <div className="border-b border-gold/20 pb-4">
            <h2 className="font-serif text-2xl sm:text-3xl font-bold text-offwhite">
              Leadership Messages
            </h2>
          </div>

          <div className="space-y-8">
            {leaders.map((leader) => (
              <article
                key={leader.id}
                className="grid grid-cols-1 gap-6 md:grid-cols-4 rounded-xl border border-gold/25 bg-charcoal p-6 sm:p-8"
              >
                <div className="md:col-span-1 flex flex-col items-center text-center">
                  {leader.photoUrl ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={getOptimizedImageUrl(leader.photoUrl)}
                      alt={leader.name}
                      className="h-44 w-44 rounded-xl object-cover border border-gold/35"
                    />
                  ) : (
                    <div className="flex h-44 w-44 items-center justify-center rounded-xl border border-gold/30 bg-obsidian text-gold">
                      <GraduationCap className="h-10 w-10" />
                    </div>
                  )}
                  <h3 className="mt-4 font-serif text-lg font-bold text-offwhite">
                    {leader.name}
                  </h3>
                  <p className="mt-0.5 text-xs font-medium text-gold-light">
                    {leader.designation}
                  </p>
                </div>

                <div className="md:col-span-3 flex flex-col justify-center">
                  <div
                    className="prose-legal text-offwhite/85 text-sm sm:text-base"
                    dangerouslySetInnerHTML={{ __html: leader.message }}
                  />
                </div>
              </article>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
