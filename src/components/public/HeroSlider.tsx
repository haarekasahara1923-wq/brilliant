"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import {
  ChevronLeft,
  ChevronRight,
  GraduationCap,
  BookOpen,
  Award,
  Users,
} from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/cloudinary-urls";

export type HeroSlideItem = {
  id: number;
  heading: string;
  subheading: string;
  imageUrl: string;
  primaryCtaLabel: string;
  primaryCtaLink: string;
  secondaryCtaLabel: string;
  secondaryCtaLink: string;
};

export function HeroSlider({ slides }: { slides: HeroSlideItem[] }) {
  const [active, setActive] = useState(0);

  useEffect(() => {
    if (slides.length <= 1) return;
    const timer = setInterval(() => {
      setActive((prev) => (prev + 1) % slides.length);
    }, 6500);
    return () => clearInterval(timer);
  }, [slides.length]);

  if (slides.length === 0) return null;

  const current = slides[active % slides.length];

  return (
    <section className="relative min-h-[72vh] lg:min-h-[78vh] flex items-center overflow-hidden border-b border-gold/25 bg-obsidian">
      {/* Subtle Ambient Background Image */}
      <div className="absolute inset-0">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          key={`bg-${current.id}`}
          src={getOptimizedImageUrl(current.imageUrl)}
          alt=""
          aria-hidden="true"
          className="h-full w-full object-cover opacity-20 blur-[2px] scale-105 transition-opacity duration-700"
        />
        <div className="absolute inset-0 bg-gradient-to-r from-obsidian via-obsidian/92 to-emerald-950/75" />
      </div>

      {/* Balanced 2-Column Content */}
      <div className="relative z-10 mx-auto max-w-7xl w-full px-4 py-14 sm:px-6 lg:px-10">
        <div className="grid grid-cols-1 items-center gap-10 lg:grid-cols-12">
          {/* Left Column: Typography & CTAs */}
          <div className="lg:col-span-7 space-y-6 animate-fade-in">
            <div className="inline-flex items-center gap-2 rounded-full border border-emerald-500/40 bg-emerald-950/70 px-3.5 py-1.5 text-xs font-medium uppercase tracking-widest text-gold-light">
              <GraduationCap className="h-3.5 w-3.5 text-gold" />
              <span>B.Ed. • D.Ed. • M.Ed. Teacher Education</span>
            </div>

            <h1 className="font-serif text-3xl sm:text-5xl font-bold leading-tight text-offwhite">
              {current.heading}
            </h1>

            <p className="text-base sm:text-lg text-offwhite/80 leading-relaxed max-w-2xl">
              {current.subheading}
            </p>

            <div className="flex flex-wrap items-center gap-4 pt-1">
              {current.primaryCtaLabel && current.primaryCtaLink && (
                <Link
                  href={current.primaryCtaLink}
                  className="rounded-lg bg-gold px-6 py-3 text-sm font-semibold text-obsidian shadow-lg transition hover:bg-gold-light"
                >
                  {current.primaryCtaLabel}
                </Link>
              )}
              {current.secondaryCtaLabel && current.secondaryCtaLink && (
                <Link
                  href={current.secondaryCtaLink}
                  className="rounded-lg border border-gold/50 bg-charcoal/80 px-6 py-3 text-sm font-semibold text-offwhite transition hover:border-gold hover:bg-gold/10"
                >
                  {current.secondaryCtaLabel}
                </Link>
              )}
            </div>

            {/* Teacher Education Pillars Strip */}
            <div className="grid grid-cols-3 gap-3 pt-4 border-t border-emerald-500/25 max-w-xl">
              <div className="flex items-center gap-2 text-xs text-offwhite/80">
                <Users className="h-4 w-4 text-gold shrink-0" />
                <span>Micro-Teaching</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-offwhite/80">
                <BookOpen className="h-4 w-4 text-emerald-400 shrink-0" />
                <span>Education Library</span>
              </div>
              <div className="flex items-center gap-2 text-xs text-offwhite/80">
                <Award className="h-4 w-4 text-gold shrink-0" />
                <span>School Internships</span>
              </div>
            </div>
          </div>

          {/* Right Column: Framed Law College Visual Showcase */}
          <div className="lg:col-span-5">
            <div className="relative rounded-2xl border border-gold/40 bg-charcoal p-2.5 shadow-2xl">
              <div className="relative aspect-[4/3] w-full overflow-hidden rounded-xl bg-obsidian">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  key={`card-${current.id}`}
                  src={getOptimizedImageUrl(current.imageUrl)}
                  alt={current.heading}
                  className="h-full w-full object-cover transition duration-700"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-obsidian/85 via-transparent to-transparent" />
                <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between gap-3 rounded-lg border border-gold/30 bg-obsidian/80 px-3.5 py-2.5 backdrop-blur-md">
                  <div className="min-w-0">
                    <p className="text-[10px] font-semibold uppercase tracking-widest text-gold">
                      Brilliant Institute of Professional Studies
                    </p>
                    <p className="truncate font-serif text-sm font-semibold text-offwhite">
                      {current.heading}
                    </p>
                  </div>
                  <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full border border-gold/40 bg-charcoal text-gold">
                    <GraduationCap className="h-4 w-4" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Controls */}
      {slides.length > 1 && (
        <>
          <button
            type="button"
            onClick={() =>
              setActive((prev) => (prev - 1 + slides.length) % slides.length)
            }
            aria-label="Previous slide"
            className="hidden sm:flex absolute left-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full border border-gold/30 bg-obsidian/80 text-gold hover:bg-gold hover:text-obsidian transition"
          >
            <ChevronLeft className="h-5 w-5" />
          </button>
          <button
            type="button"
            onClick={() => setActive((prev) => (prev + 1) % slides.length)}
            aria-label="Next slide"
            className="hidden sm:flex absolute right-4 top-1/2 -translate-y-1/2 z-20 h-10 w-10 items-center justify-center rounded-full border border-gold/30 bg-obsidian/80 text-gold hover:bg-gold hover:text-obsidian transition"
          >
            <ChevronRight className="h-5 w-5" />
          </button>

          <div className="absolute bottom-5 left-1/2 -translate-x-1/2 z-20 flex items-center gap-2">
            {slides.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                onClick={() => setActive(idx)}
                aria-label={`Go to slide ${idx + 1}`}
                className={`h-2.5 rounded-full transition-all ${
                  idx === active % slides.length
                    ? "w-8 bg-gold"
                    : "w-2.5 bg-white/30 hover:bg-white/60"
                }`}
              />
            ))}
          </div>
        </>
      )}
    </section>
  );
}
