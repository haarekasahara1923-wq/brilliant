"use client";

import React, { useMemo, useState } from "react";
import {
  Image as ImageIcon,
  Film,
  FileText,
  X,
  ChevronLeft,
  ChevronRight,
  Download,
  ExternalLink,
  Play,
} from "lucide-react";
import { getOptimizedImageUrl, getVideoThumbnailUrl } from "@/lib/cloudinary-urls";

type Album = {
  id: number;
  title: string;
  slug: string;
  description: string;
};

type GalleryItem = {
  id: number;
  albumId: number | null;
  mediaType: string;
  title: string;
  caption: string;
  category: string;
  url: string;
};

const PAGE_SIZE = 9;

export function GalleryClient({
  albums,
  items,
}: {
  albums: Album[];
  items: GalleryItem[];
}) {
  const [activeTab, setActiveTab] = useState<"image" | "video" | "pdf">(
    "image"
  );
  const [selectedAlbumId, setSelectedAlbumId] = useState<number | "all">("all");
  const [selectedCategory, setSelectedCategory] = useState<string>("All");
  const [page, setPage] = useState(1);

  const [lightboxIndex, setLightboxIndex] = useState<number | null>(null);
  const [activeVideo, setActiveVideo] = useState<GalleryItem | null>(null);
  const [activePdf, setActivePdf] = useState<GalleryItem | null>(null);

  const tabItems = useMemo(
    () => items.filter((item) => item.mediaType === activeTab),
    [items, activeTab]
  );

  const categories = useMemo(() => {
    const set = new Set<string>();
    tabItems.forEach((item) => {
      if (item.category) set.add(item.category);
    });
    return ["All", ...Array.from(set)];
  }, [tabItems]);

  const filtered = useMemo(() => {
    return tabItems.filter((item) => {
      const matchAlbum =
        selectedAlbumId === "all" || item.albumId === selectedAlbumId;
      const matchCat =
        selectedCategory === "All" || item.category === selectedCategory;
      return matchAlbum && matchCat;
    });
  }, [tabItems, selectedAlbumId, selectedCategory]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / PAGE_SIZE));
  const safePage = Math.min(page, totalPages);
  const paginated = filtered.slice(
    (safePage - 1) * PAGE_SIZE,
    safePage * PAGE_SIZE
  );

  function switchTab(tab: "image" | "video" | "pdf") {
    setActiveTab(tab);
    setSelectedCategory("All");
    setPage(1);
  }

  return (
    <div className="space-y-8">
      {/* Media Type Tabs */}
      <div className="flex flex-wrap items-center gap-3 border-b border-gold/20 pb-4">
        {[
          { key: "image" as const, label: "Photos", icon: ImageIcon },
          { key: "video" as const, label: "Videos", icon: Film },
          { key: "pdf" as const, label: "Documents (PDF)", icon: FileText },
        ].map((tab) => {
          const Icon = tab.icon;
          const count = items.filter((i) => i.mediaType === tab.key).length;
          return (
            <button
              key={tab.key}
              type="button"
              onClick={() => switchTab(tab.key)}
              className={`inline-flex items-center gap-2 rounded-lg px-4 py-2.5 text-sm font-semibold transition ${
                activeTab === tab.key
                  ? "bg-gold text-obsidian"
                  : "border border-white/10 bg-charcoal text-offwhite/80 hover:border-gold/40"
              }`}
            >
              <Icon className="h-4 w-4" />
              <span>{tab.label}</span>
              <span
                className={`rounded-full px-2 py-0.5 text-xs ${
                  activeTab === tab.key
                    ? "bg-obsidian/20 text-obsidian"
                    : "bg-white/10 text-offwhite/70"
                }`}
              >
                {count}
              </span>
            </button>
          );
        })}
      </div>

      {/* Album & Category Filters */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        {albums.length > 0 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-wider text-offwhite/55 mr-1">
              Albums:
            </span>
            <button
              type="button"
              onClick={() => {
                setSelectedAlbumId("all");
                setPage(1);
              }}
              className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                selectedAlbumId === "all"
                  ? "bg-gold/20 text-gold border border-gold/50"
                  : "border border-white/10 bg-charcoal text-offwhite/70 hover:text-offwhite"
              }`}
            >
              All Albums
            </button>
            {albums.map((album) => (
              <button
                key={album.id}
                type="button"
                onClick={() => {
                  setSelectedAlbumId(album.id);
                  setPage(1);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  selectedAlbumId === album.id
                    ? "bg-gold/20 text-gold border border-gold/50"
                    : "border border-white/10 bg-charcoal text-offwhite/70 hover:text-offwhite"
                }`}
              >
                {album.title}
              </button>
            ))}
          </div>
        )}

        {categories.length > 1 && (
          <div className="flex flex-wrap items-center gap-2">
            <span className="text-xs uppercase tracking-wider text-offwhite/55 mr-1">
              Category:
            </span>
            {categories.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => {
                  setSelectedCategory(cat);
                  setPage(1);
                }}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  selectedCategory === cat
                    ? "bg-gold text-obsidian"
                    : "border border-white/10 bg-charcoal text-offwhite/70 hover:text-offwhite"
                }`}
              >
                {cat}
              </button>
            ))}
          </div>
        )}
      </div>

      {/* Grid */}
      {paginated.length === 0 ? (
        <div className="rounded-xl border border-white/10 bg-charcoal p-12 text-center text-sm text-offwhite/65">
          No items available in this section yet.
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {paginated.map((item, idx) => {
            if (item.mediaType === "image") {
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setLightboxIndex(idx)}
                  className="group text-left overflow-hidden rounded-xl border border-gold/20 bg-charcoal transition hover:border-gold/60"
                >
                  <div className="h-56 overflow-hidden bg-obsidian">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img
                      src={getOptimizedImageUrl(item.url)}
                      alt={item.title}
                      className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                    />
                  </div>
                  <div className="p-4">
                    <span className="text-[11px] uppercase tracking-wider text-gold">
                      {item.category}
                    </span>
                    <h3 className="mt-1 font-serif text-base font-semibold text-offwhite truncate">
                      {item.title}
                    </h3>
                    {item.caption && (
                      <p className="mt-1 text-xs text-offwhite/65 line-clamp-2">
                        {item.caption}
                      </p>
                    )}
                  </div>
                </button>
              );
            }

            if (item.mediaType === "video") {
              const poster = getVideoThumbnailUrl(item.url);
              return (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setActiveVideo(item)}
                  className="group text-left overflow-hidden rounded-xl border border-gold/20 bg-charcoal transition hover:border-gold/60"
                >
                  <div className="relative h-56 overflow-hidden bg-obsidian flex items-center justify-center">
                    {poster ? (
                      // eslint-disable-next-line @next/next/no-img-element
                      <img
                        src={poster}
                        alt={item.title}
                        className="h-full w-full object-cover opacity-80 group-hover:scale-105 transition duration-500"
                      />
                    ) : (
                      <Film className="h-12 w-12 text-gold/70" />
                    )}
                    <div className="absolute inset-0 flex items-center justify-center bg-black/35">
                      <div className="flex h-12 w-12 items-center justify-center rounded-full bg-gold text-obsidian shadow-xl">
                        <Play className="h-5 w-5 fill-current ml-0.5" />
                      </div>
                    </div>
                  </div>
                  <div className="p-4">
                    <span className="text-[11px] uppercase tracking-wider text-gold">
                      {item.category}
                    </span>
                    <h3 className="mt-1 font-serif text-base font-semibold text-offwhite truncate">
                      {item.title}
                    </h3>
                    {item.caption && (
                      <p className="mt-1 text-xs text-offwhite/65 line-clamp-2">
                        {item.caption}
                      </p>
                    )}
                  </div>
                </button>
              );
            }

            // PDF Document
            return (
              <div
                key={item.id}
                className="flex flex-col justify-between rounded-xl border border-gold/20 bg-charcoal p-5"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="rounded-lg border border-gold/30 bg-obsidian p-2.5 text-gold">
                      <FileText className="h-6 w-6" />
                    </div>
                    <span className="text-[11px] uppercase tracking-wider text-gold-light">
                      {item.category}
                    </span>
                  </div>
                  <h3 className="font-serif text-lg font-semibold text-offwhite">
                    {item.title}
                  </h3>
                  {item.caption && (
                    <p className="text-xs text-offwhite/70">{item.caption}</p>
                  )}
                </div>
                <div className="mt-5 flex items-center gap-3 pt-4 border-t border-white/10">
                  <button
                    type="button"
                    onClick={() => setActivePdf(item)}
                    className="inline-flex items-center gap-1.5 rounded-lg border border-gold/40 px-3 py-1.5 text-xs font-semibold text-gold hover:bg-gold/10"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    View PDF
                  </button>
                  <a
                    href={item.url}
                    download
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-3 py-1.5 text-xs font-semibold text-obsidian hover:bg-gold-light"
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download
                  </a>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Pagination */}
      {totalPages > 1 && (
        <div className="flex items-center justify-center gap-2 pt-4">
          <button
            type="button"
            disabled={safePage <= 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            className="rounded-lg border border-gold/30 px-3 py-1.5 text-xs font-medium text-offwhite disabled:opacity-35 hover:bg-gold/10"
          >
            Previous
          </button>
          <span className="text-xs text-offwhite/70 px-2">
            Page {safePage} of {totalPages}
          </span>
          <button
            type="button"
            disabled={safePage >= totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            className="rounded-lg border border-gold/30 px-3 py-1.5 text-xs font-medium text-offwhite disabled:opacity-35 hover:bg-gold/10"
          >
            Next
          </button>
        </div>
      )}

      {/* Image Lightbox Modal */}
      {lightboxIndex !== null && paginated[lightboxIndex] && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <button
            type="button"
            onClick={() => setLightboxIndex(null)}
            aria-label="Close lightbox"
            className="absolute top-4 right-4 rounded-full bg-charcoal p-2 text-offwhite hover:text-gold"
          >
            <X className="h-6 w-6" />
          </button>

          {paginated.length > 1 && (
            <>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex(
                    (lightboxIndex - 1 + paginated.length) % paginated.length
                  )
                }
                aria-label="Previous image"
                className="absolute left-3 sm:left-6 rounded-full bg-charcoal/90 p-2.5 text-gold hover:bg-gold hover:text-obsidian"
              >
                <ChevronLeft className="h-6 w-6" />
              </button>
              <button
                type="button"
                onClick={() =>
                  setLightboxIndex((lightboxIndex + 1) % paginated.length)
                }
                aria-label="Next image"
                className="absolute right-3 sm:right-6 rounded-full bg-charcoal/90 p-2.5 text-gold hover:bg-gold hover:text-obsidian"
              >
                <ChevronRight className="h-6 w-6" />
              </button>
            </>
          )}

          <div className="max-w-4xl w-full space-y-3 text-center">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={getOptimizedImageUrl(paginated[lightboxIndex].url)}
              alt={paginated[lightboxIndex].title}
              className="mx-auto max-h-[75vh] rounded-lg object-contain border border-gold/25"
            />
            <div>
              <h3 className="font-serif text-lg font-semibold text-offwhite">
                {paginated[lightboxIndex].title}
              </h3>
              {paginated[lightboxIndex].caption && (
                <p className="text-sm text-offwhite/70">
                  {paginated[lightboxIndex].caption}
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Video Player Modal */}
      {activeVideo && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-4xl rounded-xl border border-gold/30 bg-charcoal p-4 sm:p-6 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-serif text-lg font-semibold text-offwhite">
                {activeVideo.title}
              </h3>
              <button
                type="button"
                onClick={() => setActiveVideo(null)}
                aria-label="Close video player"
                className="rounded-lg p-1.5 text-offwhite/70 hover:text-gold"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <video
              src={activeVideo.url}
              controls
              autoPlay
              className="w-full max-h-[70vh] rounded-lg bg-black"
            />
            {activeVideo.caption && (
              <p className="text-sm text-offwhite/75">{activeVideo.caption}</p>
            )}
          </div>
        </div>
      )}

      {/* PDF Viewer Modal */}
      {activePdf && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/90 p-4 backdrop-blur-sm"
          role="dialog"
          aria-modal="true"
        >
          <div className="w-full max-w-5xl rounded-xl border border-gold/30 bg-charcoal p-4 sm:p-6 space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h3 className="font-serif text-lg font-semibold text-offwhite">
                {activePdf.title}
              </h3>
              <div className="flex items-center gap-2">
                <a
                  href={activePdf.url}
                  download
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg bg-gold px-3 py-1.5 text-xs font-semibold text-obsidian"
                >
                  <Download className="h-3.5 w-3.5" />
                  Download PDF
                </a>
                <button
                  type="button"
                  onClick={() => setActivePdf(null)}
                  aria-label="Close PDF viewer"
                  className="rounded-lg p-1.5 text-offwhite/70 hover:text-gold"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <iframe
              src={activePdf.url}
              title={activePdf.title}
              className="h-[72vh] w-full rounded-lg border border-white/10 bg-white"
            />
          </div>
        </div>
      )}
    </div>
  );
}
