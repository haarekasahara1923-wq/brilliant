import type { Metadata } from "next";
import { GraduationCap } from "lucide-react";
import {
  getPublicGalleryData,
  getPublicSiteSettings,
} from "@/lib/public-data";
import { GalleryClient } from "@/components/public/GalleryClient";

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getPublicSiteSettings();
  const collegeName =
    settings?.collegeName || "Brilliant Institute of Professional Studies";
  return {
    title: `Gallery | ${collegeName}`,
    description: `Explore campus photos, classroom workshop videos, and academic documents from ${collegeName}.`,
    openGraph: {
      title: `Gallery | ${collegeName}`,
      description: `Campus photos, videos, and documents from ${collegeName}.`,
      type: "website",
      locale: "en_IN",
    },
  };
}

export default async function GalleryPage() {
  const { albums, items } = await getPublicGalleryData();

  return (
    <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8 space-y-10">
      <div className="border-b border-gold/25 pb-8 space-y-3">
        <div className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-widest text-gold">
          <GraduationCap className="h-4 w-4" />
          <span>Campus Archives</span>
        </div>
        <h1 className="font-serif text-3xl sm:text-5xl font-bold text-offwhite">
          Gallery & Documents
        </h1>
        <p className="max-w-2xl text-base text-offwhite/75">
          Browse campus photographs, classroom & seminar videos, and official
          academic PDF documents.
        </p>
      </div>

      <GalleryClient albums={albums} items={items} />
    </div>
  );
}
