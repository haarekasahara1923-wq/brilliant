"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  GraduationCap,
  Menu,
  X,
  Home,
  BookOpen,
  Images,
  Phone,
  MapPin,
  Mail,
  ChevronRight,
} from "lucide-react";
import { getOptimizedImageUrl } from "@/lib/cloudinary-urls";

interface PublicHeaderProps {
  collegeName: string;
  tagline: string;
  logoUrl: string;
  ctaLabel: string;
  ctaLink: string;
  address?: string;
  phones?: string[];
  email?: string;
}

const NAV_LINKS = [
  { href: "/", label: "Home", icon: Home },
  { href: "/about", label: "About Us", icon: GraduationCap },
  { href: "/#courses", label: "B.Ed. / D.Ed. / M.Ed.", icon: BookOpen },
  { href: "/gallery", label: "Gallery", icon: Images },
  { href: "/contact", label: "Contact Us", icon: Phone },
];

export function PublicHeader({
  collegeName,
  tagline,
  logoUrl,
  ctaLabel,
  ctaLink,
  address,
  phones = [],
  email,
}: PublicHeaderProps) {
  const pathname = usePathname();
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <>
      <header className="sticky top-0 z-40 border-b border-gold/25 bg-obsidian/95 backdrop-blur-md">
        <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-3.5 py-2.5 sm:px-6 sm:py-3 lg:px-8">
          <div className="flex items-center gap-2.5 min-w-0">
            {/* Mobile Hamburger Button (Android App Bar style on left) */}
            <button
              type="button"
              onClick={() => setMobileOpen(true)}
              aria-label="Open navigation drawer"
              className="md:hidden flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-gold/30 bg-charcoal text-gold active:scale-95 transition"
            >
              <Menu className="h-5 w-5" />
            </button>

            <Link
              href="/"
              className="flex items-center gap-2.5 min-w-0 group"
              onClick={() => setMobileOpen(false)}
            >
              {logoUrl ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={getOptimizedImageUrl(logoUrl)}
                  alt={collegeName}
                  className="h-9 w-9 sm:h-11 sm:w-11 rounded-full object-contain border border-gold/40 bg-charcoal p-0.5 shrink-0"
                />
              ) : (
                <div className="flex h-9 w-9 sm:h-11 sm:w-11 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-charcoal text-gold transition group-hover:bg-gold group-hover:text-obsidian">
                  <GraduationCap className="h-4.5 w-4.5 sm:h-5 sm:w-5" />
                </div>
              )}
              <div className="min-w-0">
                <span className="block font-serif text-sm sm:text-lg font-bold tracking-wide text-offwhite truncate">
                  {collegeName}
                </span>
                <span className="hidden sm:block text-[11px] tracking-wider text-gold-light/80 truncate">
                  {tagline}
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Nav */}
          <nav className="hidden md:flex items-center gap-6">
            {NAV_LINKS.filter((l) => l.href !== "/#courses").map((link) => {
              const active =
                link.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={`text-sm font-medium transition ${
                    active
                      ? "text-gold border-b border-gold pb-0.5"
                      : "text-offwhite/85 hover:text-gold-light"
                  }`}
                >
                  {link.label}
                </Link>
              );
            })}
            {ctaLabel && ctaLink && (
              <Link
                href={ctaLink}
                className="rounded-lg bg-gold px-4 py-2 text-sm font-semibold text-obsidian shadow-md transition hover:bg-gold-light"
              >
                {ctaLabel}
              </Link>
            )}
          </nav>

          {/* Mobile Quick CTA */}
          {ctaLabel && ctaLink && (
            <Link
              href={ctaLink}
              className="md:hidden shrink-0 rounded-full bg-gold px-3.5 py-1.5 text-xs font-semibold text-obsidian shadow active:scale-95 transition"
            >
              Enquire
            </Link>
          )}
        </div>
      </header>

      {/* Android-Style Slide-Over Navigation Drawer */}
      {mobileOpen && (
        <div
          className="fixed inset-0 z-50 md:hidden flex"
          role="dialog"
          aria-modal="true"
          aria-label="Navigation menu"
        >
          <div
            className="fixed inset-0 bg-black/75 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <aside className="relative z-10 flex w-80 max-w-[85vw] flex-col bg-charcoal border-r border-gold/30 shadow-2xl animate-slide-in-left">
            {/* Drawer Header */}
            <div className="flex items-center justify-between border-b border-gold/25 bg-gradient-to-r from-obsidian to-emerald-950 px-4 py-4">
              <div className="flex items-center gap-3 min-w-0">
                <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full border border-gold/50 bg-charcoal text-gold shadow">
                  <GraduationCap className="h-5 w-5" />
                </div>
                <div className="min-w-0">
                  <p className="font-serif text-sm font-bold text-offwhite truncate">
                    {collegeName}
                  </p>
                  <p className="text-[11px] text-gold-light/80 truncate">
                    {tagline}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setMobileOpen(false)}
                aria-label="Close navigation drawer"
                className="rounded-lg p-1.5 text-offwhite/70 hover:text-gold"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            {/* Drawer Nav Links */}
            <nav className="flex-1 overflow-y-auto px-3 py-4 space-y-1.5">
              {NAV_LINKS.map((link) => {
                const Icon = link.icon;
                const active =
                  link.href === "/"
                    ? pathname === "/"
                    : link.href.startsWith("/#")
                      ? false
                      : pathname.startsWith(link.href);
                return (
                  <Link
                    key={link.href}
                    href={link.href}
                    onClick={() => setMobileOpen(false)}
                    className={`flex items-center justify-between rounded-xl px-3.5 py-3 text-sm font-medium transition ${
                      active
                        ? "bg-gold/15 text-gold border border-gold/30"
                        : "text-offwhite/85 hover:bg-white/5"
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4.5 w-4.5 text-gold" />
                      {link.label}
                    </span>
                    <ChevronRight className="h-4 w-4 text-offwhite/40" />
                  </Link>
                );
              })}

              {ctaLabel && ctaLink && (
                <div className="pt-3">
                  <Link
                    href={ctaLink}
                    onClick={() => setMobileOpen(false)}
                    className="block w-full rounded-xl bg-gold px-4 py-3 text-center text-sm font-semibold text-obsidian shadow-lg"
                  >
                    {ctaLabel}
                  </Link>
                </div>
              )}
            </nav>

            {/* Drawer Contact Footer */}
            <div className="border-t border-gold/20 bg-obsidian/70 p-4 space-y-2.5 text-xs text-offwhite/75">
              {address && (
                <div className="flex items-start gap-2">
                  <MapPin className="h-4 w-4 text-gold shrink-0 mt-0.5" />
                  <span>{address}</span>
                </div>
              )}
              {phones.length > 0 && (
                <div className="flex items-center gap-2">
                  <Phone className="h-4 w-4 text-gold shrink-0" />
                  <a
                    href={`tel:${phones[0].replace(/[^+\d]/g, "")}`}
                    className="hover:text-gold"
                  >
                    {phones[0]}
                  </a>
                </div>
              )}
              {email && (
                <div className="flex items-center gap-2">
                  <Mail className="h-4 w-4 text-gold shrink-0" />
                  <a href={`mailto:${email}`} className="truncate hover:text-gold">
                    {email}
                  </a>
                </div>
              )}
            </div>
          </aside>
        </div>
      )}
    </>
  );
}
